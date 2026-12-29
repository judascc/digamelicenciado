// AI Thinker ESP32-CAM: only announces camera initialization and Wi-Fi status.
// No image upload, no HTTP streaming, no flash controls, no remote commands.
#include "telemetry_mqtt.h"
#include "esp_camera.h"
static bool cameraReady=false;
void setup(){
  Serial.begin(115200);
  pinMode(4,OUTPUT);digitalWrite(4,LOW);
  camera_config_t config={};
  config.ledc_channel=LEDC_CHANNEL_0;config.ledc_timer=LEDC_TIMER_0;
  config.pin_d0=5;config.pin_d1=18;config.pin_d2=19;config.pin_d3=21;
  config.pin_d4=36;config.pin_d5=39;config.pin_d6=34;config.pin_d7=35;
  config.pin_xclk=0;config.pin_pclk=22;config.pin_vsync=25;config.pin_href=23;
  config.pin_sccb_sda=26;config.pin_sccb_scl=27;config.pin_pwdn=32;config.pin_reset=-1;
  config.xclk_freq_hz=20000000;config.pixel_format=PIXFORMAT_JPEG;
  config.frame_size=psramFound()?FRAMESIZE_VGA:FRAMESIZE_QVGA;
  config.jpeg_quality=12;config.fb_count=1;
  config.fb_location=psramFound()?CAMERA_FB_IN_PSRAM:CAMERA_FB_IN_DRAM;
  config.grab_mode=CAMERA_GRAB_WHEN_EMPTY;
  cameraReady=esp_camera_init(&config)==ESP_OK;
  Serial.println(cameraReady?"Camera init OK":"Camera init failed");
  startTelemetry("camera");
}
void loop(){
  digitalWrite(4,LOW);
  if(readyToPublish())sendReading("camera","null",cameraReady?"true":"false");
  delay(10);
}
