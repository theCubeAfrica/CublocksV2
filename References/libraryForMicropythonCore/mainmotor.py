from motor_module import ServoMotor, L293D
import time

# Initialize servo motor
servo = ServoMotor(pin=18)

# Use servo motor
servo.set_angle(90)  # Move to 90 degrees
time.sleep(1)
servo.sweep(90, 0, delay=0.05)  # Sweep from 90 to 0 degrees
servo.stop()

time.sleep(1)  # Pause before running motor

# Initialize L293D motor driver with different enable pin
motor1 = L293D(enable_pin=23, in1_pin=13, in2_pin=5)
motor2 = L293D(enable_pin=25, in1_pin=19, in2_pin=4)
motor3 = L293D(enable_pin=16, in1_pin=12, in2_pin=17)
motor4 = L293D(enable_pin=27, in1_pin=2, in2_pin=26)

# Use L293D motor
motor1.run(60, "forward")  # Run at 60% speed forward
motor2.run(60, "forward")  # Run at 60% speed forward
motor3.run(60, "forward")  # Run at 60% speed forward
motor4.run(60, "forward")  # Run at 60% speed forward
time.sleep(2)
motor1.run(80, "backward")  # Run at 80% speed backward
motor2.run(80, "backward")  # Run at 80% speed backward
motor3.run(80, "backward")  # Run at 80% speed backward
motor4.run(80, "backward")  # Run at 80% speed backward
time.sleep(2)
motor1.stop_motor()
motor2.stop_motor()
motor3.stop_motor()
motor4.stop_motor()
