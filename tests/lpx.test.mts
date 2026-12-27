import test from "node:test";
import assert from "node:assert/strict";
import {resumeFicha,sameDraft,percentage} from "../lib/lpx.ts";
import {tutorIntent,tutorSuggestions,tutorReply} from "../lib/tutor.ts";
import {allLessons,getCourse} from "../lib/curriculum.ts";
const now="2026-12-27T20:00:00Z";
test("Retoma la ficha según confirmaciones observadas",()=>{
 assert.equal(resumeFicha(),0);assert.equal(resumeFicha({read_at:null,practice_at:null}),0);
 assert.equal(resumeFicha({read_at:now,practice_at:null}),1);assert.equal(resumeFicha({read_at:now,practice_at:now}),2);
});
test("Detecta cambios de borrador y criterios",()=>{
 const draft={draft_evidence:"Mi práctica",criteria:[true,false]};
 assert.ok(sameDraft(draft,"Mi práctica",[true,false]));
 assert.ok(!sameDraft(draft,"Mi práctica",[true,true]));
 assert.ok(!sameDraft(draft,"Mi práctica",[true]));
 assert.ok(!sameDraft(draft,"Otra práctica",[true,false]));
});
test("Analítica no fabrica porcentajes sin denominador",()=>{assert.equal(percentage(0,0),null);assert.equal(percentage(2,5),40);assert.equal(percentage(0,3),0);});
test("Tutor clasifica tipos de ayuda y cambia orientación por ficha",()=>{
 assert.equal(tutorIntent("Dame una pista"),"hint");
 assert.equal(tutorIntent("Explícame el concepto"),"explanation");
 assert.notDeepEqual(tutorSuggestions(0,0),tutorSuggestions(1,0));
 const lesson=allLessons(getCourse("arduino")!)[0];
 assert.ok(tutorReply(lesson,"Ayúdame a practicar",0,1).includes(lesson.practice));
});
