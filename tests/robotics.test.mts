import test from "node:test";
import assert from "node:assert/strict";
import {demoSamples,simulateCommand,validTelemetry,labStatus} from "../lib/robotics.ts";
test("No existe canal físico habilitado",()=>{assert.equal(labStatus.physicalCommands,false);assert.equal(labStatus.telemetryIngestion,false);assert.equal(labStatus.firmwareUpdates,false)});
test("Simulación falla cerrada, incluso sin lectura o ante obstáculo",()=>{
 for(const d of [null,NaN,0,25])assert.equal(simulateCommand("avanzar",true,d).accepted,false);
 assert.equal(simulateCommand("avanzar",false,75).accepted,false);
 assert.equal(simulateCommand("comando arbitrario",true,75).accepted,false);
 assert.equal(simulateCommand("stop",false,null).accepted,true);
 assert.equal(simulateCommand("avanzar",true,75).accepted,true);
});
test("Contrato de telemetría distingue ausencia y medición",()=>{
 assert.ok(demoSamples.every(validTelemetry));
 assert.ok(validTelemetry({distance_cm:null,temperature_c:null,humidity_pct:null,rssi_dbm:null,soil_adc:null,motion:null}));
 for(const v of [NaN,Infinity,"30",-1,401])assert.equal(validTelemetry({...demoSamples[0],distance_cm:v}),false);
 assert.equal(validTelemetry({...demoSamples[0],extra:true}),false);
});
import {validateEnvelope} from "../lib/robotics.ts";
test("Envolvente real valida identidad, reloj, origen y no acepta órdenes",()=>{
 const now=Date.parse("2026-12-29T12:00:00Z");
 const x={version:1,robot_id:"explorer-001",component:"main",boot_id:"12345678-1234-1234-1234-123456789abc",seq:1,observed_at:"2026-12-29T12:00:00Z",firmware_version:"1.1.0",uptime_seconds:5,camera_ready:null,metrics:{distance_cm:14,temperature_c:null,humidity_pct:null,rssi_dbm:-55,soil_adc:null,motion:null}};
 assert.ok(validateEnvelope(x,now));
 assert.equal(validateEnvelope({...x,command:"AUTO"},now),false);
 assert.equal(validateEnvelope({...x,robot_id:"otro"},now),false);
 assert.equal(validateEnvelope(x,now+121000),false);
 assert.equal(validateEnvelope({...x,component:"camera",camera_ready:true},now),false);
 assert.ok(validateEnvelope({...x,component:"camera",camera_ready:true,metrics:{...x.metrics,distance_cm:null}},now));
});
