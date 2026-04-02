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

# ---------------- PWM ----------------
pwmL = GPIO.PWM(ENA, 100)
pwmR = GPIO.PWM(ENB, 100)
pwmL.start(0)
pwmR.start(0)

# ================= MOTOR CONTROL =================
def move(l, r):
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

def capture_image():   # ? UPDATED
    filename = f"image_{int(time.time())}.jpg"
    print(f"?? Capturing Image: {filename}")
    os.system(f"rpicam-still -n -o {filename}")
    print("? Image Captured")

# ================= ULTRASONIC =================
def get_distance():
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

    return (end - start) * 17150

# ================= PID VALUES =================
Kp = 22
Kd = 12
BASE = 18
MAX = 35

last_error = 0
last_ultra = 0

exit_reason = "Unknown"

# ================= MAIN LOOP =================
try:
    print("?? Line Follower with Obstacle + Magnetic Detection Started")

    while True:

        # -------- HALL SENSOR CHECK --------
        if GPIO.input(HALL_PIN) == 0:
            exit_reason = "Magnetic field detected (Hall Sensor)"
            print("?? MAGNETIC FIELD DETECTED ? STOPPING")
            stop()
            capture_image()   # ? IMAGE HERE
            break

        # -------- ULTRASONIC CHECK --------
        if time.time() - last_ultra > 0.1:
            last_ultra = time.time()
            d = get_distance()

            if d is not None:
                print(f"?? Distance: {d:.1f} cm")

                if d < 25:
                    exit_reason = "Obstacle detected by Ultrasonic Sensor"
                    print("?? OBSTACLE DETECTED ? STOPPING")
                    stop()
                    capture_image()   # ? IMAGE HERE
                    break

        # -------- IR SENSOR READ --------
        L = GPIO.input(IR_LEFT)
        R = GPIO.input(IR_RIGHT)

        if L == 1 and R == 1:
            error = 0
        elif L == 1 and R == 0:
            error = -6
        elif L == 0 and R == 1:
            error = 6
        else:
            error = last_error

        pid = Kp * error + Kd * (error - last_error)
        last_error = error

        pid = max(-MAX, min(MAX, pid))
        move(BASE - pid, BASE + pid)

        time.sleep(0.02)

except KeyboardInterrupt:
    exit_reason = "Manual Keyboard Interrupt (Ctrl+C)"

finally:
    stop()
    pwmL.stop()
    pwmR.stop()
    GPIO.cleanup()

    print("\n?? PROGRAM TERMINATED")
    print(f"?? Reason for exit: {exit_reason}")