export const mainActions=["MAIN_STATUS","SENSOR_READ","LED_RED_ON","LED_GREEN_ON","LED_OFF","LED_AUTO"] as const;
export type MainAction=typeof mainActions[number];
export const mainLabels:Record<MainAction,string>={MAIN_STATUS:"Estado",SENSOR_READ:"Consultar distancia",LED_RED_ON:"LED rojo (3 s)",LED_GREEN_ON:"LED verde (3 s)",LED_OFF:"Apagar LED (3 s)",LED_AUTO:"Modo automático"};
export function isMainAction(x:unknown):x is MainAction{return typeof x==="string"&&(mainActions as readonly string[]).includes(x)}
export function mainDiagnostic(x:unknown):string|null{
 if(typeof x!=="string"||x.length>96)return null;
 const m=/^red=([01]) green=([01]) distance_cm=(null|[0-9]{1,3}\.[0-9]{2}) motors=DISABLED$/.exec(x);
 if(!m||m[1]==="1"&&m[2]==="1")return null;
 if(m[3]!=="null"&&(Number(m[3])<2||Number(m[3])>400))return null;
 return x;
}
