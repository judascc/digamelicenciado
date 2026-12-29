import test from "node:test";
import assert from "node:assert/strict";
import {canOccupy,rayDistance,sensing,simulator,startSimulation} from "../lib/robot-simulator.ts";
const ticks=(s:ReturnType<typeof startSimulation>,n:number)=>{for(let i=0;i<n;i++)s=simulator(s,{type:"tick"});return s};
test("Carrito virtual no se desplaza desarmado",()=>{
 const s=startSimulation();const n=ticks(simulator(s,{type:"move",command:"avanzar"}),20);assert.equal(n.x,s.x);assert.equal(n.motion,"stop");
});
test("Orden manual desplaza y termina; STOP desarma y cancela AUTO",()=>{
 let s=simulator(startSimulation(),{type:"arm",value:true});s=simulator(s,{type:"move",command:"avanzar"});s=ticks(s,20);assert.ok(s.x>75);assert.equal(s.motion,"stop");s=simulator(s,{type:"auto",value:true});s=simulator(s,{type:"move",command:"stop"});assert.equal(s.auto,false);assert.equal(s.armed,false);assert.equal(ticks(s,50).x,s.x);
});
test("Simulación automática no atraviesa obstáculos ni paredes",()=>{
 for(const scenario of ["laboratorio","huerta"] as const){let s=simulator(startSimulation(scenario),{type:"arm",value:true});s=simulator(s,{type:"auto",value:true});for(let i=0;i<3000;i++){s=simulator(s,{type:"tick"});assert.ok(canOccupy(s,scenario));}assert.ok(s.travel>0);assert.ok(s.history.length<=90);assert.ok(s.trail.length<=220)}
});
test("Sensor y cámara consultan la misma geometría; valores ausentes no son falsos",()=>{
 const s=startSimulation();assert.equal(sensing(s).distance_cm,Math.min(400,Math.round(rayDistance(s,s.heading,s.scenario).distance-16)));assert.equal(sensing(s).soil_adc,null);assert.equal(typeof sensing(startSimulation("huerta")).soil_adc,"number");
});
