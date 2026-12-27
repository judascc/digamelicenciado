import test from "node:test";
import assert from "node:assert/strict";
import {knownCourse,lessonState,loginTarget} from "../lib/navigation.ts";
const slugs=["arduino","matematicas"];
test("El destino de ingreso se limita a cursos existentes y rutas internas",()=>{
 assert.equal(loginTarget({course:"arduino",isAdmin:false,slugs}),"/campus/cursos/arduino");
 for(const c of ["https://evil.example","//evil.example","../admin",["arduino"]]){
  assert.equal(knownCourse(c,slugs),undefined);
  assert.equal(loginTarget({course:c,isAdmin:false,slugs}),"/campus");
 }
});
test("El login diferenciado dirige al propietario; la autorización queda en el servidor",()=>{
 assert.equal(loginTarget({isAdmin:true,slugs}),"/admin");
 assert.equal(loginTarget({isAdmin:true,course:"matematicas",slugs}),"/campus/cursos/matematicas");
 assert.equal(loginTarget({isAdmin:false,slugs}),"/campus");
 assert.equal(loginTarget({isAdmin:false,adminRequested:true,slugs}),"/admin");
});
test("El cronograma distingue confirmada, disponible y bloqueada",()=>{
 const ids=["a1","a2","a3"];
 assert.equal(lessonState("a1",ids,[]),"available");
 assert.equal(lessonState("a2",ids,[]),"locked");
 assert.equal(lessonState("a1",ids,["a1"]),"completed");
 assert.equal(lessonState("a2",ids,["a1"]),"available");
 assert.equal(lessonState("a3",ids,["a1"]),"locked");
 assert.equal(lessonState("desconocida",ids,ids),"locked");
 assert.equal(lessonState("a3",ids,ids),"completed");
});
