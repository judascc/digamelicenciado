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
