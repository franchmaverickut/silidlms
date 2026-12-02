/*
  Round 2WD Smart Car, Arduino UNO version (R2WD_UNO.ino)
  Printed round 2WD chassis (two motors and a ball caster) with an L298N
  driver, an UNO under a Sensor Shield v5.0, an HC-SR04 on a servo, and four
  IR line probes. Pins and wiring are the same as the 4WD + L298N build in
  the 3D assembly manual; only the tuning is gentler, because two wheels and
  a caster pivot much more easily than four skidding wheels.
  It needs only the Servo library, which comes with the Arduino IDE.

  HOW TO USE IT
    1. Switch on. The sensor turns to face straight ahead and the car waits.
    2. Put the car down. Hold a hand in front of the sensor, closer than
       10 cm, then take it away. The car starts.
    3. With black tape under the probes, the car FOLLOWS THE LINE and stops
       while something blocks the way. Without, it EXPLORES: it drives
       forward, and when something is close it backs up, looks right and
       left, and turns toward the side with more room. If it drives onto a
       line, it follows it.
    4. Lift the car and it stops, because the probes no longer see the floor.
       Put it down and wave again. A black patch about 10 cm long works as a
       finish box: the car stops on it.

  PINS (on the sensor shield; signal wires on the S pins)
    L298N IN1 IN2 IN3 IN4      D4 D5 D6 D7   ENA and ENB keep their jumper caps
    left motor                 OUT1, OUT2
    right motor                OUT3, OUT4
    servo                      D10
    HC-SR04 Trig, Echo         A1, A2
    IR board IN4 IN3 IN2 IN1   A0 A3 A4 A5   probes far left to far right

  SERIAL MONITOR at 9600 baud
    With the battery off and the USB cable in, the waiting car prints what
    the probes and the sensor see, 4 times a second. Good for testing.
*/
#include <Servo.h>

// ---------- pins ----------
const int IN1 = 4, IN2 = 5, IN3 = 6, IN4 = 7;   // L298N inputs; only D5 and D6 can pulse (PWM)
const int SERVO_PIN = 10;
const int TRIG = A1, ECHO = A2;
const int PROBE[4]     = {A0, A3, A4, A5};       // far left, left middle, right middle, far right
const int PROBE_POS[4] = {-3, -1, 1, 3};         // where each probe sits, about 1 cm per step

// ---------- tuning ----------
const bool LEFT_INVERT  = false;   // true if the left wheel rolls backward when it should go forward
const bool RIGHT_INVERT = false;   // the same for the right wheel
const int  LINE_BLACK   = HIGH;    // what a probe reads over black tape; set LOW if yours read 0

// following a line (2WD starting values; the 4WD uses 150, 30, 60 and 170)
const int   LINE_SPEED   = 130;    // speed on a straight line (0..255)
const float KP           = 25.0;   // steer harder the further the line is from the middle
const float KD           = 50.0;   // damping: reacts to how fast the line moves, stops the zig-zag
const int   SEARCH_SPEED = 150;    // spin speed while looking for a lost line
const int   LINE_STOP_CM = 15;     // stop while something is this close, go on when it's gone
const unsigned long LOST_MS   = 2000;   // look this long for a lost line, then explore
const unsigned long FINISH_MS = 150;    // all four probes black this long: finish box, or lifted

// exploring (2WD starting values; the 4WD uses 160, 200 and 400 ms)
const int   CRUISE_SPEED = 150;
const int   TURN_SPEED   = 170;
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

Servo neck;

enum Mode { WAITING, FOLLOWING, EXPLORING };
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

// ---------- motors ----------
// With ENA and ENB capped the driver is always on, and the IN pins alone set each side:
//   IN2 HIGH, IN1 LOW: left wheels forward     IN4 HIGH, IN3 LOW: right wheels forward
//   IN1 HIGH, IN2 LOW: left wheels backward    IN3 HIGH, IN4 LOW: right wheels backward
//   both the same: brake
// For speed, one pin of each pair pulses on and off (PWM). The share of the time
// the two pins differ sets the speed.

// speed -255..255 for each side; positive = forward
void setMotor(int left, int right) {
  if (LEFT_INVERT)  left = -left;
  if (RIGHT_INVERT) right = -right;
  left  = constrain(left, -255, 255);
  right = constrain(right, -255, 255);

  if (left >= 0) { digitalWrite(IN1, LOW);  analogWrite(IN2, left); }           // IN2 pulses forward
  else           { digitalWrite(IN1, HIGH); analogWrite(IN2, 255 + left); }     // IN2 LOW = backward, HIGH = brake
  if (right >= 0) { digitalWrite(IN4, HIGH); analogWrite(IN3, 255 - right); }   // IN3 LOW = forward, HIGH = brake
  else            { digitalWrite(IN4, LOW);  analogWrite(IN3, -right); }        // IN3 pulses backward
}
void stopMotors() { setMotor(0, 0); }

// Turn on the spot: positive speed turns right, negative turns left.
void spin(int speed, unsigned long ms) {
  setMotor(speed, -speed);
  delay(ms);
  stopMotors();
  delay(100);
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
  neck.write(angle);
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
void startFollowing(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = FOLLOWING;
  lastPos = linePos;
  lostSince = 0;
  blackSince = 0;
  closePings = 0;
}

void startExploring(const __FlashStringHelper *why) {
  Serial.println(why);
  mode = EXPLORING;
  blackSince = 0;
  closePings = 0;
  stuckSince = millis();
}

void stopAndWait(const __FlashStringHelper *why) {
  stopMotors();
  neck.write(SERVO_CENTER);
  Serial.println(why);
  Serial.println(F("Stopped. Wave to start again."));
  mode = WAITING;
  handPings = 0;
}

// ---------- waiting ----------
void printSensors(int d) {
  Serial.print(F("Probes "));
  for (int i = 0; i < 4; i++) Serial.print(digitalRead(PROBE[i]) == LINE_BLACK ? '1' : '0');
  Serial.print(F("   distance "));
  if (d > 0) { Serial.print(d); Serial.println(F(" cm")); }
  else Serial.println(F("--"));
}

void startDriving() {
  Serial.println(F("Go!"));
  delay(500);                       // give the hand time to get clear
  readLine();
  useProbes = seen < 4;
  if (seen > 0 && seen < 4) startFollowing(F("Line under the car: following it."));
  else if (useProbes)       startExploring(F("No line under the car: exploring."));
  else                      startExploring(F("All four probes see black, so the floor is dark: exploring without them."));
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
  Serial.println(F("Something in the way: waiting."));
  int clearPings = 0;
  while (clearPings < 8) {
    delay(PING_MS);
    int d = pingCm(LINE_STOP_CM + 5);
    clearPings = (d > 0 && d <= LINE_STOP_CM + 5) ? 0 : clearPings + 1;
  }
  closePings = 0;
  Serial.println(F("Clear: going on."));
}

void followLine() {
  readLine();

  // All four black: a cross line (drive straight over it), the finish box, or the car was lifted.
  if (seen == 4) {
    if (blackSince == 0) blackSince = millis();
    if (millis() - blackSince > FINISH_MS) {
      stopAndWait(F("All four probes see black: finish box, or lifted."));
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
      startExploring(F("Lost the line: exploring."));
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

  // line to the right (pos > 0): left wheels faster, right wheels slower, so the car turns right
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
  neck.write(SERVO_CENTER);
  delay(300);
  Serial.print(F("Left ")); Serial.print(left);
  Serial.print(F(" cm, right ")); Serial.print(right); Serial.println(F(" cm"));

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
        stopAndWait(F("All four probes see black: lifted?"));
        return;
      }
    } else {
      blackSince = 0;
      if (seen > 0) {
        startFollowing(F("Found a line: following it."));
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
    if (stuck) Serial.println(F("Not moving: backing out."));
    if (stuck || closePings >= 2) {
      lookAndTurn();
      return;
    }
    setMotor(CRUISE_SPEED, CRUISE_SPEED);
  }
  delay(LOOP_MS);
}

// ---------- main ----------
void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT);
  stopMotors();
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  for (int i = 0; i < 4; i++) pinMode(PROBE[i], INPUT);
  neck.attach(SERVO_PIN);
  neck.write(SERVO_CENTER);
  Serial.begin(9600);
  Serial.println(F("Smart car ready. Probes print far left to far right, 1 = black."));
  Serial.println(F("Wave a hand in front of the sensor to start."));
}

void loop() {
  if (mode == WAITING)        waitForWave();
  else if (mode == FOLLOWING) followLine();
  else                        explore();
}
