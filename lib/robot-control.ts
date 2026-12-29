export const cameraActions=["CAM_STATUS","LED_ON","LED_OFF","CAM_ON","CAM_OFF","PHOTO"] as const;
export type CameraAction=typeof cameraActions[number];
export const cameraActionLabels:Record<CameraAction,string>={CAM_STATUS:"Diagnosticar",LED_ON:"Encender LED (3 s)",LED_OFF:"Apagar LED",CAM_ON:"Capturar (2 min)",CAM_OFF:"Detener capturas",PHOTO:"Tomar una foto"};
export function isCameraAction(value:unknown):value is CameraAction{return typeof value==="string"&&(cameraActions as readonly string[]).includes(value)}
export function isSessionId(value:unknown):value is string{return typeof value==="string"&&/^[a-f0-9]{32}$/.test(value)}
export function isCommandId(value:unknown):value is string{return typeof value==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value)}
export function sessionActive(row:{last_seen:string;expires_at:string}|null,now=Date.now()){return !!row&&Date.parse(row.last_seen)<=now+1000&&now-Date.parse(row.last_seen)<15000&&Date.parse(row.expires_at)>now}
export const commandStates=["confirmed","rejected","unconfirmed"] as const;
export type CommandResult=typeof commandStates[number];
export function isCommandResult(x:unknown):x is CommandResult{return typeof x==="string"&&(commandStates as readonly string[]).includes(x)}
export function diagnosticLines(x:unknown):string[]{
 if(!Array.isArray(x))return [];
 const prefixes=["Camera:","WiFi:","RSSI:","Firmware:","Memory:","LED:","Capture ","JPEG ","Local capture enabled","MQTT status:"];
 return x.filter((s):s is string=>typeof s==="string"&&s.length<=250&&prefixes.some(p=>s.startsWith(p))&&!/[\r\n]/.test(s)&&!/(password|passwd|contrase[nñ]a|secret|token|api.?key|ssid|sk-[A-Za-z0-9_-]{8,})/i.test(s)).slice(0,12)
}
