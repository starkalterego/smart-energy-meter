/**
 * Smart Energy Meter with Power Theft Detection
 * -----------------------------------------------
 * Hardware:
 *   - ESP32
 *   - ZMPT101B Voltage Sensor  → GPIO 34 (ADC1_CH6)
 *   - ACS712 Current Sensor    → GPIO 35 (ADC1_CH7)
 *   - Relay Module             → GPIO 26
 *   - Magnetic Tamper Switch   → GPIO 27 (INPUT_PULLUP)
 *
 * Libraries required (install via Arduino Library Manager):
 *   - Firebase ESP Client  → https://github.com/mobizt/Firebase-ESP-Client
 *   - ArduinoJson          → v6.x
 *
 * Firebase Realtime Database structure:
 *   /meters/M001/latest    ← ESP32 writes here
 *   /meters/M001/alerts    ← ESP32 pushes alerts here
 *   /meters/M001/relay/on  ← Dashboard writes, ESP32 reads
 */

#include <WiFi.h>
#include <FirebaseESP32.h>
#include <ArduinoJson.h>
#include <math.h>

// ─── CONFIG ──────────────────────────────────────────────────────────────────
#define WIFI_SSID        "YourWiFiSSID"
#define WIFI_PASSWORD    "YourWiFiPassword"

#define FIREBASE_HOST    "your-project-id-default-rtdb.firebaseio.com"
#define FIREBASE_AUTH    "your-firebase-database-secret-or-auth-token"

#define METER_ID         "M001"

// ─── PIN DEFINITIONS ─────────────────────────────────────────────────────────
#define VOLTAGE_PIN      34
#define CURRENT_PIN      35
#define RELAY_PIN        26
#define TAMPER_PIN       27

// ─── CALIBRATION ─────────────────────────────────────────────────────────────
// Adjust these based on your sensor calibration:
#define VOLTAGE_CALIBRATION  0.5f   // Scale factor for ZMPT101B → Vrms
#define CURRENT_CALIBRATION  0.066f // Scale factor for ACS712 5A model (66mV/A)
#define ADC_MIDPOINT         2048   // 12-bit ADC midpoint (0–4095)
#define NUM_SAMPLES          500    // Samples per RMS calculation

// ─── THRESHOLDS ──────────────────────────────────────────────────────────────
#define OVERLOAD_WATTS       1500
#define THEFT_POWER_RATIO    0.7f  // if measured power < expected by this ratio → theft
#define PUBLISH_INTERVAL_MS  2000

// ─── GLOBALS ─────────────────────────────────────────────────────────────────
FirebaseData   fbData;
FirebaseConfig fbConfig;
FirebaseAuth   fbAuth;

float    energyKwh      = 0.0f;
uint32_t lastPublishMs  = 0;
uint32_t lastEnergyMs   = 0;
bool     relayEnabled   = false;

// ─── UTILITY ─────────────────────────────────────────────────────────────────
String getISO8601() {
  // Basic timestamp — for full NTP sync, add NTPClient library
  return String(millis() / 1000) + "s";
}

// Read True RMS from an ADC pin
float readRMS(int pin, float calibration) {
  long sumSq = 0;
  for (int i = 0; i < NUM_SAMPLES; i++) {
    int raw    = analogRead(pin) - ADC_MIDPOINT;
    sumSq     += (long)raw * raw;
    delayMicroseconds(100);
  }
  float rms = sqrt((float)sumSq / NUM_SAMPLES);
  return rms * (3.3f / 4095.0f) * calibration; // Convert to real units
}

// ─── SETUP ───────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);

  // Pin modes
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(TAMPER_PIN, INPUT_PULLUP);
  digitalWrite(RELAY_PIN, LOW); // relay off by default

  analogReadResolution(12); // ESP32 ADC: 12-bit

  // Wi-Fi
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected! IP: " + WiFi.localIP().toString());

  // Firebase
  fbConfig.host           = FIREBASE_HOST;
  fbConfig.signer.tokens.legacy_token = FIREBASE_AUTH;
  Firebase.begin(&fbConfig, &fbAuth);
  Firebase.reconnectWiFi(true);

  Serial.println("Firebase connected.");
}

// ─── LOOP ────────────────────────────────────────────────────────────────────
void loop() {
  uint32_t now = millis();

  // ── Read relay command from Firebase ───────────────────────────────────────
  String relayPath = "/meters/" + String(METER_ID) + "/relay/on";
  if (Firebase.getBool(fbData, relayPath.c_str())) {
    bool newState = fbData.boolData();
    if (newState != relayEnabled) {
      relayEnabled = newState;
      digitalWrite(RELAY_PIN, relayEnabled ? HIGH : LOW);
      Serial.println("Relay " + String(relayEnabled ? "ON" : "OFF"));
    }
  }

  // ── Publish sensor readings every PUBLISH_INTERVAL_MS ─────────────────────
  if (now - lastPublishMs >= PUBLISH_INTERVAL_MS) {
    lastPublishMs = now;

    // Sample sensors
    float voltage = readRMS(VOLTAGE_PIN, VOLTAGE_CALIBRATION);
    float current = readRMS(CURRENT_PIN, CURRENT_CALIBRATION);
    float power   = voltage * current;

    // Accumulate energy (kWh)
    float elapsedH  = (float)(now - lastEnergyMs) / 3600000.0f;
    energyKwh      += power * elapsedH / 1000.0f;
    lastEnergyMs    = now;

    // Check tamper
    bool tamper = (digitalRead(TAMPER_PIN) == LOW);

    // Simple theft detection: current with low voltage = anomaly
    bool theft = (current > 1.0f && voltage < 150.0f);

    String timestamp = getISO8601();

    // ── Build JSON and write to /meters/M001/latest ──────────────────────────
    FirebaseJson json;
    json.set("voltage",   voltage);
    json.set("current",   current);
    json.set("power",     power);
    json.set("energy",    energyKwh);
    json.set("theft",     theft || tamper);
    json.set("relayOn",   relayEnabled);
    json.set("timestamp", timestamp);

    String latestPath = "/meters/" + String(METER_ID) + "/latest";
    if (Firebase.setJSON(fbData, latestPath.c_str(), json)) {
      Serial.printf("Published → V:%.1f A:%.2f W:%.0f kWh:%.3f\n", voltage, current, power, energyKwh);
    } else {
      Serial.println("Firebase write failed: " + fbData.errorReason());
    }

    // ── Push alerts if needed ────────────────────────────────────────────────
    String alertsPath = "/meters/" + String(METER_ID) + "/alerts";

    if (theft || tamper) {
      FirebaseJson alertJson;
      alertJson.set("type",      tamper ? "tamper" : "theft");
      alertJson.set("severity",  "critical");
      alertJson.set("message",   tamper ? "Meter enclosure tamper detected!" : "Power theft detected — anomalous reading!");
      alertJson.set("timestamp", timestamp);
      alertJson.set("acknowledged", false);
      Firebase.pushJSON(fbData, alertsPath.c_str(), alertJson);
    } else if (power > OVERLOAD_WATTS) {
      FirebaseJson alertJson;
      alertJson.set("type",      "overload");
      alertJson.set("severity",  "warning");
      alertJson.set("message",   "Overload: " + String((int)power) + "W exceeds 1500W limit");
      alertJson.set("timestamp", timestamp);
      alertJson.set("acknowledged", false);
      Firebase.pushJSON(fbData, alertsPath.c_str(), alertJson);
    }
  }
}
