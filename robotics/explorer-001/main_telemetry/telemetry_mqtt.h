// Explorer 001 v1.3.0: telemetry-only (never subscribes or publishes commands).
// Use separate broker credentials for each physical component and exact-topic ACLs.
#pragma once
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <time.h>
#include <esp_system.h>
#include "secrets.h"

static WiFiClientSecure tls;
static PubSubClient mqtt(tls);
static char bootId[37];
static uint32_t nextSeq = 0;
static uint32_t lastTick = 0, lastConnect = 0;
static const char* FIRMWARE = "1.3.0";
static char clientId[64];
static char topic[96];
static void startTelemetry(const char* component) {
  snprintf(clientId,sizeof(clientId),"explorer-001-%s-%012llx",component,(unsigned long long)ESP.getEfuseMac());
  snprintf(topic,sizeof(topic),"dl/robots/explorer-001/%s/telemetry/v1",component);
  snprintf(bootId,sizeof(bootId),"%08lx-%04lx-%04lx-%04lx-%04lx%08lx",
    (unsigned long)esp_random(),(unsigned long)(esp_random()&0xffff),
    (unsigned long)((esp_random()&0x0fff)|0x4000),(unsigned long)((esp_random()&0x3fff)|0x8000),
    (unsigned long)(esp_random()&0xffff),(unsigned long)esp_random());
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(WIFI_SSID,WIFI_PASSWORD);
  configTime(0,0,"pool.ntp.org","time.google.com");
  tls.setCACert(MQTT_ROOT_CA);
  mqtt.setServer(MQTT_HOST,8883);
  mqtt.setBufferSize(768);
  mqtt.setSocketTimeout(4);
  mqtt.setKeepAlive(20);
}
static bool readyToPublish() {
  if(WiFi.status()!=WL_CONNECTED){ if(mqtt.connected())mqtt.disconnect();return false;}
  if(time(nullptr)<1700000000)return false; // TLS and timestamps require a synchronized clock
  if(!mqtt.connected()){
    if((uint32_t)(millis()-lastConnect)<5000)return false;
    lastConnect=millis();
    if(!mqtt.connect(clientId,MQTT_USER,MQTT_PASSWORD)) {Serial.printf("MQTT status: %d\n",mqtt.state());return false;}
    Serial.println("MQTT telemetry connected");
  }
  mqtt.loop();
  if((uint32_t)(millis()-lastTick)<15000)return false;
  lastTick=millis();
  return true;
}
static void sendReading(const char* component,const char* distance,const char* cameraReady){
  time_t now=time(nullptr); struct tm utc;
  if(!gmtime_r(&now,&utc))return;
  char timestamp[24];
  strftime(timestamp,sizeof(timestamp),"%Y-%m-%dT%H:%M:%SZ",&utc);
  char payload[640];
  int n=snprintf(payload,sizeof(payload),
    "{\"version\":1,\"robot_id\":\"explorer-001\",\"component\":\"%s\",\"boot_id\":\"%s\",\"seq\":%lu,\"observed_at\":\"%s\",\"firmware_version\":\"%s\",\"uptime_seconds\":%lu,\"camera_ready\":%s,\"metrics\":{\"distance_cm\":%s,\"temperature_c\":null,\"humidity_pct\":null,\"rssi_dbm\":%d,\"soil_adc\":null,\"motion\":null}}",
    component,bootId,(unsigned long)nextSeq++,timestamp,FIRMWARE,(unsigned long)(millis()/1000),cameraReady,distance,WiFi.RSSI());
  if(n>0&&n<(int)sizeof(payload)){bool sent=mqtt.publish(topic,payload,false);Serial.println(sent?"Telemetry sent (QoS 0)":"Telemetry not sent");Serial.println(payload);}
}
