from machine import Pin, PWM
import time

class ServoMotor:
    def __init__(self, pin, freq=50):
        """Initialize the servo motor with the PWM pin and frequency."""
        self.servo = PWM(Pin(pin))
        self.servo.freq(freq)  # Set frequency to 50Hz (standard for servos)

    def set_angle(self, angle):
        """Set servo angle (0-180 degrees)."""
        duty = int((angle / 180 * 2000) + 500)  # Map angle to PWM duty cycle
        self.servo.duty_u16(int(duty * 65535 / 20000))  # Scale to u16 range

    def sweep(self, start, end, delay=0.5):
        """Move the servo from 'start' to 'end' angles, with optional delay."""
        if start > end:
            for angle in range(start, end - 1, -1):
                self.set_angle(angle)
                time.sleep(delay)
        else:
            for angle in range(start, end + 1):
                self.set_angle(angle)
                time.sleep(delay)

    def stop(self):
        """Stop the servo by disabling PWM."""
        self.servo.deinit()


class L293D:
    def __init__(self, enable_pin, in1_pin, in2_pin, freq=1000):
        """Initialize the L293D motor driver with the GPIO and PWM pins."""
        self.enable = PWM(Pin(enable_pin))
        self.enable.freq(freq)  # Set PWM frequency
        self.in1 = Pin(in1_pin, Pin.OUT)
        self.in2 = Pin(in2_pin, Pin.OUT)

    def set_speed(self, speed):
        """Set motor speed (0-100%)."""
        self.enable.duty_u16(int(speed * 65535 / 100))  # Map speed to duty cycle

    def set_direction(self, direction):
        """Set motor direction (forward, backward, or stop)."""
        if direction == "forward":
            self.in1.on()
            self.in2.off()
        elif direction == "backward":
            self.in1.off()
            self.in2.on()
        elif direction == "stop":
            self.in1.off()
            self.in2.off()

    def run(self, speed, direction):
        """Combined function to set speed and direction."""
        self.set_speed(speed)
        self.set_direction(direction)

    def stop_motor(self):
        """Stop the motor."""
        self.run(0, "stop")