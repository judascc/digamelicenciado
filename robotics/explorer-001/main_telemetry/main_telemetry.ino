// Explorer 001 v1.3 - telemetry-only bench firmware. DISCONNECT MOTOR POWER, remove enable jumpers as appropriate.
// No MQTT subscription, no motion logic and no automatic navigation.
#include "telemetry_mqtt.h"
#include <initializer_list>
const int ENA=13, IN1=12, IN2=14, IN3=27, IN4=26, ENB=25;
const int TRIG=5,ECHO=18,LED_ROJO=22,LED_VERDE=23;
void disableMotors(){
  for(int pin:{ENA,ENB,IN1,IN2,IN3,IN4})digitalWrite(pin,LOW);
}
void setup(){
  Serial.begin(115200);
  // Disable enable pins before direction pins, then never enable them.
  for(int pin:{ENA,ENB,IN1,IN2,IN3,IN4}){digitalWrite(pin,LOW);pinMode(pin,OUTPUT);}
  disableMotors();
  pinMode(LED_ROJO,OUTPUT);pinMode(LED_VERDE,OUTPUT);
  digitalWrite(LED_ROJO,HIGH);digitalWrite(LED_VERDE,LOW);
  pinMode(TRIG,OUTPUT);digitalWrite(TRIG,LOW);pinMode(ECHO,INPUT);
  // Verify a 3.3 V-safe ECHO level before connecting the sensor.
  startTelemetry("main");
}
void loop(){
  disableMotors();
  if(readyToPublish()){
    digitalWrite(TRIG,LOW);delayMicroseconds(2);digitalWrite(TRIG,HIGH);delayMicroseconds(10);digitalWrite(TRIG,LOW);
    unsigned long duration=pulseIn(ECHO,HIGH,30000);
    float cm=duration/58.0f;
    char distance[24]="null";
    if(duration&&cm>=2&&cm<=400)snprintf(distance,sizeof(distance),"%.2f",cm);
    sendReading("main",distance,"null");
  }
  delay(10);
}
