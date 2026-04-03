"""
hardware.py
===========
All GPIO / sensor / motor logic for the Track Inspection Robot.
Imported by app.py — never run directly in production.

Pin map (BOARD numbering):
  ENA=12  IN1=5   IN2=31
  ENB=18  IN3=13  IN4=19
  IR_LEFT=29   IR_RIGHT=37
  TRIG=23  ECHO=24
  HALL_PIN=15
"""

import time
import os
import threading

# ── Try real GPIO; fall back to a stub so app.py works on non-Pi hosts ──
try:
    import RPi.GPIO as GPIO
    _REAL_GPIO = True
except ImportError:
    _REAL_GPIO = False
    print("[hardware] RPi.GPIO not found – running in SIMULATION mode")

# =====================================================================
# STUB  (lets the server run on any machine for development)
# =====================================================================
if not _REAL_GPIO:
    import math, random

    class _FakeGPIO:
        BOARD = "BOARD"; BCM = "BCM"; OUT = "OUT"; IN = "IN"
        HIGH = 1; LOW = 0; PUD_UP = "PUD_UP"
        _state = {}
        _t0 = time.time()

        def setwarnings(self, *a): pass
        def setmode(self, *a): pass
        def setup(self, pins, mode, pull_up_down=None): pass
        def output(self, pin, val):
            if isinstance(pin, (list, tuple)):
                for p in pin: self._state[p] = val
            else:
                self._state[pin] = val
        def input(self, pin):
            t = time.time() - self._t0
            if pin == 15:   # HALL: trigger once at t≈20s then every 40s
                return 0 if (t % 40) < 0.5 else 1
            if pin == 24:   # ECHO: handled by get_distance()
                return 0
            if pin == 29:   # IR_LEFT
                return 0 if math.sin(t * 0.8) > 0.7 else 1
            if pin == 37:   # IR_RIGHT
                return 0 if math.sin(t * 0.8) < -0.7 else 1
            return 1
        def cleanup(self): pass

        class PWM:
            def __init__(self, pin, freq): self.pin = pin; self._dc = 0
            def start(self, dc): self._dc = dc
            def ChangeDutyCycle(self, dc): self._dc = dc
            def stop(self): self._dc = 0

    GPIO = _FakeGPIO()

# =====================================================================
# PIN DEFINITIONS
# =====================================================================
ENA = 12; IN1 = 5;  IN2 = 31
IN3 = 13; IN4 = 19; ENB = 18
IR_LEFT  = 29
IR_RIGHT = 37
TRIG = 23; ECHO = 24
HALL_PIN = 15

# =====================================================================
# GPIO SETUP
# =====================================================================
GPIO.setwarnings(False)
GPIO.setmode(GPIO.BOARD)

GPIO.setup([ENA, IN1, IN2, IN3, IN4, ENB, TRIG], GPIO.OUT)
GPIO.setup(ECHO, GPIO.IN)
GPIO.setup(IR_LEFT,  GPIO.IN, pull_up_down=GPIO.PUD_UP)
GPIO.setup(IR_RIGHT, GPIO.IN, pull_up_down=GPIO.PUD_UP)
GPIO.setup(HALL_PIN, GPIO.IN)

pwmL = GPIO.PWM(ENA, 100)
pwmR = GPIO.PWM(ENB, 100)
pwmL.start(0)
pwmR.start(0)

# =====================================================================
# MOTOR CONTROL
# =====================================================================
def move(l: float, r: float):
    GPIO.output(IN1, GPIO.HIGH if l >= 0 else GPIO.LOW)
    GPIO.output(IN2, GPIO.LOW  if l >= 0 else GPIO.HIGH)
    GPIO.output(IN3, GPIO.HIGH if r >= 0 else GPIO.LOW)
    GPIO.output(IN4, GPIO.LOW  if r >= 0 else GPIO.HIGH)
    pwmL.ChangeDutyCycle(min(100, abs(l)))
    pwmR.ChangeDutyCycle(min(100, abs(r)))

def stop():
    pwmL.ChangeDutyCycle(0)
    pwmR.ChangeDutyCycle(0)
    GPIO.output([IN1, IN2, IN3, IN4], GPIO.LOW)

# =====================================================================
# CAMERA
# =====================================================================
IMAGE_DIR = os.path.join(os.path.dirname(__file__), "images")
os.makedirs(IMAGE_DIR, exist_ok=True)

def capture_image() -> str:
    """Capture image, save to images/, return filename (basename only)."""
    filename = f"capture_{int(time.time())}.jpg"
    filepath = os.path.join(IMAGE_DIR, filename)
    print(f"[hw] Capturing image → {filepath}")
    if _REAL_GPIO:
        ret = os.system(f"rpicam-still -n -o {filepath} 2>/dev/null")
        if ret != 0:
            os.system(f"raspistill -n -o {filepath}")
    else:
        # Simulation: write a tiny placeholder JPEG
        _write_placeholder_jpeg(filepath)
    print(f"[hw] Image saved: {filename}")
    return filename

def _write_placeholder_jpeg(path: str):
    """1×1 grey JPEG so the viewer has something to show in sim mode."""
    import struct, zlib
    # minimal valid JPEG bytes (1px grey)
    data = bytes([
        0xFF,0xD8,0xFF,0xE0,0x00,0x10,0x4A,0x46,0x49,0x46,0x00,0x01,
        0x01,0x00,0x00,0x01,0x00,0x01,0x00,0x00,0xFF,0xDB,0x00,0x43,
        0x00,0x08,0x06,0x06,0x07,0x06,0x05,0x08,0x07,0x07,0x07,0x09,
        0x09,0x08,0x0A,0x0C,0x14,0x0D,0x0C,0x0B,0x0B,0x0C,0x19,0x12,
        0x13,0x0F,0x14,0x1D,0x1A,0x1F,0x1E,0x1D,0x1A,0x1C,0x1C,0x20,
        0x24,0x2E,0x27,0x20,0x22,0x2C,0x23,0x1C,0x1C,0x28,0x37,0x29,
        0x2C,0x30,0x31,0x34,0x34,0x34,0x1F,0x27,0x39,0x3D,0x38,0x32,
        0x3C,0x2E,0x33,0x34,0x32,0xFF,0xC0,0x00,0x0B,0x08,0x00,0x01,
        0x00,0x01,0x01,0x01,0x11,0x00,0xFF,0xC4,0x00,0x1F,0x00,0x00,
        0x01,0x05,0x01,0x01,0x01,0x01,0x01,0x01,0x00,0x00,0x00,0x00,
        0x00,0x00,0x00,0x00,0x01,0x02,0x03,0x04,0x05,0x06,0x07,0x08,
        0x09,0x0A,0x0B,0xFF,0xC4,0x00,0xB5,0x10,0x00,0x02,0x01,0x03,
        0x03,0x02,0x04,0x03,0x05,0x05,0x04,0x04,0x00,0x00,0x01,0x7D,
        0x01,0x02,0x03,0x00,0x04,0x11,0x05,0x12,0x21,0x31,0x41,0x06,
        0x13,0x51,0x61,0x07,0x22,0x71,0x14,0x32,0x81,0x91,0xA1,0x08,
        0x23,0x42,0xB1,0xC1,0x15,0x52,0xD1,0xF0,0x24,0x33,0x62,0x72,
        0x82,0x09,0x0A,0x16,0x17,0x18,0x19,0x1A,0x25,0x26,0x27,0x28,
        0x29,0x2A,0x34,0x35,0x36,0x37,0x38,0x39,0x3A,0x43,0x44,0x45,
        0x46,0x47,0x48,0x49,0x4A,0x53,0x54,0x55,0x56,0x57,0x58,0x59,
        0x5A,0x63,0x64,0x65,0x66,0x67,0x68,0x69,0x6A,0x73,0x74,0x75,
        0x76,0x77,0x78,0x79,0x7A,0x83,0x84,0x85,0x86,0x87,0x88,0x89,
        0x8A,0x92,0x93,0x94,0x95,0x96,0x97,0x98,0x99,0x9A,0xA2,0xA3,
        0xA4,0xA5,0xA6,0xA7,0xA8,0xA9,0xAA,0xB2,0xB3,0xB4,0xB5,0xB6,
        0xB7,0xB8,0xB9,0xBA,0xC2,0xC3,0xC4,0xC5,0xC6,0xC7,0xC8,0xC9,
        0xCA,0xD2,0xD3,0xD4,0xD5,0xD6,0xD7,0xD8,0xD9,0xDA,0xE1,0xE2,
        0xE3,0xE4,0xE5,0xE6,0xE7,0xE8,0xE9,0xEA,0xF1,0xF2,0xF3,0xF4,
        0xF5,0xF6,0xF7,0xF8,0xF9,0xFA,0xFF,0xDA,0x00,0x08,0x01,0x01,
        0x00,0x00,0x3F,0x00,0xFB,0xDB,0xFF,0xD9
    ])
    with open(path, "wb") as f:
        f.write(data)

# =====================================================================
# ULTRASONIC
# =====================================================================
def get_distance() -> float | None:
    if not _REAL_GPIO:
        # Simulate: mostly clear, short obstacle burst every ~15s
        import math
        t = time.time()
        sim = 40 + 30 * math.sin(t * 0.3)
        if (t % 15) < 1.5:
            sim = 10 + (t % 1.5) * 5   # approaching obstacle
        return round(sim, 1)

    GPIO.output(TRIG, False)
    time.sleep(0.0002)
    GPIO.output(TRIG, True)
    time.sleep(0.00001)
    GPIO.output(TRIG, False)

    timeout = time.time() + 0.03
    while GPIO.input(ECHO) == 0:
        if time.time() > timeout:
            return None
    start = time.time()
    while GPIO.input(ECHO) == 1:
        if time.time() > timeout:
            return None
    end = time.time()
    return round((end - start) * 17150, 1)

# =====================================================================
# SENSOR READ (single atomic snapshot)
# =====================================================================
def read_sensors() -> dict:
    ir_l = GPIO.input(IR_LEFT)
    ir_r = GPIO.input(IR_RIGHT)
    hall = GPIO.input(HALL_PIN)
    dist = get_distance()
    return {
        "ir_left":  ir_l,
        "ir_right": ir_r,
        "hall":     hall,          # 0 = magnetic detected
        "distance": dist,
    }

# =====================================================================
# PID STATE  (shared mutable — protected by lock)
# =====================================================================
_pid_lock = threading.Lock()
_pid_state = {
    "last_error": 0,
    "kp": 22,
    "kd": 12,
    "base": 18,
    "max_pid": 35,
}

def compute_pid(ir_l: int, ir_r: int) -> tuple[float, float, float, float]:
    """Returns (error, pid, motor_left, motor_right)."""
    with _pid_lock:
        s = _pid_state
        if   ir_l == 1 and ir_r == 1:  error = 0
        elif ir_l == 1 and ir_r == 0:  error = -6.0
        elif ir_l == 0 and ir_r == 1:  error =  6.0
        else:                           error = float(s["last_error"])

        pid = s["kp"] * error + s["kd"] * (error - s["last_error"])
        pid = max(-s["max_pid"], min(s["max_pid"], pid))
        s["last_error"] = error

        ml = s["base"] - pid
        mr = s["base"] + pid
        return error, pid, ml, mr

def update_pid_params(kp=None, kd=None, base=None):
    with _pid_lock:
        if kp   is not None: _pid_state["kp"]   = float(kp)
        if kd   is not None: _pid_state["kd"]   = float(kd)
        if base is not None: _pid_state["base"]  = float(base)

# =====================================================================
# CLEANUP
# =====================================================================
def cleanup():
    stop()
    pwmL.stop()
    pwmR.stop()
    GPIO.cleanup()
    print("[hw] GPIO cleaned up")
