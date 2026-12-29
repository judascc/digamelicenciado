#pragma once
// Copy to secrets.h locally, never commit it. Rotate exposed credentials first.
// Obtain the trusted root CA for the exact broker from its verified provider documentation.
#define WIFI_SSID "YOUR_WIFI"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"
#define MQTT_HOST "YOUR_HIVEMQ_CLUSTER_HOST"
#define MQTT_USER "YOUR_DEVICE_PUBLISH_ONLY_USER"
#define MQTT_PASSWORD "YOUR_NEW_DEVICE_PASSWORD"
static const char MQTT_ROOT_CA[] = R"PEM(
-----BEGIN CERTIFICATE-----
PASTE_VERIFIED_ROOT_CA_HERE
-----END CERTIFICATE-----
)PEM";
