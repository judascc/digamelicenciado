"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import ContextTutor from "./ContextTutor";
import Link from "next/link";
import {ArrowLeft,ArrowRight,BookOpen,Check,CheckCircle2,Clock,Code2,Lightbulb,LockKeyhole,NotebookPen,Target,Trophy,Save,Cloud,AlertCircle} from "lucide-react";
import {allLessons,courseProgress,emptyEntry,type Course,type Lesson,type Progress} from "@/lib/curriculum";
import {resumeFicha,sameDraft,type Ficha,type Journey,type JourneyMap,type LpxAction,type TutorIntent} from "@/lib/lpx";
type ActionFields={evidence?:string;criteria?:boolean[];answer?:number;intent?:TutorIntent};
type ActionResult={ok:true;journey:Journey;correct:boolean|null;progress?:Progress}|{ok:false;error:string};
type SaveStatus="idle"|"saving"|"saved"|"error";
export default function LearningEngine({course,initialProgress,initialJourney,initialLesson}:{course:Course;initialProgress:Progress;initialJourney:JourneyMap;initialLesson?:string}){
 const [progress,setProgress]=useState(initialProgress),[journey,setJourney]=useState(initialJourney),[selected,setSelected]=useState<string|null>(initialLesson??null);
 const entry=progress[course.slug]??emptyEntry(),lessons=allLessons(course),nextIndex=lessons.findIndex(l=>!entry.completed.includes(l.id)),first=nextIndex===-1?lessons.length-1:nextIndex;
 const index=selected===null?first:Math.max(0,Math.min(lessons.findIndex(l=>l.id===selected),first)),lesson=lessons[index],value=courseProgress(course,entry);
 const onJourney=useCallback((j:Journey)=>setJourney(previous=>({...previous,[j.course_slug+":"+j.lesson_id]:j})),[]);
 const saveProgress=useCallback((p:Progress,lessonId:string)=>{setSelected(previous=>previous??lessonId);setProgress(p)},[]);
 function go(i:number){if(i>=0&&i<lessons.length&&(i<=first||entry.completed.includes(lessons[i].id))){setSelected(lessons[i].id);window.scrollTo({top:0,behavior:"smooth"});}}
 return <div className="learning-layout"><aside className="learning-outline"><details className="outline-mobile" open><summary>Contenido de la ruta · {entry.completed.length}/{lessons.length}</summary><Link href={"/campus/cursos/"+course.slug} className="back-link"><ArrowLeft size={16}/> Cronograma</Link><h2>{course.title}</h2><div className="progress-track"><div style={{width:value+"%"}}/></div><p>{value}% · {entry.completed.length}/{lessons.length} lecciones</p>{course.modules.map(m=><div className="outline-module" key={m.title}><h3>{m.title}</h3>{m.lessons.map(l=>{const i=lessons.indexOf(l),done=entry.completed.includes(l.id),locked=i>first&&!done,j=journey[course.slug+":"+l.id];return <button className={"outline-item "+(l.id===lesson.id?"selected":"")} disabled={locked} onClick={()=>go(i)} key={l.id}>{done?<CheckCircle2 className="accent" size={17}/>:locked?<LockKeyhole size={15}/>:<span className="outline-dot"/>}<span>{l.title}{j&&!done&&<small className="outline-stage">Ficha {resumeFicha(j)+1}/3</small>}</span></button>})}</div>)}</details></aside>
 <div className="learning-main"><div className="learning-top"><Link href={"/campus/cursos/"+course.slug} className="back-link"><ArrowLeft size={16}/> Cronograma</Link><span className="pill light-pill"><Clock size={15}/> {lesson.minutes} min estimados</span><span className="pill light-pill"><Cloud size={15}/> Cuenta personal</span></div>
 <div className="lesson-head"><span className="eyebrow accent">{course.area} · LECCIÓN {index+1} DE {lessons.length}</span><h1>{lesson.title}</h1><div className="progress-track"><div style={{width:value+"%"}}/></div><p>{value}% de la ruta confirmada. Avanza a tu ritmo, ficha por ficha.</p></div>
 <LessonBody key={lesson.id} courseSlug={course.slug} lesson={lesson} initialJourney={journey[course.slug+":"+lesson.id]} completed={entry.completed.includes(lesson.id)} attempts={entry.attempts[lesson.id]??0} onJourney={onJourney} onProgress={saveProgress} onNext={()=>go(index+1)} isLast={index===lessons.length-1}/>
 <div className="lesson-nav"><button className="btn secondary" disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft size={17}/> Lección anterior</button><Link className="btn secondary" href={"/campus/cursos/"+course.slug}>Volver al cronograma</Link></div></div></div>
}

function LessonBody({courseSlug,lesson,initialJourney,completed,attempts,onJourney,onProgress,onNext,isLast}:{courseSlug:string;lesson:Lesson;initialJourney?:Journey;completed:boolean;attempts:number;onJourney:(j:Journey)=>void;onProgress:(p:Progress,lessonId:string)=>void;onNext:()=>void;isLast:boolean}){
 const [journey,setJourney]=useState<Journey|undefined>(initialJourney),[step,setStep]=useState<Ficha>(resumeFicha(initialJourney)),[read,setRead]=useState(!!initialJourney?.read_at),[evidence,setEvidence]=useState(initialJourney?.draft_evidence??""),[checks,setChecks]=useState<boolean[]>(initialJourney?.criteria??lesson.criteria.map(()=>false)),[answer,setAnswer]=useState<number|null>(null);
 const [busy,setBusy]=useState(false),[draftStatus,setDraftStatus]=useState<SaveStatus>("idle"),[feedback,setFeedback]=useState<{correct?:boolean;error?:string}|null>(null),[loadError,setLoadError]=useState("");
 const queue=useRef<Promise<void>>(Promise.resolve()),attemptId=useRef<{fingerprint:string;id:string}|null>(null);
 const request=useCallback((action:LpxAction,ficha:Ficha,fields:ActionFields={},id=crypto.randomUUID()):Promise<ActionResult>=>{
  const run=async():Promise<ActionResult>=>{
   try{const response=await fetch("/api/lpx",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({course:courseSlug,lesson:lesson.id,action,ficha,requestId:id,...fields})});
    const result=await response.json();if(!response.ok||!result.journey)return {ok:false,error:result.error??"No se guardó el proceso."};
    const j=result.journey as Journey;setJourney(j);onJourney(j);if(result.progress)onProgress(result.progress as Progress,lesson.id);
    return {ok:true,journey:j,correct:result.correct??null,progress:result.progress};
   }catch{return {ok:false,error:"No pudimos conectar. Reintenta."};}
  };
  const task=queue.current.then(run,run);queue.current=task.then(()=>undefined,()=>undefined);return task;
 },[courseSlug,lesson.id,onJourney,onProgress]);
 const initialize=useCallback(async()=>{
  const r=await request("start",0);if(!r.ok){setLoadError(r.error);return;}
  setLoadError("");setStep(resumeFicha(r.journey));setRead(!!r.journey.read_at);setEvidence(r.journey.draft_evidence);setChecks(r.journey.criteria);
 },[request]);
 const hasInitial=useRef(!!initialJourney);
 useEffect(()=>{if(!hasInitial.current)void initialize();},[initialize]);
 const ready=evidence.trim().length>=30&&checks.length===lesson.criteria.length&&checks.every(Boolean);
 const dirty=!!journey&&!sameDraft(journey,evidence,checks);
 const saveDraft=useCallback(async()=>{
  setDraftStatus("saving");
  const r=await request("draft",1,{evidence,criteria:checks});
  setDraftStatus(r.ok?"saved":"error");return r.ok;
 },[request,evidence,checks]);
 useEffect(()=>{if(step!==1||!journey?.read_at||!dirty||busy)return;const timer=setTimeout(()=>void saveDraft(),850);return ()=>clearTimeout(timer);},[step,journey?.read_at,dirty,busy,saveDraft]);
 async function advance(){
  if(busy||!journey)return;
  setBusy(true);setFeedback(null);
  const r=step===0?await request("read",0):await request("practice",1,{evidence,criteria:checks});
  if(r.ok){if(step===1)setEvidence(r.journey.draft_evidence);setStep(step===0?1:2);setDraftStatus("saved");}
  else setFeedback({error:r.error});
  setBusy(false);
 }
 async function submit(){
  if(answer===null||!ready||!journey?.practice_at||busy)return;
  setBusy(true);setFeedback(null);
  const fingerprint=JSON.stringify([answer,evidence,checks]);
  if(attemptId.current?.fingerprint!==fingerprint)attemptId.current={fingerprint,id:crypto.randomUUID()};
  const r=await request("attempt",2,{answer,evidence,criteria:checks},attemptId.current.id);
  if(r.ok){setFeedback({correct:r.correct===true});attemptId.current=null;setDraftStatus("saved");}
  else setFeedback({error:r.error});
  setBusy(false);
 }
 async function changeFicha(i:Ficha){
  if(!journey||busy||i>resumeFicha(journey))return;
  if(step===1&&dirty){setBusy(true);const saved=await saveDraft();setBusy(false);if(!saved)return;}
  if(i<step)void request("review",i);
  setStep(i);setFeedback(null);
 }
 if(!journey)return <div className="panel lpx-loading"><Cloud size={27}/><h2>{loadError?"No pudimos recuperar tu ficha":"Preparando tu lección"}</h2><p>{loadError||"Consultando tu progreso guardado."}</p>{loadError&&<button className="btn primary" onClick={()=>void initialize()}>Reintentar</button>}</div>;
 const available=resumeFicha(journey);
 return <div className="lesson-scroll">
 <div className="lpx-save-line"><span><Cloud size={16}/> {draftStatus==="saving"?"Guardando borrador…":draftStatus==="error"?"Borrador pendiente de guardar":dirty&&step===1?"Cambios pendientes":journey.read_at?"Proceso guardado":"Lección iniciada"}</span><small>Ficha {step+1} de 3</small></div>
 <div className="ficha-progress" aria-label="Fichas de la lección">{["Comprende","Experimenta","Confirma"].map((label,i)=><button key={label} type="button" className={i===step?"active":i<available||(i===2&&completed&&!!journey.practice_at)?"done":""} disabled={busy||i>available} onClick={()=>void changeFicha(i as Ficha)}><span>{i<available||(i===2&&completed&&!!journey.practice_at)?<Check size={15}/>:i>available?<LockKeyhole size={13}/>:i+1}</span>{label}</button>)}</div>
 <article className={"lesson-block ficha "+(step===1?"practice":step===2?"quiz":"")}>
 <div className="block-label">{step===0?<BookOpen size={18}/>:step===1?<NotebookPen size={18}/>:<Target size={18}/>} Ficha {step+1} de 3</div>
 {step===0&&<><h2>Comprende la idea</h2><p className="concept">{lesson.concept}</p><ul className="lesson-points">{lesson.bullets.map(b=><li key={b}><Check size={17}/>{b}</li>)}</ul>{lesson.example&&<div className="code-box"><span><Code2 size={16}/> {lesson.example.label}</span><pre><code>{lesson.example.code}</code></pre></div>}<label className="read-confirm"><input type="checkbox" checked={read} onChange={e=>setRead(e.target.checked)}/> He leído la explicación y puedo intentar aplicarla.</label><button className="btn primary block" disabled={!read||busy} onClick={()=>void advance()}>{busy?"Guardando…":"Confirmar y continuar a la práctica"} <ArrowRight size={17}/></button></>}
 {step===1&&<><h2>Experimenta y aplica</h2><p>{lesson.practice}</p><div className="criteria"><h3>Comprueba tu práctica</h3>{lesson.criteria.map((c,i)=><label key={c}><input type="checkbox" checked={!!checks[i]} disabled={busy} onChange={e=>setChecks(prev=>prev.map((b,j)=>i===j?e.target.checked:b))}/>{c}</label>)}</div><label className="field">Explícalo con tus palabras<textarea value={evidence} onChange={e=>setEvidence(e.target.value)} placeholder="Describe tu razonamiento y lo que observaste…" rows={4} maxLength={2000} disabled={busy}/><small>{evidence.trim().length}/2000 · mínimo 30 caracteres para confirmar. No incluyas datos personales.</small></label><div className="lpx-practice-actions"><button className="btn secondary" disabled={busy||draftStatus==="saving"||!dirty} onClick={()=>void saveDraft()}><Save size={16}/> Guardar borrador</button><button className="btn primary" disabled={!ready||busy} onClick={()=>void advance()}>{busy?"Guardando…":"Confirmar práctica"} <ArrowRight size={17}/></button></div>{draftStatus==="error"&&<p className="muted small" role="status">No se guardó el borrador. Usa Guardar borrador antes de salir.</p>}</>}
 {step===2&&<><h2>Confirma lo que comprendiste</h2><p className="question">{lesson.question}</p><div className="options">{lesson.options.map((o,i)=><label key={o} className={answer===i?"chosen":""}><input type="radio" name={"q-"+lesson.id} value={i} checked={answer===i} disabled={busy} onChange={()=>{setAnswer(i);setFeedback(null)}}/><span>{o}</span></label>)}</div><button className="btn primary block" disabled={busy||answer===null||!ready||!journey.practice_at} onClick={()=>void submit()}>{busy?"Guardando…":"Confirmar comprensión"} <ArrowRight size={17}/></button><small className="muted">Intentos registrados: {attempts}. Cada intento es una oportunidad de aprendizaje.</small></>}
 {feedback&&<div className={"feedback "+(feedback.correct?"success":"")} role="status">{feedback.error?<AlertCircle size={23}/>:feedback.correct?<CheckCircle2 size={23}/>:<Lightbulb size={23}/>}<div><strong>{feedback.error??(feedback.correct?"¡Comprensión confirmada!":"Vamos a reforzar el concepto.")}</strong>{!feedback.error&&<p>{feedback.correct?lesson.explanation:lesson.bullets[0]}</p>}{!feedback.correct&&!feedback.error&&<button className="btn secondary sm" onClick={()=>{void changeFicha(0)}}>Repasar explicación</button>}</div></div>}
 {step>0&&<button className="btn secondary sm ficha-back" disabled={busy} onClick={()=>void changeFicha((step-1) as Ficha)}><ArrowLeft size={16}/> Ficha anterior</button>}
 </article>
 <ContextTutor lesson={lesson} attempts={attempts} ficha={step} onHelp={async intent=>(await request("help",step,{intent})).ok}/>
 {(completed||feedback?.correct)&&<div className="completion"><CheckCircle2 size={24}/><div><h3>{isLast?"Ruta completada":"Listo para avanzar"}</h3><p>Tu confirmación está guardada. Puedes repasar o continuar.</p></div>{isLast?<Link className="btn primary" href="/campus/perfil"><Trophy size={18}/> Mi progreso</Link>:<button className="btn primary" onClick={onNext}>Siguiente lección <ArrowRight size={17}/></button>}</div>}
 </div>
}
