// The two "brains" for the Round 2WD Smart Car. The chassis, motors, sensors and
// printed parts are the same; the controller, wiring, steps 9 onward and the code differ.
export const BRAINS = {
  arduino: {
    id: "arduino",
    name: "Arduino UNO",
    tag: "Easiest start",
    blurb: "Uses the UNO and Sensor Shield from the kit. Every cable plugs onto a labeled G V S row, so there is nothing to solder except the power switch.",
    good: ["Everything is in the kit", "5 V sensors plug straight in", "Most tutorials online use the UNO"],
    sketchName: "R2WD_UNO.ino",
    sketchUrl: "/round-2wd/code/R2WD_UNO.ino",
    serialBaud: "9600",
    boardParts: [
      { qty: "1", name: "Arduino UNO in clear case", note: "With the Sensor Shield v5.0" },
      { qty: "1", name: "USB cable (A to B)", note: "From the kit, for uploading" },
    ],
    extraBuy: null,
    wiring: [
      { part: "L298N IN1, IN2, IN3, IN4", to: "Shield S pins D4, D5, D6, D7", note: "4 F-F jumpers. ENA and ENB keep their jumper caps." },
      { part: "Left motor", to: "L298N OUT1 (red), OUT2 (black)", note: "Swap the two wires if the wheel runs backward." },
      { part: "Right motor", to: "L298N OUT4 (red), OUT3 (black)", note: "" },
      { part: "Servo plug", to: "Shield D10 row (brown on G)", note: "Plugs straight on." },
      { part: "HC-SR04 VCC, Trig, GND", to: "Shield A1 row V, S, G", note: "Echo goes to A2 S." },
      { part: "IR board IN4, IN3, IN2, IN1", to: "Shield S pins A0, A3, A4, A5", note: "Probes far left to far right. GND and VCC to A0 G and V." },
      { part: "Battery red", to: "Rocker switch, then L298N 12V", note: "Battery black to L298N GND." },
      { part: "L298N 5V and GND", to: "Shield IIC + and IIC -", note: "Powers the UNO from the driver." },
    ],
    steps: [
      { num: 9, title: "Top deck parts", desc: "Snap the rocker switch into its cutout. Glue the UNO case in the middle with the USB socket toward the right side, then press the Sensor Shield v5.0 onto the UNO. Drop the servo into the front slot and glue its ears. Keep the sensor on its arm aside until after the upload." },
      { num: 10, title: "Wiring", desc: "Follow the wiring table above, one row at a time, and tick each wire off as you go. Signal wires go on the S pins of the shield. Pass the wires through the two holes in the top deck before you plug them in." },
      { num: 11, title: "Join the decks", desc: "Set the top deck on the spacers and screw it down with four M3 × 10 screws. Stop as soon as each screw is snug." },
      { num: 12, title: "Upload and test", desc: "Switch the battery off and plug in the USB cable. In the Arduino IDE pick Tools > Board > Arduino Uno and the right Port, open R2WD_UNO.ino and press Upload. Open the Serial Monitor at 9600 baud: it shows what the probes and the sensor see. Fit the sensor arm while the servo sits centred, unplug the USB, switch the battery on and wave a hand in front of the sensor to start." },
    ],
    setup: [
      "Install the Arduino IDE 2 from arduino.cc.",
      "Plug the UNO in with the battery switched off. If no port appears, install the CH340 USB driver (most kit UNOs use this chip).",
      "No extra libraries: the sketch uses Servo, which comes with the IDE.",
    ],
    projectPins: {
      "Obstacle avoidance": "HC-SR04 on the servo (D10, A1, A2)",
      "Line following": "IR board on A0, A3, A4, A5",
    },
  },
  esp32: {
    id: "esp32",
    name: "ESP32",
    tag: "Wi-Fi phone remote",
    blurb: "Swaps the UNO for an ESP32 DevKit V1. It does everything the UNO version does and adds Wi-Fi: drive the car from any phone browser, no app needed.",
    good: ["Drive it from your phone", "Faster chip, more memory", "A step toward IoT projects"],
    sketchName: "R2WD_ESP32.ino",
    sketchUrl: "/round-2wd/code/R2WD_ESP32.ino",
    serialBaud: "115200",
    boardParts: [
      { qty: "1", name: "ESP32 DevKit V1 (30 pins)", note: "Not in the kit; replaces the UNO and shield" },
      { qty: "1", name: "ESP32 30-pin expansion board", note: "Optional but easier: G V S rows like the shield" },
      { qty: "2", name: "Resistors 1 kΩ and 2 kΩ", note: "Echo divider (2.2 kΩ works too)" },
      { qty: "1", name: "Micro-USB data cable", note: "Some cables only charge; use one that carries data" },
    ],
    extraBuy: "To buy besides the kit: an ESP32 DevKit V1 (30 pins), a 1 kΩ and a 2 kΩ resistor, and a micro-USB data cable. A 30-pin ESP32 expansion board is optional but makes wiring as easy as the shield.",
    wiring: [
      { part: "L298N IN1, IN2, IN3, IN4", to: "ESP32 GPIO 16, 17, 18, 19", note: "4 F-F jumpers. ENA and ENB keep their jumper caps." },
      { part: "Left motor", to: "L298N OUT1 (red), OUT2 (black)", note: "Swap the two wires if the wheel runs backward." },
      { part: "Right motor", to: "L298N OUT4 (red), OUT3 (black)", note: "" },
      { part: "Servo signal (orange)", to: "GPIO 13", note: "Red to 5V (VIN), brown to GND." },
      { part: "HC-SR04 Trig", to: "GPIO 23", note: "VCC to 5V (VIN), GND to GND." },
      { part: "HC-SR04 Echo", to: "GPIO 22 through the divider", note: "Echo, 1 kΩ, GPIO 22, 2 kΩ, GND. Never wire Echo straight to the ESP32.", warn: true },
      { part: "IR board IN4, IN3, IN2, IN1", to: "GPIO 34, 35, 32, 33", note: "Probes far left to far right." },
      { part: "IR board VCC", to: "ESP32 3V3", note: "Not 5V: then its outputs are safe 3.3 V signals. GND to GND.", warn: true },
      { part: "Battery red", to: "Rocker switch, then L298N 12V", note: "Battery black to L298N GND." },
      { part: "L298N 5V and GND", to: "ESP32 VIN and GND", note: "Powers the ESP32 from the driver." },
    ],
    steps: [
      { num: 9, title: "Top deck parts", desc: "Snap the rocker switch into its cutout. Glue the ESP32 (or its expansion board) where the UNO case would go, with the USB socket toward the right side and the metal antenna end pointing to the front, away from the battery. Drop the servo into the front slot and glue its ears. Keep the sensor on its arm aside until after the upload. The 3D model shows the UNO; the ESP32 sits in the same place." },
      { num: 10, title: "Make the Echo divider", desc: "The HC-SR04 answers with 5 V, but an ESP32 pin takes at most 3.3 V. Twist one leg of the 1 kΩ and one leg of the 2 kΩ resistor together and solder them. Solder the free end of the 1 kΩ to a jumper that goes to Echo, the joint to a jumper that goes to GPIO 22, and the free end of the 2 kΩ to a jumper that goes to GND. Cover the joints with tape or heat-shrink. A mini breadboard works too." },
      { num: 11, title: "Wiring", desc: "Follow the wiring table above, one row at a time, and tick each wire off as you go. Check the two orange warning rows twice: the IR board goes to 3V3, and Echo only through the divider. Pass the wires through the two holes in the top deck before you plug them in." },
      { num: 12, title: "Join the decks", desc: "Set the top deck on the spacers and screw it down with four M3 × 10 screws. Stop as soon as each screw is snug." },
      { num: 13, title: "Upload and test", desc: "Switch the battery off and plug in the USB cable. In the Arduino IDE pick Tools > Board > esp32 > ESP32 Dev Module and the right Port, open R2WD_ESP32.ino and press Upload. If it stops at 'Connecting...', hold the BOOT button until the upload starts. Open the Serial Monitor at 115200 baud to see the probes, the sensor and the car's Wi-Fi name. Fit the sensor arm while the servo sits centred, unplug the USB and switch the battery on." },
      { num: 14, title: "Drive it from your phone", desc: "On your phone, join the Wi-Fi network named R2WD- followed by four letters or numbers (password robot1234). Open http://192.168.4.1 in the browser. Hold an arrow to drive; let go and the car stops. Tap AUTO for line following or exploring, STOP to end. Waving a hand in front of the sensor still starts it too." },
    ],
    setup: [
      "Install the Arduino IDE 2 from arduino.cc.",
      "Open Tools > Board > Boards Manager, search esp32 and install 'esp32 by Espressif Systems', version 3.0 or newer. If it is not listed, add https://espressif.github.io/arduino-esp32/package_esp32_index.json under File > Preferences > Additional boards manager URLs.",
      "Plug the ESP32 in with the battery switched off. If no port appears, install the CP210x or CH340 USB driver (the chip name is printed next to the USB socket).",
      "No extra libraries: the sketch drives the servo with the ESP32's own PWM.",
    ],
    projectPins: {
      "Obstacle avoidance": "HC-SR04 on the servo (GPIO 13, 23, 22)",
      "Line following": "IR board on GPIO 34, 35, 32, 33",
    },
  },
};

export const BRAIN_ORDER = ["arduino", "esp32"];

// Shown above the build steps for first-time builders, whichever brain they pick.
export const NOVICE_TIPS = [
  "Read a whole step before you start it, then do it.",
  "Keep the battery switch off whenever the USB cable is plugged in, and while you wire.",
  "Red is plus, black or brown is minus. Check every power wire twice before you switch on.",
  "If something smells hot or the driver gets too hot to touch, switch off at once and check the wiring.",
  "Hot glue and the soldering iron are hot. Work with an adult the first time.",
];
