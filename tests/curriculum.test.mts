import assert from "node:assert/strict";
import test from "node:test";
import {courses,allLessons,courseProgress,emptyEntry,nextLesson,getCourse} from "../lib/curriculum.ts";
test("Los IDs de cada lección son únicos y las respuestas válidas",()=>{const ids=new Set();for(const c of courses){for(const l of allLessons(c)){assert.ok(!ids.has(l.id));ids.add(l.id);assert.ok(l.correct>=0&&l.correct<l.options.length);assert.equal(l.options.length,3);assert.ok(l.criteria.length>=2);assert.ok(l.practice.length>25);}}assert.equal(ids.size,14)});
test("El progreso se basa en lecciones superadas y evita doble conteo",()=>{const c=getCourse("arduino")!;const p=emptyEntry();assert.equal(courseProgress(c,p),0);assert.equal(nextLesson(c,p)?.id,"a1");p.completed=["a1","a1","fake"];assert.equal(courseProgress(c,p),10);assert.equal(nextLesson(c,p)?.id,"a2");p.completed=allLessons(c).map(l=>l.id);assert.equal(courseProgress(c,p),100);assert.equal(nextLesson(c,p),undefined)});
test("La ruta de Arduino tiene cuatro módulos y diez lecciones",()=>{const c=getCourse("arduino")!;assert.equal(c.modules.length,4);assert.equal(allLessons(c).length,10);assert.equal(c.status,"pilot");});
