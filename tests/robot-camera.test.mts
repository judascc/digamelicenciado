import {test} from "node:test";
import {strict as assert} from "node:assert";
import {validFrame,maxFrameBytes} from "../lib/robot-camera.ts";
const now=Date.now(),stamp=String(Math.floor(now/1000)),jpeg=Uint8Array.from([255,216,2,3,255,217]);
test("Cámara: acepta JPEG reciente y acotado",()=>assert.equal(validFrame(jpeg,stamp,now),true));
test("Cámara: rechaza datos que no son JPEG, caducados o sobredimensionados",()=>{
 assert.equal(validFrame(Uint8Array.from([1,2,3,4]),stamp,now),false);
 assert.equal(validFrame(jpeg,"1000000000",now),false);
 assert.equal(validFrame(new Uint8Array(maxFrameBytes+1),stamp,now),false);
 assert.equal(validFrame(jpeg,null,now),false);
});
