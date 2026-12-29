// AI Thinker ESP32-CAM, v1.3: telemetry + locally requested JPEG snapshots.
// No subscriptions, remote commands, flash, or public HTTP server.
#include "telemetry_mqtt.h"
#include "esp_camera.h"
static bool cameraReady=false;
static uint32_t captureStarted=0,lastFrame=0;
static bool captureEnabled=false;
static String serialLine;
const char* FRAME_TOPIC="dl/robots/explorer-001/camera/frame/v1";
static bool sendFrame(){
  if(!cameraReady || !mqtt.connected() || time(nullptr)<1700000000) return false;
  camera_fb_t* fb=esp_camera_fb_get();
  if(!fb)return false;
  bool ok=false;
  // A small bounded payload: 10-digit Unix time, newline, raw JPEG.
  if(fb->format==PIXFORMAT_JPEG && fb->len>=4 && fb->len<=40960){
    char header[16];
    int n=snprintf(header,sizeof(header),"%010llu\n",(unsigned long long)time(nullptr));
    if(n==11 && mqtt.beginPublish(FRAME_TOPIC,(unsigned int)(n+fb->len),false)){
      ok=mqtt.write((const uint8_t*)header,n)==(size_t)n;
      if(ok)ok=mqtt.write(fb->buf,fb->len)==fb->len;
      ok=mqtt.endPublish() && ok;
      if(!ok)tls.stop(); // abort an incomplete MQTT packet
    }
  }
  esp_camera_fb_return(fb);
  Serial.println(ok?"JPEG sent (QoS 0)":"JPEG not sent");
  return ok;
}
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
  config.frame_size=FRAMESIZE_QVGA;config.jpeg_quality=17;config.fb_count=1;
  config.fb_location=psramFound()?CAMERA_FB_IN_PSRAM:CAMERA_FB_IN_DRAM;
  config.grab_mode=CAMERA_GRAB_WHEN_EMPTY;
  cameraReady=esp_camera_init(&config)==ESP_OK;
  Serial.println(cameraReady?"Camera init OK":"Camera init failed");
  Serial.println("CAM_ON = 2 min snapshots; CAM_OFF = stop. Capture disabled on boot.");
  startTelemetry("camera");
}
void loop(){
  digitalWrite(4,LOW);
  if(readyToPublish())sendReading("camera","null",cameraReady?"true":"false");
  while(Serial.available()){
    const char ch=(char)Serial.read();
    if(ch=='\n'||ch=='\r'){
      if(serialLine=="CAM_ON"&&cameraReady&&!captureEnabled){
        captureEnabled=true;captureStarted=millis();lastFrame=millis()-15000;
        Serial.println("Local capture enabled for 120 seconds");
      }else if(serialLine=="CAM_OFF"){
        captureEnabled=false;Serial.println("Capture disabled");
      }
      serialLine="";
    }else if(serialLine.length()<24)serialLine+=ch;
  }
  if(captureEnabled && (uint32_t)(millis()-captureStarted)>=120000){
    captureEnabled=false;Serial.println("Capture expired");
  }
  if(captureEnabled && (uint32_t)(millis()-lastFrame)>=15000){
    lastFrame=millis();sendFrame();
  }
  delay(10);
}
