export type LpxStage=0|1|2|3;
export type Ficha=0|1|2;
export type TutorIntent="explanation"|"example"|"practice"|"hint"|"reflection"|"reinforcement"|"other";
export type LpxAction="start"|"read"|"draft"|"practice"|"attempt"|"help"|"review";
export type Journey={course_slug:string;lesson_id:string;stage:LpxStage;draft_evidence:string;criteria:boolean[];started_at:string;read_at:string|null;practice_at:string|null;updated_at:string};
export type JourneyMap=Record<string,Journey>;
export type LpxMetric={started:number;read:number;practice:number;confirmed:number;practice_pending:number;confirmation_pending:number;recovered:number;attempts:number;incorrect:number;help:number;reviews:number};
export type LessonMetric=LpxMetric&{course_slug:string;course_title:string;lesson_id:string;lesson_title:string};
export type LpxAnalytics={totals:LpxMetric;lessons:LessonMetric[];help_categories:{intent:TutorIntent;count:number}[];active_students_7d:number;events_7d:number};
export const tutorLabels:Record<TutorIntent,string>={explanation:"Explicación",example:"Ejemplo",practice:"Práctica guiada",hint:"Pista",reflection:"Reflexión",reinforcement:"Refuerzo",other:"Otra consulta"};
export const resumeFicha=(j?:Pick<Journey,"read_at"|"practice_at">):Ficha=>!j?.read_at?0:!j.practice_at?1:2;
export function sameDraft(j:Pick<Journey,"draft_evidence"|"criteria">,evidence:string,criteria:boolean[]){return j.draft_evidence===evidence&&criteria.length===j.criteria.length&&criteria.every((c,i)=>c===j.criteria[i]);}
export function percentage(n:number,d:number){return d>0?Math.round(100*n/d):null;}
