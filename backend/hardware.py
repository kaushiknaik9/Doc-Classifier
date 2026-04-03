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

=======
import RPi.GPIO as GPIO
import time
import os   # ? ADDED

# ================== BASIC SETUP ==================
GPIO.setwarnings(False)
GPIO.setmode(GPIO.BOARD)

# ---------------- MOTOR DRIVER ----------------
ENA = 12
IN1 = 5
IN2 = 31
IN3 = 13
IN4 = 19
ENB = 18

# ---------------- IR SENSORS ----------------
IR_LEFT  = 29
IR_RIGHT = 37

# ---------------- ULTRASONIC ----------------
TRIG = 23
ECHO = 24

# ---------------- HALL SENSOR ----------------
HALL_PIN = 15   # Signal pin

# ---------------- GPIO SETUP ----------------
GPIO.setup([ENA, IN1, IN2, IN3, IN4, ENB, TRIG], GPIO.OUT)
GPIO.setup(ECHO, GPIO.IN)

GPIO.setup(IR_LEFT, GPIO.IN, pull_up_down=GPIO.PUD_UP)
GPIO.setup(IR_RIGHT, GPIO.IN, pull_up_down=GPIO.PUD_UP)
GPIO.setup(HALL_PIN, GPIO.IN)

