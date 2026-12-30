import {test} from "node:test";
import assert from "node:assert/strict";
import {isMainAction,mainDiagnostic} from "../lib/main-robot-control.ts";
test("exact allowlist never admits motor commands",()=>{for(const bad of ["FORWARD","MOTOR_ON","AVANZAR","LED_ON","",null,"LED_RED_ON\nMAIN_STATUS"])assert.equal(isMainAction(bad),false);assert.equal(isMainAction("LED_RED_ON"),true)});
test("diagnostic rejects motor, secrets and invalid distances",()=>{assert.equal(mainDiagnostic("red=1 green=0 distance_cm=null motors=DISABLED"),"red=1 green=0 distance_cm=null motors=DISABLED");for(const bad of ["red=1 green=1 distance_cm=null motors=DISABLED","red=0 green=1 distance_cm=401.00 motors=DISABLED","red=0 green=0 distance_cm=1.00 motors=DISABLED","red=0 green=0 distance_cm=null motors=ON","password=abc"])assert.equal(mainDiagnostic(bad),null)});
