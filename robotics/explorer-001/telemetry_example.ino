// Explorer 001 | firmware draft 0.1.0 | SERIAL ONLY.
// No network, no motor outputs, no OTA. Bench test with motor power disconnected.
// Verify GPIO assignments against your actual wiring before specifying any pins.
#include <Arduino.h>
#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_OFF); // No physical/network session in this prototype.
}

void loop() {
  // Null means not measured; do not substitute synthetic values for physical data.
  // Replace nulls only with validated readings from calibrated sensors.
  Serial.println("{\"distance_cm\":null,\"temperature_c\":null,\"humidity_pct\":null,\"rssi_dbm\":null,\"soil_adc\":null,\"motion\":null}");
  delay(5000);
}
