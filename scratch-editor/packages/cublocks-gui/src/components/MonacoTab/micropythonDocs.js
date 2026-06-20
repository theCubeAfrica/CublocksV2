export const micropythonDocs = {
    Pin: {
        title: "Pin",
        description: "MicroPython GPIO pin class used to control digital pins.",
        example: "led = Pin(2, Pin.OUT)",
    },

    PWM: {
        title: "PWM",
        description:
            "Pulse Width Modulation class used for analog-like output.",
        example: "pwm = PWM(Pin(2))",
    },

    ADC: {
        title: "ADC",
        description: "Analog to Digital Converter for reading analog signals.",
        example: "adc = ADC(Pin(34))",
    },

    Timer: {
        title: "Timer",
        description: "Hardware timer class.",
        example: "timer = Timer(0)",
    },

    UART: {
        title: "UART",
        description: "Serial communication interface.",
        example: "uart = UART(0, baudrate=115200)",
    },

    sleep: {
        title: "sleep()",
        description: "Pause execution in seconds.",
        example: "sleep(1)",
    },

    sleep_ms: {
        title: "sleep_ms()",
        description: "Pause execution in milliseconds.",
        example: "sleep_ms(500)",
    },

    WLAN: {
        title: "WLAN",
        description: "Wireless LAN interface.",
        example: "wifi = WLAN(network.STA_IF)",
    },

    OUT: {
        title: "Pin.OUT",
        description: "Configure pin as output.",
        example: "led = Pin(2, Pin.OUT)",
    },

    IN: {
        title: "Pin.IN",
        description: "Configure pin as input.",
        example: "button = Pin(4, Pin.IN)",
    },

    PULL_UP: {
        title: "Pin.PULL_UP",
        description: "Enable pull-up resistor.",
        example: "Pin(4, Pin.IN, Pin.PULL_UP)",
    },

    PULL_DOWN: {
        title: "Pin.PULL_DOWN",
        description: "Enable pull-down resistor.",
        example: "Pin(4, Pin.IN, Pin.PULL_DOWN)",
    },
};
