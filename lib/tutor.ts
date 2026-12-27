import type {Lesson} from "./curriculum";
import type {Ficha,TutorIntent} from "./lpx";
export function tutorIntent(question:string):TutorIntent{
 const q=question.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 if(/reforz|equivoc|error|intento|otra vez/.test(q))return "reinforcement";
 if(/pista|respuesta|pregunta|justificar/.test(q))return "hint";
 if(/reflex|mis palabras|razonamiento/.test(q))return "reflection";
 if(/practic|reto|ejercicio|hacer|criterio|paso a paso|guiame/.test(q))return "practice";
 if(/ejemplo|codigo|simul/.test(q))return "example";
 if(/explic|concepto|entiend|resum|comprend|que es/.test(q))return "explanation";
 return "other";
}
export function tutorReply(lesson:Lesson,question:string,attempts=0,ficha:Ficha=0):string{
 const intent=tutorIntent(question);
 if(intent==="hint"||intent==="reinforcement")return (attempts>0?"Vamos a repasar sin apresurarnos. ":"Antes de elegir, relaciona la pregunta con el concepto. ")+lesson.bullets[0]+"\n"+(ficha===2?"Compara las opciones y explica por qué una encaja con el concepto. No necesitas adivinar.":"Identifica un ejemplo cotidiano y explica la relación con esa idea.");
 if(intent==="practice")return "Trabaja el reto por pasos:\n"+lesson.practice+"\n"+lesson.criteria.map((c,i)=>(i+1)+". "+c).join("\n")+"\nMarca solo lo que realmente hayas comprobado.";
 if(intent==="reflection")return "Escribe tu razonamiento en tres partes: qué entendiste, qué hiciste o predijiste, y qué observaste. Revisa estos criterios:\n"+lesson.criteria.map(c=>"• "+c).join("\n");
 if(intent==="example")return lesson.example?lesson.example.label+"\n"+lesson.example.code+"\nPredice qué ocurrirá antes de ejecutar.":"Relaciona esta idea con tu entorno: "+lesson.practice+"\nExplica un ejemplo propio sin compartir datos personales.";
 if(intent==="explanation")return lesson.concept+"\nRecuerda:\n"+lesson.bullets.map(b=>"• "+b).join("\n")+(ficha===0?"\nAntes de continuar, intenta decirlo con tus propias palabras.":"");
 return "Puedo orientarte con el concepto, el ejemplo, la práctica o una pista de «"+lesson.title+"». Para preguntas abiertas fuera de esta lección se necesitará un servicio de IA generativa.";
}
export function tutorSuggestions(ficha:Ficha,attempts=0):string[]{
 if(ficha===0)return ["Explícame el concepto","Dame un ejemplo","Ayúdame a reflexionar"];
 if(ficha===1)return ["Guíame paso a paso","Revisemos mis criterios","Ayúdame a reflexionar"];
 return [attempts>0?"Quiero reforzar el concepto":"Dame una pista","Ayúdame a justificar","Explícame el concepto"];
}
