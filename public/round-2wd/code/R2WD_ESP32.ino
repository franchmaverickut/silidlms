/*
  Round 2WD Smart Car, ESP32 version (R2WD_ESP32.ino)
  Same printed chassis, L298N, HC-SR04 on a servo and four IR probes as the
  Arduino UNO version, with an ESP32 DevKit V1 (30 pins) as the brain. It
  drives itself exactly like the UNO version, and adds a phone remote over
  Wi-Fi: no app to install, just a web page.
  Needs the "esp32 by Espressif Systems" board package, version 3.0 or newer.
  No extra libraries: the servo is driven with the ESP32's own PWM.

  HOW TO USE IT
    1. Switch on. The sensor turns to face straight ahead and the car waits.
    2. Start it either way:
       - Wave: hold a hand closer than 10 cm in front of the sensor, then
         take it away.
       - Phone: join the Wi-Fi network R2WD-xxxx (password robot1234), open
         http://192.168.4.1 and tap AUTO. The Serial Monitor shows the name.
    3. On black tape the car FOLLOWS THE LINE and waits while something
       blocks the way. Without tape it EXPLORES: it drives forward, and when
       something is close it backs up, looks right and left, and turns toward
       the side with more room.
    4. On the phone page, hold an arrow to drive it yourself. Let go and it
       stops. STOP ends any mode. Lift the car and it stops by itself.

  PINS (ESP32 GPIO numbers, printed on the board as D16, D17 ... or 16, 17 ...)
    L298N IN1 IN2 IN3 IN4      16 17 18 19   ENA and ENB keep their jumper caps
    left motor                 OUT1, OUT2
    right motor                OUT3, OUT4
    servo signal               13            servo red to 5V
    HC-SR04 Trig               23            HC-SR04 VCC to 5V
    HC-SR04 Echo               22            THROUGH THE 1k / 2k DIVIDER (5 V would hurt the ESP32)
    IR board IN4 IN3 IN2 IN1   34 35 32 33   probes far left to far right; IR board VCC to 3V3
    power                      L298N 5V to ESP32 VIN, L298N GND to ESP32 GND

  SERIAL MONITOR at 115200 baud
    With the battery off and the USB cable in, the waiting car prints what
    the probes and the sensor see, 4 times a second. Good for testing.
*/
#include <WiFi.h>
#include <WebServer.h>

#if ESP_ARDUINO_VERSION_MAJOR < 3
#error "Update the board package: Tools > Board > Boards Manager > esp32 by Espressif Systems, version 3.0 or newer."
#endif

// ---------- pins ----------
const int IN1 = 16, IN2 = 17, IN3 = 18, IN4 = 19;   // L298N inputs
const int SERVO_PIN = 13;
const int TRIG = 23, ECHO = 22;
const int PROBE[4]     = {34, 35, 32, 33};          // far left, left middle, right middle, far right
const int PROBE_POS[4] = {-3, -1, 1, 3};            // where each probe sits, about 1 cm per step

// ---------- Wi-Fi remote ----------
const char *WIFI_PASSWORD = "robot1234";            // at least 8 characters
const unsigned long REMOTE_TIMEOUT_MS = 400;        // no command from the phone this long: stop

// ---------- tuning ----------
const bool LEFT_INVERT  = false;   // true if the left wheel rolls backward when it should go forward
const bool RIGHT_INVERT = false;   // the same for the right wheel
const int  LINE_BLACK   = HIGH;    // what a probe reads over black tape; set LOW if yours read 0

// following a line
const int   LINE_SPEED   = 140;    // speed on a straight line (0..255)
const float KP           = 25.0;   // steer harder the further the line is from the middle
const float KD           = 50.0;   // damping: reacts to how fast the line moves, stops the zig-zag
const int   SEARCH_SPEED = 160;    // spin speed while looking for a lost line
const int   LINE_STOP_CM = 15;     // stop while something is this close, go on when it's gone
const unsigned long LOST_MS   = 2000;   // look this long for a lost line, then explore
const unsigned long FINISH_MS = 150;    // all four probes black this long: finish box, or lifted

// exploring
const int   CRUISE_SPEED = 160;
const int   TURN_SPEED   = 180;
const int   REMOTE_SPEED = 170;    // speed when you drive it from the phone
const int   STOP_CM      = 30;     // this close or closer: back up, look around, turn (25 to 45)
const unsigned long BACKUP_MS = 300;
const unsigned long TURN_MS   = 300;   // about a quarter turn; tune on your floor
const unsigned long STUCK_MS  = 2000;  // distance ahead unchanged this long while driving: stuck

// servo and ultrasonic sensor
const int SERVO_CENTER = 90;       // straight ahead; fit the sensor while the servo sits here
const int LOOK_RIGHT   = 30;
const int LOOK_LEFT    = 150;
const int WAVE_CM      = 10;       // a hand closer than this, then taken away, starts the car

const unsigned long LOOP_MS = 20;  // read the probes 50 times a second
const unsigned long PING_MS = 60;  // ping at most this often, so the last echo has died away

WebServer server(80);
char ssid[16];

enum Mode { WAITING, FOLLOWING, EXPLORING, REMOTE };
Mode mode = WAITING;
bool useProbes = true;          // false when all four probes saw black at the start: a dark floor

int   seen = 0;                 // how many probes see black, 0..4
float linePos = 0;              // where the line was last seen: -3 far left .. 0 middle .. +3 far right
float lastPos = 0;              // the steering position one loop ago, for the KD term
unsigned long lostSince = 0;    // when the line went out of sight (0 = in sight)
unsigned long blackSince = 0;   // when all four probes went black (0 = they aren't)
unsigned long lastPing = 0;
int closePings = 0;             // pings in a row that found something close
int handPings = 0;              // pings in a row that found a hand, while waiting
unsigned long lastPrint = 0;
unsigned long lastTurn = 0;     // when the last look-around ended
int stuckCm = 0;                // exploring: the distance ahead when it last changed...
unsigned long stuckSince = 0;   // ...and when that was
unsigned long lastCommand = 0;  // remote: when the phone last sent a direction

// ---------- motors ----------
// With ENA and ENB capped the driver is always on, and the IN pins alone set each side:
//   IN2 on, IN1 off: left wheel forward     IN4 on, IN3 off: right wheel forward
//   IN1 on, IN2 off: left wheel backward    IN3 on, IN4 off: right wheel backward
// The pin that is "on" pulses (PWM); the share of the time it is on sets the speed.
const int PWM_FREQ = 1000;         // 1 kHz suits the L298N
const int PWM_BITS = 8;            // duty 0..255, like analogWrite on the UNO

// speed -255..255 for each side; positive = forward
void setMotor(int left, int right) {
  if (LEFT_INVERT)  left = -left;
  if (RIGHT_INVERT) right = -right;
  left  = constrain(left, -255, 255);
  right = constrain(right, -255, 255);
  if (left >= 0)  { ledcWrite(IN1, 0);     ledcWrite(IN2, left); }
  else            { ledcWrite(IN1, -left); ledcWrite(IN2, 0); }
  if (right >= 0) { ledcWrite(IN3, 0);      ledcWrite(IN4, right); }
  else            { ledcWrite(IN3, -right); ledcWrite(IN4, 0); }
}
void stopMotors() { setMotor(0, 0); }

// Turn on the spot: positive speed turns right, negative turns left.
void spin(int speed, unsigned long ms) {
  setMotor(speed, -speed);
  delay(ms);
  stopMotors();
  delay(100);
}

// ---------- servo ----------
// A hobby servo wants a pulse every 20 ms (50 Hz): 500 us = 0 degrees, 2400 us = 180 degrees.
const int SERVO_BITS = 14;         // duty 0..16383 for the whole 20 ms
void servoWrite(int angle) {
  angle = constrain(angle, 0, 180);
  long us = map(angle, 0, 180, 500, 2400);
  ledcWrite(SERVO_PIN, us * 16383L / 20000L);
}

// ---------- ultrasonic sensor ----------
// One ping. Returns the distance in cm, or 0 if nothing answered from within maxCm.
int pingCm(int maxCm) {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long us = pulseIn(ECHO, HIGH, maxCm * 58UL + 2000);   // 58 microseconds per cm, there and back
  return us / 58;
}

int pingOrFar() {
  int d = pingCm(300);
  return d == 0 ? 300 : d;          // no echo: nothing within 3 m
}

// Distance with the sensor turned to angle. The middle of three pings throws away one bad echo.
int lookCm(int angle) {
  servoWrite(angle);
  delay(450);                       // let the servo get there
  int a = pingOrFar(); delay(30);
  int b = pingOrFar(); delay(30);
  int c = pingOrFar();
  return max(min(a, b), min(max(a, b), c));
}

// True once two pings in a row have found something within cm.
bool closeAhead(int cm) {
  if (millis() - lastPing < PING_MS) return closePings >= 2;
  lastPing = millis();
  int d = pingCm(cm);
  closePings = (d > 0 && d <= cm) ? closePings + 1 : 0;
  return closePings >= 2;
}

// ---------- IR probes ----------
// Counts the probes that see black into seen. If any do, their average position goes into linePos.
void readLine() {
  int sum = 0;
  seen = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(PROBE[i]) == LINE_BLACK) {
      seen++;
      sum += PROBE_POS[i];
    }
  }
  if (seen > 0) linePos = (float)sum / seen;
}

// ---------- switching jobs ----------
void startFollowing(const char *why) {
  Serial.println(why);
  mode = FOLLOWING;
  lastPos = linePos;
  lostSince = 0;
  blackSince = 0;
  closePings = 0;
}

void startExploring(const char *why) {
  Serial.println(why);
  mode = EXPLORING;
  blackSince = 0;
  closePings = 0;
  stuckSince = millis();
}

void stopAndWait(const char *why) {
  stopMotors();
  servoWrite(SERVO_CENTER);
  Serial.println(why);
  Serial.println("Stopped. Wave, or tap AUTO on the phone, to start again.");
  mode = WAITING;
  handPings = 0;
}

// ---------- waiting ----------
void printSensors(int d) {
  Serial.print("Probes ");
  for (int i = 0; i < 4; i++) Serial.print(digitalRead(PROBE[i]) == LINE_BLACK ? '1' : '0');
  Serial.print("   distance ");
  if (d > 0) { Serial.print(d); Serial.println(" cm"); }
  else Serial.println("--");
}

void startDriving() {
  Serial.println("Go!");
  delay(500);                       // give the hand time to get clear
  readLine();
  useProbes = seen < 4;
  if (seen > 0 && seen < 4) startFollowing("Line under the car: following it.");
  else if (useProbes)       startExploring("No line under the car: exploring.");
  else                      startExploring("All four probes see black, so the floor is dark: exploring without them.");
}

// Starts the car once a hand has come closer than WAVE_CM and gone away again.
void waitForWave() {
  int d = pingCm(100);
  if (d > 0 && d < WAVE_CM) {
    handPings++;
  } else if (handPings >= 2) {
    handPings = 0;
    startDriving();
    return;
  } else {
    handPings = 0;
  }
  if (millis() - lastPrint >= 250) {
    lastPrint = millis();
    printSensors(d);
  }
  delay(PING_MS);
}

// ---------- following a line ----------
// Something in the way: stop until it has been gone for about half a second.
void waitForClearPath() {
  stopMotors();
  Serial.println("Something in the way: waiting.");
  int clearPings = 0;
  while (clearPings < 8 && mode == FOLLOWING) {
    server.handleClient();          // the phone can still stop or steer the car
    delay(PING_MS);
    int d = pingCm(LINE_STOP_CM + 5);
    clearPings = (d > 0 && d <= LINE_STOP_CM + 5) ? 0 : clearPings + 1;
  }
  closePings = 0;
  if (mode == FOLLOWING) Serial.println("Clear: going on.");
}

void followLine() {
  readLine();

  // All four black: a cross line (drive straight over it), the finish box, or the car was lifted.
  if (seen == 4) {
    if (blackSince == 0) blackSince = millis();
    if (millis() - blackSince > FINISH_MS) {
      stopAndWait("All four probes see black: finish box, or lifted.");
      return;
    }
    setMotor(LINE_SPEED, LINE_SPEED);
    delay(LOOP_MS);
    return;
  }
  blackSince = 0;

  float pos = linePos;
  if (seen == 0) {
    if (lostSince == 0) lostSince = millis();
    if (millis() - lostSince > LOST_MS) {
      startExploring("Lost the line: exploring.");
      return;
    }
    if (abs(linePos) >= 2) {
      // it slipped out past an outer probe: spin back toward that side
      if (linePos < 0) setMotor(-SEARCH_SPEED, SEARCH_SPEED);
      else             setMotor(SEARCH_SPEED, -SEARCH_SPEED);
      delay(LOOP_MS);
      return;
    }
    pos = 0;                        // last seen under a middle probe: it's between the two middle probes
  } else {
    lostSince = 0;
  }

  if (closeAhead(LINE_STOP_CM)) {
    waitForClearPath();
    return;
  }

  // line to the right (pos > 0): left wheel faster, right wheel slower, so the car turns right
  float correction = KP * pos + KD * (pos - lastPos);
  lastPos = pos;
  setMotor(LINE_SPEED + (int)correction, LINE_SPEED - (int)correction);
  delay(LOOP_MS);
}

// ---------- exploring ----------
// Something close ahead: back up, look both ways, and turn toward the side with more room.
// Back here within 1.5 s of the last turn means a corner: turn round instead.
void lookAndTurn() {
  bool cornered = millis() - lastTurn < 1500;
  stopMotors();
  delay(100);
  setMotor(-CRUISE_SPEED, -CRUISE_SPEED);
  delay(BACKUP_MS);
  stopMotors();

  int right = lookCm(LOOK_RIGHT);
  int left  = lookCm(LOOK_LEFT);
  servoWrite(SERVO_CENTER);
  delay(300);
  Serial.printf("Left %d cm, right %d cm\n", left, right);

  int toRoom = left > right ? -TURN_SPEED : TURN_SPEED;          // spin toward the side with more room
  if (cornered || (left <= STOP_CM && right <= STOP_CM)) spin(toRoom, TURN_MS * 2);   // turn round
  else                                                    spin(toRoom, TURN_MS);
  closePings = 0;
  lastTurn = millis();
  stuckSince = millis();
}

void explore() {
  if (useProbes) {
    readLine();
    if (seen == 4) {
      if (blackSince == 0) blackSince = millis();
      if (millis() - blackSince > FINISH_MS) {
        stopAndWait("All four probes see black: lifted?");
        return;
      }
    } else {
      blackSince = 0;
      if (seen > 0) {
        startFollowing("Found a line: following it.");
        return;
      }
    }
  }

  if (millis() - lastPing >= PING_MS) {
    lastPing = millis();
    int d = pingCm(300);
    closePings = (d > 0 && d <= STOP_CM) ? closePings + 1 : 0;
    // Driving, yet the distance ahead stays the same: stuck on something the sensor can't see.
    if (d == 0 || abs(d - stuckCm) > 2) { stuckCm = d; stuckSince = millis(); }
    bool stuck = millis() - stuckSince > STUCK_MS;
    if (stuck) Serial.println("Not moving: backing out.");
    if (stuck || closePings >= 2) {
      lookAndTurn();
      return;
    }
    setMotor(CRUISE_SPEED, CRUISE_SPEED);
  }
  delay(LOOP_MS);
}

// ---------- phone remote ----------
// Driving by hand: the phone repeats the direction every 150 ms while a button is held.
void remoteDrive() {
  if (millis() - lastCommand > REMOTE_TIMEOUT_MS) stopMotors();   // button let go, or Wi-Fi dropped
  delay(5);
}

const char PAGE[] = R"HTML(<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>R2WD remote</title><style>
body{margin:0;font-family:Arial,sans-serif;background:#f4f4f2;color:#222;text-align:center;user-select:none;-webkit-user-select:none}
h1{font-size:20px;margin:16px 0 4px}p{margin:0 0 12px;color:#666;font-size:14px}
.pad{display:grid;grid-template-columns:repeat(3,90px);grid-template-rows:repeat(3,90px);gap:10px;justify-content:center;margin:18px 0}
button{font-size:30px;border:0;border-radius:18px;background:#2b3990;color:#fff;touch-action:none}
button:active{background:#f07c00}.row{display:flex;gap:10px;justify-content:center}
.row button{font-size:18px;padding:16px 26px}.stop{background:#c0392b}.auto{background:#2a7a4b}
</style></head><body><h1>Round 2WD remote</h1><p id="st">Hold an arrow to drive</p>
<div class="pad"><span></span><button data-d="f">&#9650;</button><span></span>
<button data-d="l">&#9664;</button><button class="stop" data-d="s">&#9632;</button><button data-d="r">&#9654;</button>
<span></span><button data-d="b">&#9660;</button><span></span></div>
<div class="row"><button class="auto" id="auto">AUTO</button><button class="stop" id="stop">STOP</button></div>
<script>
let t=null;const st=document.getElementById('st');
function send(u){fetch(u).then(r=>r.text()).then(x=>st.textContent=x).catch(()=>st.textContent='No connection')}
function go(d){send('/go?d='+d)}
document.querySelectorAll('[data-d]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{e.preventDefault();clearInterval(t);go(b.dataset.d);t=setInterval(()=>go(b.dataset.d),150)});
 ['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>{if(t){clearInterval(t);t=null;go('s')}}));
});
document.getElementById('auto').onclick=()=>send('/mode?m=auto');
document.getElementById('stop').onclick=()=>send('/mode?m=stop');
</script></body></html>)HTML";

void handleRoot() { server.send(200, "text/html", PAGE); }

void handleGo() {
  String d = server.arg("d");
  if (mode != REMOTE) { stopMotors(); servoWrite(SERVO_CENTER); mode = REMOTE; Serial.println("Phone remote."); }
  lastCommand = millis();
  int s = REMOTE_SPEED;
  if (d == "f")      setMotor(s, s);
  else if (d == "b") setMotor(-s, -s);
  else if (d == "l") setMotor(-s, s);
  else if (d == "r") setMotor(s, -s);
  else               stopMotors();
  server.send(200, "text/plain", "Driving by hand");
}

void handleMode() {
  String m = server.arg("m");
  if (m == "auto") {
    stopMotors();
    server.send(200, "text/plain", "Auto: line or explore");
    startDriving();
  } else {
    stopAndWait("Stopped from the phone.");
    server.send(200, "text/plain", "Stopped");
  }
}

// ---------- main ----------
void setup() {
  Serial.begin(115200);
  // motors first, then the servo, so the servo gets a PWM timer of its own (50 Hz vs 1 kHz)
  ledcAttach(IN1, PWM_FREQ, PWM_BITS);
  ledcAttach(IN2, PWM_FREQ, PWM_BITS);
  ledcAttach(IN3, PWM_FREQ, PWM_BITS);
  ledcAttach(IN4, PWM_FREQ, PWM_BITS);
  stopMotors();
  ledcAttach(SERVO_PIN, 50, SERVO_BITS);
  servoWrite(SERVO_CENTER);
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PROBE[i], INPUT);

  uint64_t mac = ESP.getEfuseMac();
  snprintf(ssid, sizeof(ssid), "R2WD-%04X", (unsigned)((mac >> 32) & 0xFFFF));   // a different name for every car
  WiFi.softAP(ssid, WIFI_PASSWORD);
  server.on("/", handleRoot);
  server.on("/go", handleGo);
  server.on("/mode", handleMode);
  server.begin();

  Serial.println("Smart car ready. Probes print far left to far right, 1 = black.");
  Serial.printf("Phone remote: join Wi-Fi %s (password %s), open http://%s\n",
                ssid, WIFI_PASSWORD, WiFi.softAPIP().toString().c_str());
  Serial.println("Or wave a hand in front of the sensor to start.");
}

void loop() {
  server.handleClient();
  if (mode == WAITING)        waitForWave();
  else if (mode == FOLLOWING) followLine();
  else if (mode == EXPLORING) explore();
  else                        remoteDrive();
}
