# TrackVision AI — Operations Center

Military-grade real-time dashboard for the RPi Track Inspection Robot.

```
trackvision/
├── backend/
│   ├── hardware.py        ← All GPIO / motor / sensor / PID logic
│   ├── app.py             ← Flask REST API server
│   ├── requirements.txt
│   └── images/            ← Auto-created; stores rpicam captures
└── frontend/
    ├── src/
    │   ├── components/    ← Dashboard, TopBar, PidChart, TrackVisualizer,
    │   │                     ThreatMeter, MotorPanel, EventList,
    │   │                     ImageViewer, ScorePanel, PidControls, AlertToast
    │   ├── hooks/
    │   │   └── useSystem.js   ← Polling, sim fallback, gamification
    │   ├── data/
    │   │   └── dummyData.js   ← Realistic PID simulation
    │   └── utils/
    │       └── helpers.js
    ├── package.json
    └── vite.config.js     ← Proxies /data /events /control /images → :5000
```

---

## Quick Start

### 1. Backend (Raspberry Pi or any machine)

```bash
cd backend
pip install -r requirements.txt   # flask flask-cors
# On Pi, also: pip install RPi.GPIO
python app.py
# → http://localhost:5000
```

On a non-Pi machine, `hardware.py` automatically enters **simulation mode**
(realistic PID physics, obstacle pulses every 18 s, magnetic trigger at 40 s).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

The Vite dev server proxies all API calls to `localhost:5000`. If the backend
is unreachable after 3 attempts, the frontend switches to **SIM MODE**
(shown as an amber badge in the top bar) — fully functional without hardware.

---

## API Reference

| Method | Endpoint         | Description               |
| ------ | ---------------- | ------------------------- |
| GET    | `/health`        | Alive check               |
| GET    | `/data`          | Latest system snapshot    |
| GET    | `/events?n=50`   | Last N incident events    |
| GET    | `/images/<file>` | Serve captured image      |
| POST   | `/control`       | Start / Stop / Update PID |

### `/control` payloads

```jsonc
{ "action": "start" }
{ "action": "stop" }
{ "action": "update_pid", "kp": 22, "kd": 12, "base": 18 }
{ "action": "clear_events" }
```

### `/data` response

```jsonc
{
  "status": "running",
  "distance": 24.3,
  "magnetic": false,
  "ir_left": 1,
  "ir_right": 0,
  "error": 6.0,
  "pid": 2.4,
  "motor_left": 15.6,
  "motor_right": 20.4,
  "timestamp": 1718000000000,
  "uptime_s": 142,
  "total_ticks": 7100,
  "clean_ticks": 250,
}
```

---

## Gamification System

| Condition | Score Effect |
| --------- | ------------ | ------------------- | ------- |
| `         | error        | < 3` (perfect tick) | +10 pts |
| `         | error        | < 10`               | +3 pts  |
| `         | error        | > 35`               | −5 pts  |

**Ranks:** D → C → B → A → S → S+

**Streak counter** resets on any deviation > threshold.

**Threat levels:** NOMINAL / LOW / MODERATE / HIGH / CRITICAL  
(derived from live `error` + `distance` values)

---

## Dashboard Panels

| Panel               | What it shows                                      |
| ------------------- | -------------------------------------------------- |
| Top Bar             | Status, ENGAGE/HALT controls, mission clock, score |
| Metric Cards (×4)   | Distance, Magnetic, IR Left, IR Right              |
| Threat Meter        | 5-segment threat bar + live values                 |
| PID Chart           | Area chart of PID output + track error             |
| Track Visualizer    | 2D SVG path trace with robot position indicator    |
| Motor Panel         | Dual vertical bar gauges for L/R PWM               |
| Incident Feed       | Real-time obstacle/magnetic event log              |
| Image Viewer        | Scroll-to-zoom + drag-to-pan capture viewer        |
| Performance / Score | Stability %, avg deviation, rank badge             |
| PID Tuning          | Live Kp / Kd / Base sliders with APPLY button      |

---

## Pin Map (BOARD numbering)

```
ENA=12  IN1=5   IN2=31   (Left motor driver)
ENB=18  IN3=13  IN4=19   (Right motor driver)
IR_LEFT=29   IR_RIGHT=37
TRIG=23  ECHO=24
HALL_PIN=15
```
