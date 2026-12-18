#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>
#include <Wire.h>

const char* WIFI_SSID = "WIFI_ADI";
const char* WIFI_PASS = "WIFI_SIFRESI";
const char* SERVER_URL = "http://BILGISAYAR_IP:5000/api/alarm";

const int MPU_ADDR = 0x68;
const int PIN_BUZZER = D5;
const int PIN_LED_RED = D6;
const int PIN_LED_GREEN = D7;

const float SHAKE_THRESHOLD = 0.45;
unsigned long lastAlertTime = 0;
const unsigned long ALERT_COOLDOWN_MS = 4000;

void sendAlarmToServer(float magnitudeG) {
  if (WiFi.status() != WL_CONNECTED) return;

  WiFiClient client;
  HTTPClient http;
  http.begin(client, SERVER_URL);
  http.addHeader("Content-Type", "application/json");

  String payload = "{\"device\":\"nodemcu-mpu6050\",\"magnitude_g\":" + String(magnitudeG, 2) + "}";
  int httpCode = http.POST(payload);
  http.end();
}

void triggerAlert(float magnitudeG) {
  unsigned long now = millis();
  if (now - lastAlertTime < ALERT_COOLDOWN_MS) return;
  lastAlertTime = now;

  digitalWrite(PIN_LED_GREEN, LOW);
  digitalWrite(PIN_LED_RED, HIGH);
  digitalWrite(PIN_BUZZER, HIGH);

  sendAlarmToServer(magnitudeG);

  delay(800);
  digitalWrite(PIN_BUZZER, LOW);
  delay(700);
  digitalWrite(PIN_LED_RED, LOW);
  digitalWrite(PIN_LED_GREEN, HIGH);
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_LED_RED, OUTPUT);
  pinMode(PIN_LED_GREEN, OUTPUT);

  digitalWrite(PIN_BUZZER, LOW);
  digitalWrite(PIN_LED_RED, LOW);
  digitalWrite(PIN_LED_GREEN, HIGH);

  Wire.begin(D2, D1);
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x6B);
  Wire.write(0);
  Wire.endTransmission(true);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }
}

void loop() {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);
  Wire.endTransmission(false);
  Wire.requestFrom(MPU_ADDR, 6, true);

  int16_t rawX = (Wire.read() << 8) | Wire.read();
  int16_t rawY = (Wire.read() << 8) | Wire.read();
  int16_t rawZ = (Wire.read() << 8) | Wire.read();

  float ax = rawX / 16384.0;
  float ay = rawY / 16384.0;
  float az = rawZ / 16384.0;

  float totalG = sqrt(ax * ax + ay * ay + az * az);
  float dynamicG = fabs(totalG - 1.0);

  if (dynamicG >= SHAKE_THRESHOLD) {
    triggerAlert(dynamicG);
  }

  delay(30);
}
