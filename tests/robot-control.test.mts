import {test} from "node:test";
import assert from "node:assert/strict";
import {cameraActions,isCameraAction,isSessionId,isCommandId,isCommandResult,sessionActive,diagnosticLines} from "../lib/robot-control.ts";
test("Solo seis acciones de cámara; ningún movimiento ni órdenes libres",()=>{
 assert.equal(cameraActions.length,6);for(const x of cameraActions)assert.equal(isCameraAction(x),true);
 for(const x of ["STOP","ADELANTE","AUTO","LED_ON\nCAM_ON","led_on",null,{}])assert.equal(isCameraAction(x),false)
});
test("Sesión local vigente rechaza latido antiguo, futuro o expiración",()=>{
 const now=1700000000000;const iso=(x:number)=>new Date(x).toISOString();
 assert.equal(sessionActive({last_seen:iso(now-1000),expires_at:iso(now+10000)},now),true);
 for(const row of [null,{last_seen:iso(now-16000),expires_at:iso(now+10000)},{last_seen:iso(now+5000),expires_at:iso(now+10000)},{last_seen:iso(now),expires_at:iso(now-1)}])assert.equal(sessionActive(row,now),false);
});
test("Resultados y diagnósticos acotados",()=>{
 assert.equal(isSessionId("a".repeat(32)),true);assert.equal(isSessionId("../etc"),false);
 assert.equal(isCommandId("12345678-1234-1234-1234-123456789abc"),true);
 assert.equal(isCommandResult("claimed"),false);
 assert.deepEqual(diagnosticLines(["LED: ON","WiFi: password=abc","JPEG sent","raw","Firmware: x\nsecret"]),["LED: ON","JPEG sent"]);
});
