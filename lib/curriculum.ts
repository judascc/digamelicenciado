export type Lesson = {
  id: string; title: string; minutes: number; concept: string; bullets: string[];
  example?: { label: string; code: string }; practice: string; criteria: string[];
  question: string; options: string[]; correct: number; explanation: string;
};
export type Course = {
  slug: string; title: string; area: string; level: string; description: string;
  outcome: string; color: string; icon: string; status: "pilot" | "preview";
  modules: { title: string; lessons: Lesson[] }[];
  resources: string[];
};
const arduino: Course = {
  slug: "arduino", title: "Arduino desde cero", area: "Electrónica y robótica", level: "Principiante",
  description: "Aprende el lenguaje de los circuitos y la programación para crear tu primer sistema interactivo.",
  outcome: "Construir y explicar un indicador luminoso que responda a una entrada.", color: "mint", icon: "chip", status: "pilot",
  resources: ["https://digamelicenciado2021.wordpress.com/category/electronica/","https://digamelicenciado2021.wordpress.com/category/electricidad/"],
  modules: [
    {title:"01 · Comprende el hardware", lessons:[
      {id:"a1",title:"De la idea al circuito",minutes:8,concept:"Arduino es una plataforma de prototipado: un microcontrolador ejecuta instrucciones y se comunica con componentes externos mediante pines. El programa decide el comportamiento; el circuito permite que el comportamiento exista físicamente.",bullets:["Entrada: una señal de un botón o sensor.","Proceso: el microcontrolador lee la señal y aplica una regla.","Salida: un LED, un sonido o un movimiento permite observar el resultado."],practice:"Describe un sistema cotidiano (por ejemplo, una lámpara automática) usando entrada, proceso y salida. No necesitas una placa todavía.",criteria:["Identifiqué una entrada concreta.","Formulé una regla de decisión.","Identifiqué una salida observable."],question:"¿Qué parte toma la decisión de encender un LED al leer un botón?",options:["El propio LED","El programa que ejecuta el microcontrolador","El cable USB"],correct:1,explanation:"El LED solo recibe energía. El programa interpreta la entrada y controla la salida."},
      {id:"a2",title:"Voltaje, corriente y resistencia",minutes:10,concept:"El voltaje es una diferencia de potencial, la corriente es flujo de carga y la resistencia limita ese flujo. En un LED, una resistencia en serie evita una corriente excesiva.",bullets:["Usa únicamente circuitos de baja tensión alimentados por USB en este curso.","Desconecta la alimentación antes de cambiar cables.","La masa GND es la referencia común del circuito."],example:{label:"Cálculo orientativo para un LED rojo",code:"V = 5 V\nV_LED ≈ 2 V\nR = 330 Ω\nI = (5 - 2) / 330 ≈ 9 mA"},practice:"Explica por qué un LED no debe conectarse directamente entre 5 V y GND. Propón una conexión con resistencia de 330 Ω.",criteria:["Incluí una resistencia en serie.","Expliqué cómo limita la corriente.","Consideré polaridad y GND."],question:"¿Para qué sirve principalmente la resistencia en serie con un LED?",options:["Aumentar el voltaje de la placa","Cambiar el color por software","Limitar la corriente"],correct:2,explanation:"Con una resistencia adecuada se limita la corriente y se reduce el riesgo de dañar el LED."},
      {id:"a3",title:"Conoce la placa y el IDE",minutes:10,concept:"El IDE permite escribir, verificar y cargar un programa en una placa compatible. El modelo de placa y puerto deben coincidir con el dispositivo conectado.",bullets:["Instala Arduino IDE desde su sitio oficial o usa un simulador educativo.","Selecciona el modelo real de placa y el puerto correcto.","Distingue pines digitales, analógicos, alimentación y GND."],practice:"Identifica en tu placa o en un simulador tres pines digitales, 5 V y GND. Escribe el modelo de placa que usarías y cómo probarías la conexión.",criteria:["Identifiqué el modelo de placa.","Distinguí alimentación y señal.","Expliqué cómo verificaría el puerto."],question:"Si el IDE no puede cargar un programa, ¿qué conviene revisar primero?",options:["El modelo de placa, el puerto y el cable","Cambiar todos los LED","Borrar el sistema operativo"],correct:0,explanation:"Verificar placa, puerto y cable es el primer diagnóstico; muchos cables solo cargan y no transportan datos."}
    ]},
    {title:"02 · Programa comportamientos",lessons:[
      {id:"a4",title:"Tu primer sketch: setup y loop",minutes:12,concept:"setup() se ejecuta una vez al iniciar. loop() se repite mientras la placa recibe energía. Separamos configuración y comportamiento para que un circuito actúe continuamente.",bullets:["pinMode define si un pin es entrada o salida.","digitalWrite envía un nivel lógico HIGH o LOW.","LED_BUILTIN usa el indicador integrado de la placa cuando está disponible."],example:{label:"Sketch de parpadeo",code:"void setup() {\n  pinMode(LED_BUILTIN, OUTPUT);\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, HIGH);\n  delay(1000);\n  digitalWrite(LED_BUILTIN, LOW);\n  delay(1000);\n}"},practice:"Ejecuta o simula Blink. Cambia la espera a 250 ms. Predice primero qué ocurrirá y compara con el resultado.",criteria:["Predije el efecto del cambio.","Identifiqué setup y loop.","Comparé mi hipótesis con el resultado."],question:"Si ambas esperas bajan de 1000 ms a 250 ms, ¿qué sucede?",options:["El LED parpadea más lentamente","El LED parpadea más rápido","El programa se ejecuta una sola vez"],correct:1,explanation:"Cada ciclo dura menos tiempo; al reducir las esperas aumenta la frecuencia del parpadeo."},
      {id:"a5",title:"Variables y decisiones",minutes:12,concept:"Una variable almacena un dato. Una condición decide qué instrucciones ejecutar según ese dato. Así dejamos de programar secuencias fijas y pasamos a sistemas que reaccionan.",bullets:["Un int almacena números enteros.","if ejecuta un bloque si su condición es verdadera.","== compara; = asigna."],example:{label:"Comportamiento según una lectura",code:"int lectura = 1;\nif (lectura == 1) {\n  digitalWrite(LED_BUILTIN, HIGH);\n} else {\n  digitalWrite(LED_BUILTIN, LOW);\n}"},practice:"Predice la salida si lectura vale 0 y si vale 1. Describe un error que ocurriría si usas asignación en lugar de comparación.",criteria:["Expliqué ambos resultados.","Distinguí asignar y comparar.","Relacioné la condición con una salida."],question:"¿Qué operador compara dos valores en C++?",options:["=","+","=="],correct:2,explanation:"== comprueba igualdad; = cambia el valor de una variable."},
      {id:"a6",title:"Leer un botón con INPUT_PULLUP",minutes:15,concept:"Un pin de entrada no debe quedar flotante. INPUT_PULLUP activa una resistencia interna para que el pin normalmente lea HIGH; un botón entre el pin y GND hace que lea LOW al pulsarlo.",bullets:["Con la alimentación desconectada, conecta el botón entre el pin 2 y GND.","Configura pin 2 como INPUT_PULLUP.","En este montaje LOW significa botón pulsado."],example:{label:"Botón e indicador",code:"void setup() {\n  pinMode(2, INPUT_PULLUP);\n  pinMode(LED_BUILTIN, OUTPUT);\n}\nvoid loop() {\n  bool pulsado = digitalRead(2) == LOW;\n  digitalWrite(LED_BUILTIN, pulsado ? HIGH : LOW);\n}"},practice:"Simula el botón y crea una tabla de dos casos: pulsado y sin pulsar. Explica qué lectura y salida esperas en cada uno.",criteria:["Reconocí la lógica activa en LOW.","Describí los dos casos.","Expliqué el propósito de la resistencia interna."],question:"Con INPUT_PULLUP y un botón a GND, ¿qué lectura representa una pulsación?",options:["HIGH","LOW","Un valor analógico de 1023"],correct:1,explanation:"El botón conecta el pin a la referencia GND y la lectura se vuelve LOW."}
    ]},
    {title:"03 · Transforma lecturas en acciones",lessons:[
      {id:"a7",title:"Sensores, umbrales y calibración",minutes:12,concept:"Un sensor convierte una magnitud física en una señal. Las entradas analógicas se digitalizan; su escala depende de la resolución y referencia de la placa. En un Arduino Uno clásico, analogRead suele devolver entre 0 y 1023.",bullets:["Una lectura cruda no equivale automáticamente a una unidad física.","Mide varios valores de referencia antes de elegir un umbral.","Usa un pequeño margen para evitar oscilaciones cerca del límite."],example:{label:"Regla sobre una entrada analógica",code:"int nivel = analogRead(A0);\nif (nivel > 600) {\n  digitalWrite(LED_BUILTIN, HIGH);\n} else {\n  digitalWrite(LED_BUILTIN, LOW);\n}"},practice:"Imagina lecturas de 200 en oscuridad y 800 con luz. Justifica un umbral inicial y una forma de probarlo.",criteria:["Propuse un umbral razonado.","Describí observaciones de prueba.","Expliqué por qué calibrar."],question:"¿Cuál es una buena razón para calibrar antes de elegir el umbral?",options:["Adaptarlo a las lecturas reales del sensor","Hacer más pesado el código","Evitar toda medición"],correct:0,explanation:"La calibración permite elegir el umbral a partir del entorno y el sensor real."},
      {id:"a8",title:"Depura con el monitor serie",minutes:12,concept:"Depurar es observar, formular una hipótesis y probarla de manera controlada. El monitor serie permite ver valores internos sin adivinar qué ocurre.",bullets:["Usa Serial.begin con una velocidad acordada por placa y monitor.","Imprime valores de entrada y estados de decisión.","Modifica una variable por prueba y documenta el resultado."],example:{label:"Ver la lectura",code:"void setup() { Serial.begin(9600); }\nvoid loop() {\n  Serial.println(analogRead(A0));\n  delay(200);\n}"},practice:"Si el LED nunca enciende, explica tres comprobaciones ordenadas para determinar si el problema es sensor, umbral o salida.",criteria:["Separé entrada, proceso y salida.","Propuse una prueba observable por parte.","Evité cambiar todo simultáneamente."],question:"¿Qué permite comprobar Serial.println?",options:["La corriente exacta sin sensor","La lectura o estado del programa","Que cualquier circuito está correctamente conectado"],correct:1,explanation:"Muestra información del programa. No sustituye un multímetro ni una revisión física."}
    ]},
    {title:"04 · Proyecto integrador",lessons:[
      {id:"a9",title:"Diseña un indicador inteligente",minutes:18,concept:"Un proyecto empieza por un problema y sus criterios de aceptación. Un buen indicador distingue estados, tiene un circuito seguro y puede explicarse de principio a fin.",bullets:["Especifica una entrada (botón o lectura).","Define claramente cuándo encender y apagar la salida.","Prueba cada componente primero y después integra."],practice:"Diseña en papel o simulador un indicador: describe propósito, lista de materiales, conexiones y pseudocódigo. Usa baja tensión y resistencia si conectas LED externo.",criteria:["Definí propósito y requisitos.","Escribí conexiones y pseudocódigo.","Planeé pruebas de ambos estados."],question:"¿Qué debe definirse antes de programar un proyecto?",options:["El color del IDE","El tamaño del certificado","El problema y condiciones verificables del resultado"],correct:2,explanation:"Los criterios de aceptación orientan el diseño y permiten evaluar si funciona."},
      {id:"a10",title:"Demuestra y explica tu solución",minutes:20,concept:"Aprender implica poder transferir una idea a una situación nueva. Una demostración incluye evidencia: código, diagrama, tabla de pruebas y explicación de decisiones. El piloto recoge tu reflexión, no otorga certificación automática.",bullets:["Muestra si los resultados coinciden con los criterios.","Explica un error encontrado y cómo lo resolviste.","Propón una mejora (por ejemplo, eliminar delay o agregar un sensor)."],practice:"Redacta una breve memoria del proyecto: qué construiste, cómo lo probaste, qué evidencia obtuviste y qué mejorarías. Si solo usaste simulación, indicarlo claramente.",criteria:["Presenté resultados de al menos dos pruebas.","Expliqué una decisión o dificultad.","Distinguí evidencia real de simulación."],question:"¿Qué evidencia demuestra mejor comprensión?",options:["Explicar el circuito, las pruebas y por qué funciona","Copiar un programa sin ejecutarlo","Ver un video hasta el final"],correct:0,explanation:"Una explicación con pruebas y decisiones muestra comprensión, más allá de consumir contenido."}
    ]}
  ]
};
const python: Course = {slug:"python",title:"Python: piensa como programador",area:"Programación",level:"Principiante",description:"Practica lógica, datos y decisiones antes de avanzar a automatización.",outcome:"Resolver un problema sencillo mediante entradas, operaciones y condiciones.",color:"blue",icon:"code",status:"preview",resources:["https://digamelicenciado2021.wordpress.com/category/programacion/"],modules:[{title:"01 · Primeros pasos",lessons:[
  {id:"p1",title:"Algoritmos antes del código",minutes:8,concept:"Un algoritmo es una secuencia finita de pasos para resolver un problema. Un programa expresa esa secuencia en un lenguaje que puede ejecutar un computador.",bullets:["Identifica entradas, proceso y salida.","Divide el problema en pasos concretos.","Prueba distintos casos, incluso datos inesperados."],example:{label:"Calcular el total",code:"precio = 3000\ncantidad = 4\ntotal = precio * cantidad\nprint(total)"},practice:"Escribe un algoritmo para calcular el costo de tres productos del mismo precio. Predice la salida y explica la operación.",criteria:["Definí entradas.","Expliqué la operación.","Comprobé una salida."],question:"¿Cuál de estas opciones es un algoritmo?",options:["Una lista de pasos precisos que calcula un total","Una imagen sin instrucciones","El nombre de un archivo"],correct:0,explanation:"El algoritmo especifica pasos para obtener un resultado."},
  {id:"p2",title:"Decisiones con if y else",minutes:10,concept:"Las condiciones permiten elegir un comportamiento según datos. Python utiliza indentación para agrupar las instrucciones que pertenecen a cada caso.",bullets:["if evalúa una condición.","else cubre el caso alternativo.","Prueba los valores justo en el límite."],example:{label:"Acceso por puntuación",code:"puntos = 75\nif puntos >= 70:\n    print('Continúa')\nelse:\n    print('Repasa')"},practice:"Predice qué ocurre con 69, 70 y 71 puntos. Explica por qué el valor límite importa.",criteria:["Probé tres valores.","Expliqué >=.","Identifiqué ambas ramas."],question:"¿Qué imprime el ejemplo cuando puntos es 70?",options:["Repasa","Continúa","Nada"],correct:1,explanation:"70 cumple la condición >= 70."}
]}]};
const web: Course={slug:"web",title:"Tu primera web",area:"Desarrollo web",level:"Principiante",description:"Descubre cómo HTML, CSS y JavaScript colaboran en una interfaz.",outcome:"Diseñar una página semántica sencilla.",color:"violet",icon:"globe",status:"preview",resources:["https://digamelicenciado2021.wordpress.com/category/plataformas-web/"],modules:[{title:"01 · Fundamentos web",lessons:[
{id:"w1",title:"Estructura, estilo y comportamiento",minutes:9,concept:"HTML define la estructura y el significado del contenido; CSS controla su presentación; JavaScript gestiona lógica e interacción. Separarlos permite mantener y mejorar una página.",bullets:["El encabezado h1 describe el tema principal.","Un enlace lleva a otra página; un botón ejecuta una acción.","Diseña primero para que el contenido sea entendible sin estilo."],example:{label:"HTML semántico",code:"<main>\n  <h1>Mi proyecto</h1>\n  <p>Construí una página accesible.</p>\n  <a href='/'>Inicio</a>\n</main>"},practice:"Esboza una página para mostrar tu proyecto: encabezado, descripción y enlace. Explica qué parte corresponde a cada tecnología.",criteria:["Usé estructura semántica.","Distinguí las tres tecnologías.","Justifiqué la navegación."],question:"¿Qué tecnología define principalmente el significado del contenido?",options:["CSS","HTML","JavaScript"],correct:1,explanation:"HTML aporta estructura y semántica; CSS presenta y JavaScript interactúa."},
{id:"w2",title:"Diseño que se adapta",minutes:10,concept:"Una interfaz responsive se acomoda al espacio disponible y respeta las necesidades de las personas. El contenido debe ser legible en pantallas pequeñas sin desplazamiento horizontal.",bullets:["Usa anchos flexibles y espaciado coherente.","Mantén contraste y texto legible.","Comprueba navegación con teclado y tamaños de pantalla distintos."],example:{label:"Una tarjeta flexible",code:".tarjeta {\n  width: min(100%, 36rem);\n  padding: 1rem;\n}\n@media (min-width: 48rem) {\n  .tarjeta { padding: 2rem; }\n}"},practice:"Especifica cómo probarías tu página en móvil y escritorio. Incluye al menos una comprobación de accesibilidad.",criteria:["Consideré dos tamaños.","Verifiqué legibilidad.","Incluí teclado o contraste."],question:"¿Qué estrategia reduce problemas de ancho en móvil?",options:["Fijar todo a 1200px","Ocultar el texto","Usar anchos fluidos con un máximo"],correct:2,explanation:"Un ancho fluido permite ajustarse al espacio y el máximo evita líneas demasiado largas."}
]}]};
const expandedCourses:Course[] = [
  {
    "slug": "matematicas",
    "title": "Matemáticas para la vida",
    "area": "Matemáticas",
    "level": "Fundamentación",
    "description": "Comprende cantidades, operaciones y proporciones con ejemplos cotidianos.",
    "outcome": "Resolver y explicar operaciones y comparaciones sencillas.",
    "color": "blue",
    "icon": "calculator",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Números y relaciones",
        "lessons": [
          {
            "id": "mat1",
            "title": "Números y cantidades",
            "minutes": 8,
            "concept": "Los números permiten representar cantidades y comparar elementos. Un número tiene un valor que depende de su posición cuando utilizamos el sistema decimal. En 247, el 2 representa dos centenas, el 4 cuatro decenas y el 7 siete unidades.",
            "bullets": [
              "Las unidades cuentan objetos individuales.",
              "Diez unidades forman una decena; diez decenas forman una centena.",
              "Compara primero las cifras de mayor valor."
            ],
            "practice": "Escribe el número 386 como suma de centenas, decenas y unidades. Compara 386 con 368 y explica qué cifra decide cuál es mayor.",
            "criteria": [
              "Separé centenas, decenas y unidades.",
              "Expliqué la comparación."
            ],
            "question": "¿Qué valor representa el 4 en el número 472?",
            "options": [
              "4 unidades",
              "40 unidades",
              "400 unidades"
            ],
            "correct": 2,
            "explanation": "El 4 ocupa la posición de centenas, por lo que equivale a 400."
          },
          {
            "id": "mat2",
            "title": "Sumar, restar y multiplicar",
            "minutes": 8,
            "concept": "Sumar reúne cantidades; restar permite encontrar una diferencia; multiplicar representa grupos de la misma cantidad. Elegir una operación depende de lo que queremos averiguar.",
            "bullets": [
              "Para reunir cantidades, suma.",
              "Para averiguar lo que falta o la diferencia, resta.",
              "Para calcular varios grupos iguales, multiplica."
            ],
            "practice": "Una tienda tiene 4 cajas con 6 lápices en cada una. Vende 9 lápices. Escribe las operaciones y explica cuántos quedan.",
            "criteria": [
              "Calculé el total inicial.",
              "Resté los lápices vendidos.",
              "Expliqué las operaciones."
            ],
            "question": "¿Cuántos lápices hay antes de vender, si hay 4 cajas de 6?",
            "options": [
              "10",
              "24",
              "46"
            ],
            "correct": 1,
            "explanation": "Cuatro grupos de seis equivalen a 4 × 6 = 24."
          },
          {
            "id": "mat3",
            "title": "Fracciones y proporciones",
            "minutes": 8,
            "concept": "Una fracción representa partes iguales de un entero. El denominador indica en cuántas partes se divide el entero y el numerador cuántas tomamos. Dos fracciones pueden representar la misma cantidad.",
            "bullets": [
              "1/2 es una mitad.",
              "2/4 equivale a 1/2 si el entero tiene el mismo tamaño.",
              "Una proporción compara cantidades o relaciones."
            ],
            "practice": "Imagina una pizza dividida en 8 partes iguales. Escribe la fracción de tres porciones y explica si cuatro porciones equivalen a la mitad.",
            "criteria": [
              "Identifiqué las partes totales.",
              "Escribí una fracción.",
              "Justifiqué la equivalencia."
            ],
            "question": "¿Qué fracción equivale a una mitad?",
            "options": [
              "2/4",
              "1/4",
              "3/4"
            ],
            "correct": 0,
            "explanation": "Dos de cuatro partes iguales representan la mitad."
          }
        ]
      }
    ]
  },
  {
    "slug": "lectura-escritura",
    "title": "Leer, entender y comunicar",
    "area": "Lectura y escritura",
    "level": "Fundamentación",
    "description": "Lee con atención, organiza ideas y redacta mensajes claros.",
    "outcome": "Interpretar un texto breve y expresar una idea con claridad.",
    "color": "mint",
    "icon": "pen",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Comprensión y expresión",
        "lessons": [
          {
            "id": "lec1",
            "title": "Comprender la idea principal",
            "minutes": 8,
            "concept": "Un texto suele comunicar una idea principal: el mensaje más importante. Los detalles amplían o explican esa idea. Leer con comprensión implica identificar qué dice el texto, qué ejemplos usa y qué podemos inferir.",
            "bullets": [
              "Lee el texto completo antes de decidir su tema.",
              "Busca ideas que se repiten o relacionan.",
              "Distingue lo que dice literalmente de tu interpretación."
            ],
            "practice": "Lee: «Ana sembró una planta y la regó cada mañana. Después de varias semanas observó nuevas hojas. El cuidado constante ayudó a que creciera». Resume en una oración la idea principal y señala un detalle.",
            "criteria": [
              "Escribí una idea principal.",
              "Seleccioné un detalle del texto."
            ],
            "question": "¿Cuál es la idea principal del texto sobre Ana?",
            "options": [
              "La planta creció gracias al cuidado constante.",
              "Ana compró una bicicleta.",
              "Todas las plantas tienen el mismo tamaño."
            ],
            "correct": 0,
            "explanation": "La última oración relaciona las acciones de cuidado con el crecimiento observado."
          },
          {
            "id": "lec2",
            "title": "Construir oraciones claras",
            "minutes": 8,
            "concept": "Una oración comunica una idea completa. Normalmente contiene algo de lo que hablamos y lo que decimos acerca de ello. El orden, la puntuación y las palabras precisas facilitan la comprensión.",
            "bullets": [
              "Empieza con mayúscula y termina con puntuación adecuada.",
              "Usa verbos que expresen acciones o estados.",
              "Relee para evitar ambigüedades."
            ],
            "practice": "Redacta tres oraciones sobre una actividad que conoces. Revisa que cada una comunique una idea completa y explica cómo las conectaste.",
            "criteria": [
              "Escribí tres oraciones.",
              "Revisé mayúsculas y puntuación.",
              "Organicé las ideas."
            ],
            "question": "¿Cuál expresa una idea completa?",
            "options": [
              "En la mañana y",
              "Los estudiantes leen un libro.",
              "El color de"
            ],
            "correct": 1,
            "explanation": "La oración tiene un sujeto y un verbo que comunican una acción completa."
          },
          {
            "id": "lec3",
            "title": "Argumentar con razones",
            "minutes": 8,
            "concept": "Una opinión expresa lo que pensamos; una razón explica por qué. La evidencia es información que permite apoyar una afirmación. No basta con repetir nuestra opinión: debemos relacionarla con razones y ejemplos pertinentes.",
            "bullets": [
              "Distingue una opinión de un hecho comprobable.",
              "Explica tu razón con claridad.",
              "Escucha otras perspectivas y revisa tu idea si aparecen nuevas pruebas."
            ],
            "practice": "Elige una actividad que ayude a tu comunidad. Escribe una opinión, dos razones y un ejemplo que respalde una de ellas.",
            "criteria": [
              "Expresé una opinión.",
              "Incluí dos razones.",
              "Relacioné un ejemplo."
            ],
            "question": "¿Cuál es una razón que apoya cuidar un parque?",
            "options": [
              "Porque sí.",
              "No necesito explicarlo.",
              "Un parque limpio facilita que más personas lo disfruten."
            ],
            "correct": 2,
            "explanation": "La razón establece una relación concreta entre el cuidado y un beneficio."
          }
        ]
      }
    ]
  },
  {
    "slug": "naturales",
    "title": "Ciencia y naturaleza cotidiana",
    "area": "Ciencias naturales",
    "level": "Fundamentación",
    "description": "Observa la naturaleza, formula preguntas y comprende relaciones entre seres vivos y ambiente.",
    "outcome": "Desarrollar una explicación sencilla basada en observaciones.",
    "color": "mint",
    "icon": "leaf",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Observar y explicar",
        "lessons": [
          {
            "id": "nat1",
            "title": "Observar y formular preguntas",
            "minutes": 8,
            "concept": "La ciencia empieza con preguntas sobre fenómenos observables. Las observaciones describen lo que podemos registrar. Una hipótesis propone una explicación que luego se pone a prueba.",
            "bullets": [
              "Distingue observar de interpretar.",
              "Formula preguntas específicas y comprobables.",
              "Registra los resultados sin cambiarlos para que coincidan con tu idea."
            ],
            "practice": "Observa una planta o imagina dos plantas similares, una con más luz que otra. Formula una pregunta comprobable y describe qué observarías durante una semana.",
            "criteria": [
              "Describí una observación posible.",
              "Formulé una pregunta comprobable."
            ],
            "question": "¿Cuál es una pregunta científica comprobable?",
            "options": [
              "¿Qué planta es más bonita para todos?",
              "¿Cómo cambia el crecimiento de una planta con distinta cantidad de luz?",
              "¿Qué planta tiene suerte?"
            ],
            "correct": 1,
            "explanation": "Se pueden comparar observaciones del crecimiento controlando las condiciones."
          },
          {
            "id": "nat2",
            "title": "Seres vivos y su entorno",
            "minutes": 8,
            "concept": "Los seres vivos necesitan recursos del entorno para sobrevivir y crecer. Las plantas fotosintéticas utilizan luz, agua y dióxido de carbono para producir materia orgánica. Animales y plantas interactúan con otros organismos y su ambiente.",
            "bullets": [
              "La energía y los recursos sostienen procesos vitales.",
              "Los ecosistemas incluyen seres vivos y elementos no vivos.",
              "Los cambios del ambiente pueden modificar las interacciones."
            ],
            "practice": "Dibuja o describe un ecosistema cercano. Identifica dos seres vivos, dos elementos no vivos y una interacción entre ellos.",
            "criteria": [
              "Identifiqué seres vivos.",
              "Identifiqué elementos no vivos.",
              "Expliqué una interacción."
            ],
            "question": "¿Cuál es un elemento no vivo de un ecosistema?",
            "options": [
              "Una abeja",
              "Un árbol",
              "El agua"
            ],
            "correct": 2,
            "explanation": "El agua no está viva, pero participa en las condiciones que necesitan los organismos."
          },
          {
            "id": "nat3",
            "title": "Materia y cambios",
            "minutes": 8,
            "concept": "La materia ocupa espacio y tiene masa. Puede presentarse en diferentes estados. Un cambio físico modifica el estado o la forma sin cambiar la composición química de una sustancia; un cambio químico produce sustancias diferentes.",
            "bullets": [
              "El hielo y el agua líquida son estados de la misma sustancia.",
              "Disolver o cortar suele ser un cambio físico.",
              "La formación de óxido ejemplifica un cambio químico."
            ],
            "practice": "Compara hielo que se derrite y un objeto de hierro que desarrolla óxido. Escribe una explicación de cuál conserva su composición original y cuál cambia.",
            "criteria": [
              "Identifiqué un cambio físico.",
              "Identifiqué un cambio químico.",
              "Justifiqué la diferencia."
            ],
            "question": "¿Qué ocurre cuando el hielo se derrite?",
            "options": [
              "Cambia de estado sin dejar de ser agua.",
              "Se convierte en hierro.",
              "Desaparece toda su masa."
            ],
            "correct": 0,
            "explanation": "El agua pasa de sólido a líquido conservando su composición."
          }
        ]
      }
    ]
  },
  {
    "slug": "sociales",
    "title": "Sociedad, convivencia y ciudadanía",
    "area": "Ciencias sociales",
    "level": "Fundamentación",
    "description": "Explora comunidad, normas de convivencia y lectura crítica de información.",
    "outcome": "Relacionar participación responsable con situaciones de la vida cotidiana.",
    "color": "violet",
    "icon": "users",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Convivir y participar",
        "lessons": [
          {
            "id": "soc1",
            "title": "Personas y comunidades",
            "minutes": 8,
            "concept": "Una comunidad reúne personas vinculadas por un lugar, intereses o actividades compartidas. Sus integrantes pueden tener experiencias distintas y necesidades comunes. Reconocer estas diferencias ayuda a colaborar.",
            "bullets": [
              "Una comunidad puede ser territorial o de intereses.",
              "Las necesidades se identifican escuchando a las personas.",
              "La colaboración permite resolver problemas compartidos."
            ],
            "practice": "Describe tu comunidad sin incluir datos privados. Identifica una necesidad común y una acción colaborativa que podría ayudar.",
            "criteria": [
              "Identifiqué una comunidad.",
              "Describí una necesidad.",
              "Propuse una acción."
            ],
            "question": "¿Qué favorece la colaboración en una comunidad?",
            "options": [
              "Ignorar a quienes opinan distinto.",
              "Escuchar diferentes necesidades y trabajar en acuerdos.",
              "Imponer una solución sin conversar."
            ],
            "correct": 1,
            "explanation": "Escuchar y acordar ayuda a construir soluciones compartidas."
          },
          {
            "id": "soc2",
            "title": "Normas, acuerdos y respeto",
            "minutes": 8,
            "concept": "Las normas organizan la convivencia y ayudan a proteger derechos. Un acuerdo establece responsabilidades compartidas. El diálogo permite abordar conflictos sin recurrir a la agresión y reconocer las necesidades de las personas involucradas.",
            "bullets": [
              "Las reglas deben ser claras y respetuosas.",
              "Respeta derechos y diferencias.",
              "Busca soluciones dialogadas y proporcionales."
            ],
            "practice": "Imagina que dos grupos quieren utilizar el mismo espacio deportivo. Propón un acuerdo que tenga en cuenta a ambos grupos y explica por qué es justo.",
            "criteria": [
              "Consideré ambos grupos.",
              "Propuse una regla clara.",
              "Expliqué la razón del acuerdo."
            ],
            "question": "¿Qué opción ayuda a resolver el problema?",
            "options": [
              "Dejar que un grupo use siempre el espacio.",
              "Evitar hablar del problema.",
              "Organizar horarios de común acuerdo."
            ],
            "correct": 2,
            "explanation": "Un acuerdo de horarios reconoce a ambos grupos y facilita la convivencia."
          },
          {
            "id": "soc3",
            "title": "Leer información con criterio",
            "minutes": 8,
            "concept": "Las noticias y los mensajes pueden contener hechos, opiniones o errores. Contrastar la fecha, la fuente y la evidencia ayuda a interpretar la información. No es necesario aceptar una afirmación solo porque circula mucho.",
            "bullets": [
              "Identifica quién publica y cuándo.",
              "Distingue hechos de opiniones.",
              "Compara fuentes independientes antes de compartir."
            ],
            "practice": "Imagina que recibes un mensaje que anuncia el cierre de una vía sin fecha ni fuente. Describe tres comprobaciones que harías antes de compartirlo.",
            "criteria": [
              "Comprobaría fecha.",
              "Buscaría la fuente original.",
              "Contrastaría otra fuente."
            ],
            "question": "¿Qué es mejor hacer antes de compartir un aviso sin fuente?",
            "options": [
              "Verificarlo con una fuente confiable.",
              "Compartirlo de inmediato.",
              "Cambiarle la fecha."
            ],
            "correct": 0,
            "explanation": "La verificación reduce el riesgo de difundir información incorrecta."
          }
        ]
      }
    ]
  },
  {
    "slug": "artes",
    "title": "Arte, creatividad y expresión",
    "area": "Artes",
    "level": "Fundamentación",
    "description": "Explora composición, color y creación expresiva sin necesidad de materiales costosos.",
    "outcome": "Crear una composición y explicar las decisiones visuales.",
    "color": "violet",
    "icon": "palette",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Explorar y crear",
        "lessons": [
          {
            "id": "art1",
            "title": "Línea, forma y composición",
            "minutes": 8,
            "concept": "Las líneas pueden sugerir dirección, movimiento o límites. Las formas organizan el espacio. La composición es la manera en que distribuimos los elementos para crear una imagen comprensible o expresiva.",
            "bullets": [
              "Las líneas rectas y curvas crean sensaciones diferentes.",
              "Las formas pueden ser geométricas u orgánicas.",
              "El espacio vacío también forma parte de la composición."
            ],
            "practice": "Dibuja en papel tres formas y varias líneas. Distribúyelas para que una forma destaque y explica cómo usaste el espacio alrededor.",
            "criteria": [
              "Utilicé líneas y formas.",
              "Elegí un elemento destacado.",
              "Expliqué la distribución."
            ],
            "question": "¿Qué describe la composición visual?",
            "options": [
              "Solo el tamaño del papel.",
              "La distribución de los elementos en una obra.",
              "El material del lápiz."
            ],
            "correct": 1,
            "explanation": "La composición determina cómo se organizan los elementos en el espacio."
          },
          {
            "id": "art2",
            "title": "Color, contraste y emoción",
            "minutes": 8,
            "concept": "El color permite diferenciar elementos y producir énfasis. El contraste es una diferencia perceptible, como luminosidad o tono. Los efectos emocionales del color dependen también del contexto y de las experiencias personales.",
            "bullets": [
              "El contraste facilita destacar una forma.",
              "Una paleta reúne colores seleccionados.",
              "El significado del color no es idéntico en todas las culturas."
            ],
            "practice": "Imagina una portada para un evento cultural. Elige tres colores, describe cómo harías destacar el texto y explica qué intención comunicativa buscas.",
            "criteria": [
              "Elegí tres colores.",
              "Pensé en el contraste.",
              "Expliqué la intención."
            ],
            "question": "¿Qué ayuda a que un texto sea legible sobre un fondo?",
            "options": [
              "Usar exactamente el mismo color.",
              "Ocultar el texto.",
              "Crear suficiente contraste."
            ],
            "correct": 2,
            "explanation": "La diferencia de luminosidad u otras propiedades ayuda a distinguir el texto del fondo."
          },
          {
            "id": "art3",
            "title": "Crear y revisar una obra",
            "minutes": 8,
            "concept": "Crear implica experimentar, observar el resultado y decidir cómo mejorarlo. Una revisión respetuosa describe lo que funciona, plantea preguntas y propone cambios sin desvalorizar al autor.",
            "bullets": [
              "Define una intención antes de crear.",
              "Prueba más de una composición.",
              "Reflexiona sobre las decisiones que tomaste."
            ],
            "practice": "Diseña una pequeña imagen que represente una idea importante para ti. Describe una primera versión, una posible mejora y qué comunicaría la versión revisada.",
            "criteria": [
              "Definí una idea.",
              "Propuse una modificación.",
              "Expliqué su intención."
            ],
            "question": "¿Qué es una retroalimentación útil sobre una obra?",
            "options": [
              "Describir un aspecto concreto y sugerir una mejora.",
              "Decir que el autor no tiene talento.",
              "Copiar la obra sin pensar."
            ],
            "correct": 0,
            "explanation": "La retroalimentación concreta facilita revisar una decisión y seguir aprendiendo."
          }
        ]
      }
    ]
  },
  {
    "slug": "cultura-digital",
    "title": "Alfabetización y cultura digital",
    "area": "Cultura digital",
    "level": "Fundamentación",
    "description": "Aprende a navegar, identificar información y utilizar herramientas digitales de manera responsable.",
    "outcome": "Tomar decisiones básicas y seguras al usar dispositivos y servicios digitales.",
    "color": "amber",
    "icon": "monitor",
    "status": "pilot",
    "resources": [],
    "modules": [
      {
        "title": "Autonomía digital",
        "lessons": [
          {
            "id": "dig1",
            "title": "Información y dispositivos",
            "minutes": 8,
            "concept": "Un dispositivo digital procesa información por medio de programas. Sus aplicaciones permiten realizar tareas diferentes: escribir, buscar, comunicar o crear. Un archivo guarda información para recuperarla más tarde.",
            "bullets": [
              "Distingue dispositivo, aplicación y archivo.",
              "Organiza archivos usando nombres descriptivos.",
              "Guarda copias de información importante."
            ],
            "practice": "Describe una tarea cotidiana que puedes realizar con un dispositivo. Identifica la aplicación que usarías y cómo organizarías el archivo resultante.",
            "criteria": [
              "Identifiqué el dispositivo.",
              "Elegí una aplicación.",
              "Describí cómo guardaría el archivo."
            ],
            "question": "¿Qué es una aplicación?",
            "options": [
              "Un programa que permite realizar una tarea.",
              "Solo un cable de alimentación.",
              "Un tipo de batería."
            ],
            "correct": 0,
            "explanation": "Las aplicaciones son programas especializados en determinadas tareas."
          },
          {
            "id": "dig2",
            "title": "Buscar información útil",
            "minutes": 8,
            "concept": "Un buscador permite encontrar páginas relacionadas con palabras clave. Un resultado no siempre es correcto o vigente. Para aprender, conviene formular búsquedas precisas y revisar la procedencia y fecha de las fuentes.",
            "bullets": [
              "Usa palabras relacionadas con tu pregunta.",
              "Comprueba la fecha y autoría.",
              "Contrasta resultados antes de tomar una decisión."
            ],
            "practice": "Escribe una búsqueda para aprender a cuidar una planta de jardín. Describe qué características te ayudarían a elegir una fuente y cómo comprobarías otra explicación.",
            "criteria": [
              "Escribí una búsqueda precisa.",
              "Identifiqué una fuente confiable.",
              "Propuse una comparación."
            ],
            "question": "¿Qué acción mejora la búsqueda de información?",
            "options": [
              "Aceptar siempre el primer resultado.",
              "Usar palabras específicas y revisar fuentes.",
              "Compartir todas las páginas sin leer."
            ],
            "correct": 1,
            "explanation": "Las búsquedas específicas y la revisión de fuentes ayudan a encontrar información pertinente."
          },
          {
            "id": "dig3",
            "title": "Privacidad y contraseñas",
            "minutes": 8,
            "concept": "Una cuenta digital protege tus datos mediante credenciales. Las contraseñas deben ser únicas y difíciles de adivinar. No compartas contraseñas ni códigos de acceso, y utiliza verificación adicional cuando esté disponible.",
            "bullets": [
              "Usa contraseñas largas y únicas.",
              "Desconfía de solicitudes inesperadas de credenciales.",
              "No introduzcas datos personales en formularios desconocidos."
            ],
            "practice": "Imagina que recibes un mensaje que solicita tu contraseña para evitar el cierre de una cuenta. Explica cómo verificarías el aviso sin entregar información sensible.",
            "criteria": [
              "Identifiqué un riesgo.",
              "Propuse entrar por el sitio oficial.",
              "Evité compartir credenciales."
            ],
            "question": "¿Qué debes hacer si un mensaje inesperado pide tu contraseña?",
            "options": [
              "Responder con la contraseña.",
              "Publicar la contraseña en redes.",
              "No compartirla y verificar el aviso por un canal oficial."
            ],
            "correct": 2,
            "explanation": "Los servicios legítimos no deberían solicitar tu contraseña por mensajes inesperados."
          }
        ]
      }
    ]
  }
];
export const courses=[arduino,python,web,...expandedCourses];
export const areas=[
  ...expandedCourses.map(c=>({name:c.area,desc:c.description,slug:c.slug,icon:c.icon,color:c.color})),
  {name:"Electrónica y robótica",desc:"Circuitos, Arduino y sistemas físicos.",slug:"arduino",icon:"chip",color:"mint"},
  {name:"Programación",desc:"Lógica, Python y resolución de problemas.",slug:"python",icon:"code",color:"blue"},
  {name:"Desarrollo web",desc:"Diseña experiencias para Internet.",slug:"web",icon:"globe",color:"violet"},
  {name:"Diseño y fabricación",desc:"Modelado, impresión 3D y prototipos.",link:"https://digamelicenciado2021.wordpress.com/category/diseno/",icon:"cube",color:"amber"},
  {name:"Informática y hardware",desc:"Comprende el computador y sus herramientas.",link:"https://digamelicenciado2021.wordpress.com/category/informatica/",icon:"monitor",color:"blue"},
  {name:"Mecánica y electricidad",desc:"Fundamentos de máquinas y energía.",link:"https://digamelicenciado2021.wordpress.com/mecanica/",icon:"bolt",color:"amber"}
];
export const allLessons=(c:Course)=>c.modules.flatMap(m=>m.lessons);
export const getCourse=(slug:string)=>courses.find(c=>c.slug===slug);
export type ProgressEntry={completed:string[];attempts:Record<string,number>;evidence:Record<string,string>};
export type Progress=Record<string,ProgressEntry>;
export const emptyEntry=():ProgressEntry=>({completed:[],attempts:{},evidence:{}});
export function nextLesson(c:Course,p:ProgressEntry){return allLessons(c).find(l=>!p.completed.includes(l.id));}
export function courseProgress(c:Course,p?:ProgressEntry){return Math.round(allLessons(c).filter(l=>p?.completed.includes(l.id)).length/allLessons(c).length*100);}
