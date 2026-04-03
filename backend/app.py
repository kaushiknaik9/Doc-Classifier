"""
app.py
======
Flask backend for TrackVision AI.
Runs the hardware loop in a background thread and exposes:

  GET  /data          → latest system snapshot
  GET  /events        → last N incident events
  GET  /images/<file> → serve captured images
  POST /control       → start / stop / update PID params
  GET  /health        → alive check

Run:
  pip install flask flask-cors
  python app.py
"""

import time
import threading
import uuid
import json
from collections import deque
from flask import Flask, jsonify, request, send_from_directory, abort
from flask_cors import CORS

import hardware as hw

# ─────────────────────────────────────────────
app = Flask(__name__)
CORS(app, origins=["*"])   # allow any origin; restrict in production if needed

# ─────────────────────────────────────────────
# SHARED STATE  (protected by _lock)
# ─────────────────────────────────────────────
_lock = threading.Lock()

_state = {
    "status":      "stopped",
    "distance":    0.0,
    "magnetic":    False,
    "ir_left":     1,
    "ir_right":    1,
    "error":       0.0,
    "pid":         0.0,
    "motor_left":  0.0,
    "motor_right": 0.0,
    "timestamp":   int(time.time() * 1000),
    # extra fields for gamification
    "uptime_s":    0,
    "clean_ticks": 0,     # consecutive ticks with |error| < threshold
    "total_ticks": 0,
}

_events: deque = deque(maxlen=200)   # incident log
_running = threading.Event()
_loop_thread: threading.Thread | None = None

# ─────────────────────────────────────────────
# HARDWARE LOOP
# ─────────────────────────────────────────────
_OBSTACLE_DIST   = 25.0   # cm
_STABLE_THRESH   = 3.0    # |error| below this = "clean tick"
_ULTRA_INTERVAL  = 0.1    # seconds between ultrasonic reads

def _hardware_loop():
    start_time   = time.time()
    last_ultra   = 0.0

    print("[app] Hardware loop started")
    while _running.is_set():
        t_now = time.time()

        # ── Read sensors ──────────────────────────
        sensors = hw.read_sensors()
        ir_l    = sensors["ir_left"]
        ir_r    = sensors["ir_right"]
        hall    = sensors["hall"]
        dist    = sensors["distance"]

        # ── Hall / magnetic check ─────────────────
        if hall == 0:
            hw.stop()
            img = hw.capture_image()
            _push_event("magnetic", dist, img)
            with _lock:
                _state["status"]   = "stopped"
                _state["magnetic"] = True
            _running.clear()
            print("[app] Stopped: magnetic field")
            break

        # ── Ultrasonic check ─────────────────────
        if dist is not None and (t_now - last_ultra) >= _ULTRA_INTERVAL:
            last_ultra = t_now
            if dist < _OBSTACLE_DIST:
                hw.stop()
                img = hw.capture_image()
                _push_event("obstacle", dist, img)
                with _lock:
                    _state["status"]   = "stopped"
                    _state["distance"] = dist
                _running.clear()
                print(f"[app] Stopped: obstacle at {dist:.1f} cm")
                break

        # ── PID & motors ─────────────────────────
        error, pid, ml, mr = hw.compute_pid(ir_l, ir_r)
        hw.move(ml, mr)

        # ── Update shared state ───────────────────
        uptime = int(t_now - start_time)
        with _lock:
            s = _state
            s["status"]      = "running"
            s["distance"]    = dist if dist is not None else s["distance"]
            s["magnetic"]    = False
            s["ir_left"]     = ir_l
            s["ir_right"]    = ir_r
            s["error"]       = round(error, 3)
            s["pid"]         = round(pid,   3)
            s["motor_left"]  = round(ml,    2)
            s["motor_right"] = round(mr,    2)
            s["timestamp"]   = int(t_now * 1000)
            s["uptime_s"]    = uptime
            s["total_ticks"] += 1
            if abs(error) < _STABLE_THRESH:
                s["clean_ticks"] += 1
            else:
                s["clean_ticks"] = 0   # reset streak on deviation

        time.sleep(0.02)   # 50 Hz loop

    hw.stop()
    print("[app] Hardware loop exited")


def _push_event(etype: str, distance, image: str):
    evt = {
        "id":       str(uuid.uuid4()),
        "type":     etype,
        "time":     int(time.time() * 1000),
        "distance": round(distance, 1) if distance is not None else None,
        "image":    image,
    }
    with _lock:
        _events.appendleft(evt)
    print(f"[app] Event: {etype} dist={distance} img={image}")


# ─────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────

@app.route("/health")
def health():
    return jsonify({"ok": True, "time": int(time.time() * 1000)})


@app.route("/data")
def get_data():
    with _lock:
        return jsonify(dict(_state))


@app.route("/events")
def get_events():
    n = request.args.get("n", 50, type=int)
    with _lock:
        return jsonify(list(_events)[:n])


@app.route("/images/<path:filename>")
def serve_image(filename):
    import os
    img_dir = os.path.join(os.path.dirname(__file__), "images")
    try:
        return send_from_directory(img_dir, filename)
    except Exception:
        abort(404)


@app.route("/control", methods=["POST"])
def control():
    body = request.get_json(force=True, silent=True) or {}
    action = body.get("action", "")

    global _loop_thread

    if action == "start":
        if not _running.is_set():
            with _lock:
                _state["status"]      = "running"
                _state["clean_ticks"] = 0
                _state["total_ticks"] = 0
            _running.set()
            _loop_thread = threading.Thread(target=_hardware_loop, daemon=True)
            _loop_thread.start()
            return jsonify({"ok": True, "action": "started"})
        return jsonify({"ok": False, "reason": "already running"})

    elif action == "stop":
        _running.clear()
        hw.stop()
        with _lock:
            _state["status"] = "stopped"
        return jsonify({"ok": True, "action": "stopped"})

    elif action == "update_pid":
        hw.update_pid_params(
            kp   = body.get("kp"),
            kd   = body.get("kd"),
            base = body.get("base"),
        )
        return jsonify({"ok": True, "action": "pid_updated"})

    elif action == "clear_events":
        with _lock:
            _events.clear()
        return jsonify({"ok": True, "action": "events_cleared"})

    return jsonify({"ok": False, "reason": f"unknown action: {action}"}), 400


# ─────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 50)
    print("  TrackVision AI  –  Flask Backend")
    print("  http://localhost:5000")
    print("=" * 50)
    # ── Optional: auto-start hardware loop on server launch ──
    # Uncomment the 3 lines below if you want the robot to start immediately
    # without clicking ENGAGE in the dashboard:
    # _running.set()
    # _loop_thread = threading.Thread(target=_hardware_loop, daemon=True)
    # _loop_thread.start()

    app.run(host="0.0.0.0", port=5000, debug=False, threaded=True)
