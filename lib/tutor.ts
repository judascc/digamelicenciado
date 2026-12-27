import type {Lesson} from "./curriculum";
export function tutorReply(lesson:Lesson,question:string,attempts=0):string{
 const q=question.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(/pista|respuesta|pregunta|intento|error/.test(q))return (attempts>0?"Vamos a repasar sin apresurarnos. ":"Antes de elegir, relaciona la pregunta con el concepto. ")+lesson.bullets[0]+"\nIntenta explicar por qué una opción encaja y las demás no.";
 if(/practic|reto|ejercicio|hacer|criterio/.test(q))return "Trabaja el reto por pasos:\n"+lesson.practice+"\n"+lesson.criteria.map((c,i)=> (i+1)+". "+c).join("\n");
 if(/ejemplo|codigo|simul/.test(q))return lesson.example?lesson.example.label+"\n"+lesson.example.code+"\nPredice qué ocurrirá antes de ejecutar.":"Relaciona esta idea con tu entorno: "+lesson.practice;
 if(/explic|concepto|entiend|resum|comprend|que es/.test(q))return lesson.concept+"\nRecuerda:\n"+lesson.bullets.map(b=>"• "+b).join("\n");
 return "Puedo orientarte con el concepto, el ejemplo, la práctica o una pista de «"+lesson.title+"». Para preguntas abiertas fuera de esta lección se necesitará un servicio de IA generativa.";
}
