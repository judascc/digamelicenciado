import test from "node:test";
import assert from "node:assert/strict";
import {getCourse,allLessons} from "../lib/curriculum.ts";
import {tutorReply} from "../lib/tutor.ts";
const lesson=allLessons(getCourse("arduino")!)[0];
test("El tutor explica el contenido vigente y orienta el reto",()=>{assert.ok(tutorReply(lesson,"Explícame el concepto").includes(lesson.concept));assert.ok(tutorReply(lesson,"Ayúdame a practicar").includes(lesson.practice));assert.ok(tutorReply(lesson,"Dame una pista",2).includes(lesson.bullets[0]));});
test("El tutor reconoce los límites de preguntas abiertas",()=>{assert.ok(tutorReply(lesson,"¿Cuál es la capital de Francia?").includes("IA generativa"));});
