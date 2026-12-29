export const explorer = {id:"explorer-001",name:"Explorer 001",board:"ESP32 DevKit V1",firmware:"0.1.0-propuesta"} as const;
export const sensors = [
  {name:"HC-SR04",metric:"Distancia frontal",unit:"cm",state:"Por verificar"},
  {name:"DHT11",metric:"Temperatura / humedad",unit:"°C / %",state:"Por verificar"},
  {name:"PIR SR505",metric:"Presencia",unit:"booleano",state:"Por verificar"},
  {name:"Sensor de suelo",metric:"Lectura analógica",unit:"ADC",state:"Por calibrar"},
  {name:"ESP32-CAM",metric:"Visión",unit:"",state:"No conectada"},
  {name:"Wi-Fi",metric:"Señal",unit:"dBm",state:"Por verificar"}
] as const;
export type Robot = {id:string;name:string;board:string;firmware:string};
export type Sample = {distance_cm:number|null;temperature_c:number|null;humidity_pct:number|null;rssi_dbm:number|null;soil_adc:number|null;motion:boolean|null};
export const demoSamples:Sample[] = Array.from({length:12},(_,i)=>({distance_cm:[88,81,74,62,49,36,22,18,31,47,54,63][i],temperature_c:24+i%3,humidity_pct:60+i%4,rssi_dbm:-54-i%4,soil_adc:1820+i*17,motion:i===6||i===7}));
export const simulationCommands=["avanzar","retroceder","izquierda","derecha","stop"] as const;
export type SimulationCommand=typeof simulationCommands[number];
export function simulateCommand(input:unknown,armed:boolean,distance:number|null): {accepted:boolean;message:string;action:SimulationCommand|"stop"} {
  if(input==="stop")return {accepted:true,message:"Parada simulada aplicada.",action:"stop"};
  if(typeof input!=="string"||!simulationCommands.includes(input as SimulationCommand))return {accepted:false,message:"Orden desconocida.",action:"stop"};
  if(!armed)return {accepted:false,message:"Simulación desarmada.",action:"stop"};
  if(distance===null||!Number.isFinite(distance)||distance<=25)return {accepted:false,message:"Distancia insuficiente o sensor sin lectura. Parada simulada.",action:"stop"};
  return {accepted:true,message:"Orden evaluada en simulación; sin envío al robot.",action:input as SimulationCommand};
}
export function validTelemetry(input:unknown):input is Sample {
  if(!input||typeof input!=="object"||Array.isArray(input))return false;
  const o=input as Record<string,unknown>;
  const ranges={distance_cm:[2,400],temperature_c:[-40,85],humidity_pct:[0,100],rssi_dbm:[-120,0],soil_adc:[0,4095]};
  return Object.keys(o).length===6&&Object.entries(ranges).every(([key,[min,max]])=>o[key]===null||(typeof o[key]==="number"&&Number.isFinite(o[key])&&Number(o[key])>=min&&Number(o[key])<=max))&&(o.motion===null||typeof o.motion==="boolean");
}
export const labStatus={mode:"locked",physicalCommands:false,telemetryIngestion:false,firmwareUpdates:false,mqttConnected:false,mcpConnected:false} as const;
