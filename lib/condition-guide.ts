// Respuesta de Winnie cuando preguntan por un padecimiento: 4 productos y, de cada uno, 3 ingredientes y cómo apoyan ahí.
// La selección y las exclusiones se deciden aquí, por código; el modelo solo redacta, y `checkedAnswer` revisa lo que escribió.
//
// Fuentes: fichas del comité médico (lib/committee.ts; los ingredientes de ENDO salen de su ficha técnica) y la «Guía de
// recomendaciones» del catálogo (p. 17). Donde la guía choca con las exclusiones de la evaluación mandan las exclusiones:
// RegeneREX lleva café (hipertensión, gastritis) y PureBody no va con enfermedad digestiva. Los padecimientos de `REVIEW`
// no reciben lista aunque la guía los incluya (cáncer, lupus, epilepsia).
import { INCOMPATIBLE_PAIRS } from "./engine/pairs";
import { detailOf } from "./ingredient-details";

export const PLAN_SIZE = 4;
export const ENDO_INGREDIENTS = ["cannabidiol", "terpenos", "flavonoides"];

type Item = { id: string; ingredients: [string, string, string]; how: string };
// `why` explica por qué convienen esos productos, `more` amplía qué pasa en el cuerpo y por qué se atiende así, `science` son datos de ingredientes (solo se muestran los de la lista; hechos
// generales, sin citar autores ni cifras de efecto) y `follow` es la pregunta con la que sigue la conversación. No nombran productos: la
// lista cambia según lo que cuente la persona.
type Follow = { ask: string; options: string[] };
type Condition = { name: string; why: string; more: [string, string]; science: [ingredient: string, fact: string][]; benefits: string[]; tips: string[]; follow: Follow; match: RegExp; pool: Item[]; care?: string };
const item = (id: string, ingredients: Item["ingredients"], how: string): Item => ({ id, ingredients, how });

export const CONDITIONS: Condition[] = [
  {
    name: "tu control del azúcar",
    why: "Cuando comes, los carbohidratos se vuelven azúcar y pasan a la sangre. Esta combinación ayuda en dos frentes: la fibra hace que esa absorción sea más lenta, y los antioxidantes y minerales acompañan a tus células para que la aprovechen mejor.",
    more: [
      "El problema no es solo cuánta azúcar comes, sino qué tan rápido llega a la sangre y qué tan bien responde tu cuerpo a la insulina, la llave que la deja entrar a las células. Cuando esa llave no abre bien, el azúcar se queda circulando: aparecen el cansancio, la sed y los antojos, y con el tiempo se desgastan vasos y nervios.",
      "Por eso conviene atenderlo por varios lados a la vez: que el azúcar entre más despacio, que las células la usen mejor y que estén protegidas de la oxidación. Funciona mejor junto con tu tratamiento, una caminata después de comer y verduras en cada plato.",
    ],
    science: [
      ["nopal", "en estudios pequeños con personas con diabetes, comerlo en el desayuno se asoció con una subida menor de glucosa después de comer."],
      ["morera blanca", "sus hojas contienen DNJ, un compuesto que frena a las enzimas que convierten el almidón en azúcar."],
      ["ácido alfa lipoico", "tu cuerpo lo produce y lo usa dentro de las mitocondrias para obtener energía de la glucosa."],
      ["magnesio", "participa en cientos de reacciones del cuerpo, varias ligadas al uso de la glucosa."],
    ],
    benefits: ["Más saciedad después de comer y menos antojos", "Energía más pareja durante el día", "Una digestión más regular, gracias a la fibra", "Más antioxidantes para cuidar tus células"],
    tips: [
      "Empieza la comida por las verduras y la proteína, y deja el pan o la tortilla al final.",
      "Cambia refrescos y jugos por agua natural.",
      "Revisa tus pies todos los días y atiende cualquier herida a tiempo.",
    ],
    follow: { ask: "¿En qué momento notas más el problema?", options: ["En ayunas", "Después de comer", "No lo sé"] },
    match: /diabet|resistencia a la insulina|\binsulina\b|metformin|(glucosa|glucemia|azucar) (alta|elevada|descontrolada|en (la )?sangre)|(sube|alta|elevada) (mucho )?(el |la )?(azucar|glucosa)/,
    pool: [
      item("green-plus", ["nopal", "chía", "linaza"], "su fibra hace más lenta la absorción del azúcar de los alimentos"),
      item("nk-plus", ["morera blanca", "maitake", "té verde"], "apoyan el manejo de los carbohidratos y aportan antioxidantes"),
      item("resnad", ["ácido alfa lipoico", "resveratrol", "coenzima Q10"], "apoyan la energía de las células y las protegen de la oxidación que acompaña al azúcar elevado"),
      item("neuro-chai", ["canela", "inulina de agave", "magnesio"], "acompañan el metabolismo de la glucosa, y la inulina suma fibra"),
      item("nutriday-red", ["proteína de suero de leche", "fibra de avena", "cromo"], "dan saciedad y apoyan un metabolismo normal de la glucosa"),
      item("transfactor", ["calostro caprino y bovino", "glutatión", "zinc"], "apoyan las defensas y la protección antioxidante"),
    ],
    care: "Sigue con tu medicamento y mide tu glucosa al empezar, porque los efectos se pueden sumar y bajarla de más.",
  },
  {
    name: "tu presión arterial",
    why: "La presión depende de qué tan relajados y flexibles están tus vasos, y también de la tensión con la que vives. Esta combinación reúne ingredientes que apoyan la circulación, fibra que cuida tu corazón y otros que ayudan a relajarte.",
    more: [
      "Imagina una manguera: si se pone rígida o se aprieta, el agua pasa con más fuerza. Lo mismo ocurre con tus vasos, y tu corazón tiene que trabajar de más todo el día. El estrés, dormir poco, la sal y la falta de movimiento los aprietan todavía más.",
      "Por eso no basta con ver un solo punto. Aquí se juntan apoyo para que los vasos se relajen, antioxidantes que cuidan su pared interna y ayuda para bajar la tensión diaria. Menos sal y caminar casi todos los días suman mucho a ese trabajo.",
    ],
    science: [
      ["L-arginina", "tu cuerpo la usa para fabricar óxido nítrico, la señal que relaja los vasos sanguíneos."],
      ["semilla de uva", "varios ensayos clínicos analizados en conjunto observaron reducciones pequeñas de la presión."],
      ["magnesio", "ayuda a que los músculos se relajen, también los que rodean a los vasos."],
      ["coenzima Q10", "se concentra en el corazón, uno de los órganos que más energía gasta."],
    ],
    benefits: ["Más apoyo para tu circulación y tu corazón", "Menos tensión en el cuerpo al final del día", "Más fibra y grasas buenas en tu alimentación", "Más antioxidantes para cuidar tus vasos"],
    tips: [
      "Mide tu presión sentándote 5 minutos antes, y anota el resultado.",
      "Revisa las etiquetas: embutidos, sopas instantáneas y botanas traen mucha sal.",
      "Limita el alcohol y evita fumar.",
    ],
    follow: { ask: "¿Qué crees que influye más en tu caso?", options: ["El estrés", "La alimentación", "No lo sé"] },
    match: /hipertens|presion (muy )?(alta|arterial|elevada)|(sube|alta|elevada) (mucho )?la presion|losartan/,
    pool: [
      item("antiox", ["semilla de uva", "L-arginina", "licopeno"], "apoyan la circulación y la flexibilidad de los vasos sanguíneos"),
      item("green-plus", ["apio", "linaza", "chía"], "aportan fibra y grasas buenas que acompañan la salud del corazón"),
      item("neuro-chai", ["magnesio", "GABA", "L-teanina"], "favorecen la relajación, útil cuando el estrés influye en tu presión"),
      item("purebody", ["hoja de tejocote", "alcachofa", "calcio"], "acompañan la circulación y el manejo de las grasas"),
      item("resnad", ["coenzima Q10", "resveratrol", "curcumina"], "apoyan la energía del corazón y la salud de los vasos"),
      item("collagen-man", ["L-arginina", "L-citrulina", "coenzima Q10"], "favorecen el óxido nítrico, que ayuda a relajar los vasos"),
    ],
    care: "Sigue con tu medicamento y vigila tu presión al empezar, porque los efectos se pueden sumar.",
  },
  {
    name: "tu colesterol y triglicéridos",
    why: "Parte del colesterol se elimina por la digestión. La fibra ayuda a arrastrarlo, y los extractos vegetales acompañan a tu hígado en el manejo de las grasas. Los antioxidantes completan el cuidado de tus vasos.",
    more: [
      "El colesterol no es malo en sí: tu cuerpo lo usa para hormonas y células, y tu hígado produce la mayor parte. El problema llega cuando sobra y se oxida, porque así se pega más fácil a las paredes de las arterias. Los triglicéridos suben sobre todo con el azúcar, las harinas y el alcohol.",
      "Por eso conviene actuar en tres puntos: que se absorba menos grasa, que el hígado la maneje mejor y que la que circula esté protegida de la oxidación. La constancia es lo que cuenta: estos cambios se valoran con un análisis después de unos meses, no en días.",
    ],
    science: [
      ["chía", "es una de las fuentes vegetales más ricas en omega 3 (ALA)."],
      ["alcachofa", "varios ensayos con extracto de su hoja han observado una baja modesta del colesterol, aunque la evidencia todavía es limitada."],
      ["té verde", "sus catequinas se han asociado con niveles un poco menores de colesterol LDL."],
      ["fibra de avena", "sus betaglucanos ayudan a bajar el colesterol cuando se consumen unos 3 gramos al día, un efecto que reconoce la autoridad europea de alimentos."],
    ],
    benefits: ["Más fibra diaria, que acompaña el manejo de las grasas", "Una digestión más ligera y regular", "Más antioxidantes para cuidar tu corazón", "Más saciedad para ordenar tus comidas"],
    tips: [
      "Cambia manteca y frituras por aguacate, nueces o aceite de oliva.",
      "Come pescado dos veces por semana y frijoles o lentejas seguido.",
      "Muévete al menos 150 minutos a la semana, aunque sea caminando.",
    ],
    follow: { ask: "¿Cómo es tu alimentación?", options: ["Como mucha grasa", "Como balanceado", "Casi no como fibra"] },
    match: /colesterol|triglicerid|grasas? en (la )?sangre|higado graso y colesterol/,
    pool: [
      item("green-plus", ["chía", "linaza", "nopal"], "su fibra atrapa parte de las grasas en la digestión y aporta omega 3 vegetal"),
      item("purebody", ["alcachofa", "hoja de tejocote", "mango africano"], "apoyan la digestión de las grasas y la salud del corazón"),
      item("antiox", ["semilla de uva", "amalaki", "té verde"], "sus antioxidantes ayudan a proteger las grasas de la sangre de la oxidación"),
      item("nk-plus", ["shiitake", "maitake", "té verde"], "sus fibras y antioxidantes acompañan el manejo del colesterol"),
      item("nutriday-red", ["fibra de avena", "goma guar", "fibra de soya"], "su fibra soluble ayuda a mantener el colesterol en orden"),
      item("neuro-chai", ["inulina de agave", "canela", "jengibre"], "apoyan la digestión y el metabolismo de las grasas"),
    ],
    care: "Si tomas medicamento para el colesterol, no lo suspendas.",
  },
  {
    name: "tu peso",
    why: "Bajar de peso es más fácil cuando no tienes hambre todo el día y conservas tu músculo. Esta combinación junta fibra y proteína, que dan saciedad, con ingredientes que apoyan tu energía para moverte más.",
    more: [
      "Cuando comes menos, tu cuerpo se defiende: sube el hambre, baja la energía y, si falta proteína, pierdes músculo. Como el músculo es el que más calorías gasta, perderlo hace que el peso regrese. Dormir mal y el estrés también aumentan los antojos.",
      "Por eso la estrategia no es aguantar hambre. La idea es llegar con menos apetito a la siguiente comida, cuidar el músculo y tener ganas de moverte. Los productos acompañan ese plan; lo que hace el cambio es sostenerlo cada semana.",
    ],
    science: [
      ["proteína de suero de leche", "la proteína es el nutriente que más saciedad da y ayuda a conservar músculo al bajar de peso."],
      ["L-carnitina", "transporta las grasas al interior de las mitocondrias, donde se usan como energía."],
      ["café", "la cafeína aumenta un poco el gasto de energía y el rendimiento al hacer ejercicio."],
      ["nopal", "su fibra soluble forma un gel con el agua y ayuda a sentir saciedad."],
    ],
    benefits: ["Más saciedad y menos antojo entre comidas", "Más energía para moverte", "Apoyo para conservar tu músculo", "Una digestión más regular"],
    tips: [
      "Llena la mitad de tu plato con verduras.",
      "Incluye proteína en cada comida, también en el desayuno.",
      "Haz ejercicios de fuerza dos veces por semana y duerme de 7 a 9 horas.",
    ],
    follow: { ask: "¿Qué se te hace más difícil?", options: ["Controlar el antojo", "Hacer ejercicio", "Cenar ligero"] },
    match: /obes|sobrepeso/,
    pool: [
      item("purebody", ["mango africano", "alcachofa", "L-carnitina"], "apoyan la saciedad y el uso de las grasas como energía"),
      item("active-burn", ["café", "L-carnitina", "cocoa"], "dan energía para moverte más, que es lo que ayuda a usar la grasa"),
      item("green-plus", ["nopal", "chía", "linaza"], "su fibra te ayuda a sentir saciedad y a tener una digestión regular"),
      item("nutriday-red", ["proteína de suero de leche", "fibra de avena", "goma guar"], "te llenan por más tiempo y cuidan tu músculo mientras bajas de peso"),
      item("neuro-chai", ["magnesio", "L-triptófano", "inulina de agave"], "apoyan el descanso y la calma, que influyen en el apetito"),
      item("nk-plus", ["té verde", "morera blanca", "ashwagandha"], "acompañan el metabolismo y el manejo del estrés"),
    ],
  },
  {
    name: "tu gastritis y acidez",
    why: "Un estómago irritado agradece tres cosas: suavidad, una digestión tranquila y menos tensión. Aquí reunimos semillas que forman un gel suave, plantas digestivas tradicionales e ingredientes que acompañan a la mucosa.",
    more: [
      "Tu estómago produce un ácido muy fuerte y se protege de él con una capa de moco. Cuando esa capa se adelgaza por el estrés, el alcohol, algunos analgésicos, el picante o la bacteria Helicobacter pylori, el ácido toca la pared y sientes ardor, dolor o pesadez.",
      "Por eso la idea no es solo sentir alivio, sino acompañar esa capa protectora, hacer más ligera la digestión y bajar la tensión que aumenta la molestia. Comer despacio, en porciones pequeñas y sin acostarte enseguida ayuda mucho.",
    ],
    science: [
      ["jengibre", "en estudios pequeños ayudó a que el estómago se vaciara más rápido; a algunas personas les puede dar ardor."],
      ["linaza", "al mojarse suelta mucílago, un gel natural que recubre y suaviza."],
      ["lactoferrina", "es una proteína de la leche que captura el hierro que algunas bacterias necesitan para crecer."],
    ],
    benefits: ["Una sensación más suave en el estómago", "Una digestión más ligera después de comer", "Más calma cuando los nervios se van al estómago", "Nutrientes que acompañan a tus tejidos"],
    tips: [
      "Cena al menos 3 horas antes de acostarte.",
      "Evita tomar analgésicos por tu cuenta, porque algunos irritan el estómago.",
      "Si dura más de dos semanas, pregunta por la prueba de Helicobacter pylori.",
    ],
    follow: { ask: "¿Cuándo te molesta más?", options: ["Con el estómago vacío", "Al terminar de comer", "Por la noche"] },
    match: /gastritis|acidez|reflujo|ulcera (gastrica|en el estomago)|agruras/,
    pool: [
      item("green-plus", ["linaza", "chía", "nopal"], "forman un gel suave que ayuda a proteger el estómago"),
      item("neuro-chai", ["jengibre", "cardamomo", "toronjil"], "son digestivos tradicionales que ayudan a calmar el malestar y la tensión"),
      item("transfactor", ["calostro caprino y bovino", "lactoferrina", "glutatión"], "acompañan la mucosa digestiva y las defensas"),
      item("antiox", ["mangostán", "goji", "semilla de uva"], "aportan antioxidantes que acompañan a los tejidos irritados"),
      item("collagen-woman", ["colágeno tipo I y III", "probiótico Lactobacillus rhamnosus", "magnesio"], "acompañan los tejidos y la flora intestinal"),
    ],
    care: "Empieza con poca cantidad y suspéndelo si notas más ardor; AntiOX lleva ingredientes ácidos y es mejor con alimentos.",
  },
  {
    name: "tu colitis o intestino irritable",
    why: "El intestino y el sistema nervioso están conectados, por eso los nervios se sienten en el vientre. Esta combinación junta fibra suave que regula el tránsito, apoyo para tu flora e ingredientes que ayudan a relajarte.",
    more: [
      "Tu intestino tiene millones de neuronas y platica todo el tiempo con el cerebro. Cuando hay estrés o algo que no te cae bien, se mueve de más o de menos y se vuelve muy sensible: aparecen los gases, la inflamación, el dolor, y la diarrea o el estreñimiento.",
      "Por eso conviene atender el vientre y los nervios al mismo tiempo: fibra suave para dar ritmo, apoyo a las bacterias buenas y calma para el sistema nervioso. Anotar qué comes cuando te inflamas ayuda a encontrar tus detonantes.",
    ],
    science: [
      ["linaza", "aporta fibra soluble, el tipo que las guías médicas prefieren en el intestino irritable por encima de la fibra del salvado."],
      ["probiótico Lactobacillus rhamnosus", "una de sus cepas, la GG, se ha estudiado en el intestino irritable, sobre todo en niños, con resultados iniciales favorables."],
      ["toronjil", "se usa desde hace siglos como digestivo y calmante."],
    ],
    benefits: ["Un tránsito más regular", "Menos sensación de vientre inflado", "Más calma en los días de tensión", "Apoyo para tu flora intestinal"],
    tips: [
      "Come a tus horas y mastica con calma.",
      "Prueba reducir por unos días el alimento que sospechas y observa cómo te sientes.",
      "Si hay sangre, fiebre o bajas de peso sin querer, acude a consulta.",
    ],
    follow: { ask: "¿Qué suele provocarte la molestia?", options: ["El estrés", "Algunos alimentos", "No lo sé"] },
    match: /colitis|(colon|intestino) irritable|colon inflamado/,
    pool: [
      item("green-plus", ["linaza", "chía", "nopal"], "su fibra suave ayuda a regular el tránsito y nutre la flora"),
      item("neuro-chai", ["jengibre", "toronjil", "magnesio"], "ayudan a relajar y a bajar la tensión que suele inflamar el colon"),
      item("collagen-woman", ["probiótico Lactobacillus rhamnosus", "colágeno tipo I y III", "magnesio"], "acompañan la flora y los tejidos del intestino"),
      item("transfactor", ["calostro caprino y bovino", "lactoferrina", "glutatión"], "apoyan las defensas del intestino"),
      item("regenerex", ["curcumina", "ganoderma", "canela"], "aportan antioxidantes que apoyan la respuesta normal a la inflamación"),
    ],
    care: "Empieza con poca cantidad: la fibra puede dar gases los primeros días.",
  },
  {
    name: "tu estreñimiento",
    why: "Para ir al baño con facilidad necesitas volumen, agua y movimiento. La fibra da volumen y retiene agua, la inulina alimenta a tu flora y el magnesio ayuda a que el intestino se relaje y se mueva.",
    more: [
      "Cuando los residuos pasan demasiado tiempo en el colon, pierden agua, se endurecen y cuesta más trabajo sacarlos. Suele deberse a poca fibra, poca agua, poco movimiento o a aguantarse las ganas, y por eso también hay inflamación y pesadez.",
      "Por eso la combinación busca un efecto suave y diario, distinto al de un laxante que irrita: dar volumen, retener agua y alimentar a las bacterias que ayudan al tránsito. Subir la fibra poco a poco evita los gases.",
    ],
    science: [
      ["ciruela", "contiene fibra y sorbitol, que atrae agua; en un ensayo con 40 personas, comer la fruta funcionó mejor que la fibra de psyllium."],
      ["magnesio", "en forma de citrato atrae agua al intestino y suaviza la evacuación."],
      ["inulina de agave", "es un prebiótico: alimenta a las bifidobacterias, bacterias buenas del intestino."],
    ],
    benefits: ["Ir al baño con más regularidad y menos esfuerzo", "Sentir el vientre más ligero", "Apoyo para tu flora intestinal", "Un hábito diario de fibra fácil de mantener"],
    tips: [
      "Ve al baño a la misma hora, de preferencia después de desayunar.",
      "Sube los pies a un banquito: la postura ayuda a evacuar.",
      "Camina a diario y no te aguantes las ganas.",
    ],
    follow: { ask: "¿Cuánta agua tomas al día?", options: ["Menos de 1 litro", "De 1 a 2 litros", "Más de 2 litros"] },
    match: /estren/,
    pool: [
      item("green-plus", ["ciruela", "linaza", "chía"], "su fibra da volumen y ayuda a que el intestino se mueva"),
      item("purebody", ["alcachofa", "semilla de papaya", "mango africano"], "apoyan la digestión y el tránsito"),
      item("neuro-chai", ["inulina de agave", "magnesio", "jengibre"], "nutren la flora y ayudan a relajar el intestino"),
      item("nutriday-red", ["fibra de avena", "goma guar", "fibra de soya"], "suman fibra a tu día de forma sencilla"),
      item("collagen-woman", ["probiótico Lactobacillus rhamnosus", "magnesio", "colágeno marino"], "acompañan la flora intestinal"),
    ],
    care: "Toma suficiente agua, porque la fibra sin agua puede empeorar el estreñimiento.",
  },
  {
    name: "tu descanso",
    why: "Para dormir bien, tu cuerpo necesita bajar el ritmo y producir melatonina a tiempo. Esta combinación aporta la materia prima de esa hormona y plantas relajantes que ayudan a soltar la tensión del día.",
    more: [
      "El sueño empieza horas antes de acostarte. Al caer la tarde, el cortisol, que te mantiene alerta, debe bajar para que suba la melatonina. Si llegas a la cama con estrés, pantallas o café encima, ese cambio se retrasa: das vueltas, te despiertas en la madrugada o amaneces sin energía.",
      "Por eso se trabaja en dos partes: darle al cuerpo lo que necesita para producir su propia melatonina y ayudar a que músculos y mente se suelten. Una hora fija para dormir y luz baja en la noche refuerzan el efecto.",
    ],
    science: [
      ["L-triptófano", "tu cuerpo lo convierte primero en serotonina y después en melatonina, la hormona del sueño."],
      ["ashwagandha", "ensayos clínicos con su extracto han observado mejoras modestas en la calidad del sueño."],
      ["magnesio", "ayuda a que músculos y nervios pasen al modo de descanso."],
    ],
    benefits: ["Llegar a la cama con más calma", "Apoyo para un sueño más reparador", "Despertar con más energía", "Mejor ánimo y concentración al día siguiente"],
    tips: [
      "Evita el café y los energéticos después del mediodía.",
      "Deja las pantallas una hora antes y mantén el cuarto fresco y oscuro.",
      "Si a los 20 minutos no te duermes, levántate y haz algo tranquilo hasta que llegue el sueño.",
    ],
    follow: { ask: "¿Qué te pasa más seguido?", options: ["Tardo en dormirme", "Despierto en la noche", "Amanezco con cansancio"] },
    match: /insomni|(no puedo|no logro|me cuesta) (dormir|conciliar)|duermo (muy )?mal|no duermo|trastorno del sueno/,
    pool: [
      item("neuro-chai", ["L-triptófano", "magnesio", "valeriana"], "apoyan la melatonina natural y relajan el cuerpo antes de dormir"),
      item("nk-plus", ["valeriana", "GABA", "ashwagandha"], "ayudan a bajar la tensión y a conciliar el sueño"),
      item("collagen-woman", ["magnesio", "inositol", "shatavari"], "acompañan la relajación y el equilibrio hormonal, que influyen en el descanso"),
      item("collagen-man", ["magnesio", "ginseng coreano", "coenzima Q10"], "acompañan la relajación muscular y la recuperación"),
      item("endo", ["cannabidiol", "terpenos", "flavonoides"], "favorecen la sensación de calma al final del día"),
    ],
    care: "No combines Neuro CHAI y NK+ entre sí ni con pastillas para dormir, porque se suma la somnolencia; evita manejar después.",
  },
  {
    name: "tu ansiedad, estrés y ánimo",
    why: "Cuando el estrés se queda mucho tiempo, el cuerpo vive en alerta y eso afecta el sueño y el ánimo. Esta combinación reúne plantas adaptógenas y aminoácidos que ayudan a volver a la calma.",
    more: [
      "La alarma del estrés sirve para reaccionar ante un peligro, pero si no se apaga, el cortisol se queda alto. Entonces el corazón se acelera, los músculos se tensan, duermes peor y al día siguiente todo pesa más. Es un círculo que se alimenta solo, y no es falta de carácter.",
      "Por eso la idea es romperlo por varios lados: ayudar a que el cuerpo responda mejor al estrés, dar materia prima para los mensajeros de la calma y favorecer el descanso. Respirar lento unos minutos y moverte a diario suman, igual que hablarlo con alguien.",
    ],
    science: [
      ["L-teanina", "es un aminoácido del té; algunos estudios han visto cambios en las ondas cerebrales ligadas a la relajación, aunque los resultados varían."],
      ["ashwagandha", "ensayos clínicos de unas 8 semanas observaron menos estrés percibido y menos cortisol."],
      ["L-triptófano", "es la materia prima con la que tu cuerpo fabrica serotonina."],
      ["magnesio", "interviene en la regulación de la respuesta al estrés."],
    ],
    benefits: ["Más sensación de calma durante el día", "Apoyo para descansar mejor", "Más claridad para concentrarte", "Un ánimo más estable"],
    tips: [
      "Prueba inhalar en 4 segundos y exhalar en 6, durante 5 minutos.",
      "Sal a caminar con luz de día, de preferencia por la mañana.",
      "Baja el café y el alcohol, que pueden aumentar la inquietud.",
    ],
    follow: { ask: "¿Cuándo lo sientes más?", options: ["Durante el día", "Por la noche", "Todo el tiempo"] },
    match: /ansiedad|ansios|depres|ataques? de panico|estres (cronico|severo)|(mucho|demasiado) estres/,
    pool: [
      item("neuro-chai", ["ashwagandha", "L-teanina", "toronjil"], "ayudan a manejar el estrés y dan calma sin apagarte"),
      item("nk-plus", ["GABA", "L-triptófano", "valeriana"], "favorecen la relajación y el buen ánimo"),
      item("collagen-woman", ["inositol", "magnesio", "shatavari"], "acompañan el equilibrio emocional y hormonal"),
      item("collagen-man", ["magnesio", "ginseng coreano", "maca negra"], "acompañan la energía y la respuesta al estrés"),
      item("endo", ["cannabidiol", "terpenos", "flavonoides"], "favorecen la sensación de calma"),
    ],
    care: "No dejes tu tratamiento, y apóyate en un profesional de salud mental si el malestar dura más de dos semanas o te cuesta tu día a día.",
  },
  {
    name: "tus articulaciones",
    why: "Tus articulaciones se apoyan en el cartílago, en el líquido que las lubrica y en una inflamación bien controlada. Esta combinación aporta la materia prima del tejido y extractos que ayudan a moverte con más comodidad.",
    more: [
      "El cartílago es el cojín entre tus huesos. Casi no recibe sangre, así que se renueva muy despacio, y con la edad, el peso o los esfuerzos repetidos se adelgaza. El roce enciende la inflamación, y de ahí vienen el dolor, la rigidez al despertar y los tronidos.",
      "Por eso conviene cuidar tres cosas a la vez: el tejido, el líquido que lo amortigua y la inflamación. El colágeno y el cartílago piden paciencia: suele valorarse a los dos o tres meses, junto con ejercicio suave que fortalezca los músculos que protegen la articulación.",
    ],
    science: [
      ["curcumina", "ensayos clínicos en personas con desgaste de rodilla han observado menos molestia."],
      ["ácido hialurónico", "forma parte del líquido natural que lubrica tus articulaciones."],
      ["piperina", "en un estudio pequeño aumentó mucho la absorción de la curcumina."],
      ["jengibre", "sus gingeroles se han estudiado por su efecto sobre la inflamación."],
    ],
    benefits: ["Más comodidad al moverte", "Menos rigidez al empezar el día", "Nutrientes para tus tendones y cartílagos", "Mejor recuperación después de la actividad"],
    tips: [
      "Elige ejercicio de bajo impacto: nadar, bicicleta o caminar en plano.",
      "Fortalece piernas y glúteos, que descargan a las rodillas.",
      "Usa calor para la rigidez y frío cuando haya hinchazón.",
    ],
    follow: { ask: "¿Cuándo te molesta más?", options: ["Al despertar", "Al moverme", "Al final del día"] },
    match: /artritis|artrosis|osteoartr|reuma|dolor(es)? (articular|de articulaciones|en las articulaciones|de rodillas?)|duelen? (mucho )?(la |las |mis )?(rodillas?|articulaciones|manos)|desgaste (de|del) cartilago/,
    pool: [
      item("collagen-woman", ["colágeno tipo I y III", "ácido hialurónico", "magnesio"], "dan soporte a articulaciones, tendones y músculos"),
      item("collagen-man", ["colágeno tipo I y II", "ácido hialurónico", "curcumina"], "dan soporte al cartílago y apoyan la comodidad al moverte"),
      item("regenerex", ["curcumina", "resveratrol", "cordyceps"], "apoyan la respuesta normal a la inflamación y la recuperación"),
      item("green-plus", ["piña", "linaza", "espirulina"], "aportan compuestos que acompañan la comodidad articular"),
      item("resnad", ["curcumina", "piperina", "resveratrol"], "la piperina ayuda a aprovechar mejor la curcumina"),
      item("neuro-chai", ["jengibre", "magnesio", "canela"], "acompañan la relajación muscular y el confort"),
    ],
    care: "Si tomas anticoagulantes o antiinflamatorios a diario, avísame, porque la curcumina puede interactuar.",
  },
  {
    name: "tu hígado",
    why: "Tu hígado procesa las grasas y neutraliza lo que el cuerpo no necesita, y para eso gasta muchos antioxidantes. Estos productos aportan ingredientes que participan en ese trabajo.",
    more: [
      "El hígado hace cientos de tareas: filtra la sangre, produce bilis, guarda energía y maneja las grasas. Cuando recibe más azúcar, grasa o alcohol del que puede procesar, empieza a guardar grasa dentro de sus células, casi siempre sin dar síntomas.",
      "Por eso conviene aligerarle el trabajo y cuidar sus reservas antioxidantes. Lo que más se nota en el hígado son los hábitos: bajar un poco de peso si hace falta, menos bebidas azucaradas y nada de alcohol. Los productos acompañan ese esfuerzo.",
    ],
    science: [
      ["glutatión", "es el principal antioxidante que tu hígado produce y utiliza."],
      ["alcachofa", "su cinarina estimula la producción de bilis, necesaria para digerir las grasas."],
      ["L-cisteína", "es la pieza que el cuerpo usa para fabricar su propio glutatión."],
    ],
    benefits: ["Una digestión más ligera de las grasas", "Más apoyo antioxidante", "Un buen complemento para tus cambios de alimentación", "Más energía para sostener tus hábitos"],
    tips: [
      "Evita el alcohol por completo mientras lo revisan.",
      "Cambia bebidas azucaradas por agua o café sin azúcar.",
      "No tomes medicamentos ni hierbas por tu cuenta sin avisar a tu médico.",
    ],
    follow: { ask: "¿Ya te revisó un médico?", options: ["Sí, tengo estudios", "Todavía no"] },
    match: /higado|hepat|cirros/,
    pool: [
      item("purebody", ["alcachofa", "vitamina C", "L-carnitina"], "la alcachofa acompaña la digestión de las grasas y la vitamina C aporta antioxidantes"),
      item("transfactor", ["glutatión", "L-cisteína", "lactoferrina"], "el glutatión y la L-cisteína participan en la protección antioxidante del hígado"),
    ],
    care: "Con el hígado enfermo o graso, revísalo antes con quien lleva tu caso.",
  },
  {
    name: "tus defensas",
    why: "Tus defensas se renuevan todos los días y necesitan nutrientes para hacerlo. Esta combinación junta anticuerpos naturales del calostro, hongos con betaglucanos, y vitaminas y minerales que las células de defensa usan.",
    more: [
      "Cada día tu cuerpo fabrica miles de millones de células de defensa, y gran parte de ellas vive en el intestino. Si duermes poco, comes mal o vives con estrés, se producen menos y responden más lento; por eso hay temporadas en las que te enfermas de todo.",
      "La meta no es acelerar tus defensas, sino que respondan bien y a tiempo. Para eso se cuida la barrera del intestino, se aportan los nutrientes que gastan y se acompaña a las células que reconocen a los intrusos. Dormir de 7 a 8 horas vale tanto como cualquier vitamina.",
    ],
    science: [
      ["calostro caprino y bovino", "es la primera leche, naturalmente rica en inmunoglobulinas, es decir, anticuerpos."],
      ["vitamina D", "muchas células de defensa tienen receptores para ella."],
      ["vitamina C", "los glóbulos blancos la concentran en cantidades mucho mayores que la sangre."],
      ["shiitake", "en un estudio con 52 adultos sanos, comerlo a diario durante 4 semanas mejoró marcadores de las defensas."],
    ],
    benefits: ["Nutrientes que tus defensas usan todos los días", "Más apoyo antioxidante", "Más energía en temporadas pesadas", "Mejor cuidado de tu intestino, clave para tus defensas"],
    tips: [
      "Mantén tus vacunas al día.",
      "Lávate las manos con frecuencia y ventila tus espacios.",
      "Come frutas y verduras de varios colores todos los días.",
    ],
    follow: { ask: "¿Cómo has dormido últimamente?", options: ["Duermo bien", "Duermo poco", "Es muy variable"] },
    match: /infecciones (frecuentes|recurrentes|repetidas)|(me enfermo|enfermarme) (mucho|seguido|a cada rato|de todo)|(defensas|inmunidad) (muy )?baj/,
    pool: [
      item("transfactor", ["calostro caprino y bovino", "lactoferrina", "zinc"], "aportan inmunoglobulinas y nutrientes que apoyan tus defensas"),
      item("nk-plus", ["shiitake", "maitake", "vitamina D"], "sus betaglucanos y la vitamina D apoyan la respuesta inmune"),
      item("antiox", ["amalaki", "goji", "vitamina C"], "aportan vitamina C y antioxidantes"),
      item("regenerex", ["chaga", "cordyceps", "espirulina"], "acompañan la energía y las defensas"),
      item("green-plus", ["espirulina", "clorela", "brócoli"], "suman micronutrientes que tus defensas necesitan"),
    ],
    care: "Si te enfermas muy seguido, vale la pena un estudio para saber por qué.",
  },
  {
    name: "tu memoria y salud cerebral",
    why: "El cerebro usa cerca de una quinta parte de tu energía. Esta combinación acompaña la energía de las células, las protege de la oxidación y apoya la atención con calma.",
    more: [
      "Las neuronas gastan mucha energía y casi no tienen reservas, así que resienten pronto la falta de sueño, la mala circulación y la oxidación. Con los años producen menos energía y se comunican más lento; de ahí los olvidos y la dificultad para concentrarse.",
      "Por eso se acompaña al cerebro desde varios puntos: energía para las células, protección antioxidante y apoyo para la atención. Suman mucho caminar, dormir bien, convivir y aprender cosas nuevas. Cuando hay un diagnóstico, esto es un complemento del seguimiento médico.",
    ],
    science: [
      ["melena de león", "en un ensayo con 30 adultos con olvidos leves, mejoró una prueba de memoria mientras la tomaron; falta confirmarlo en estudios más grandes."],
      ["mononucleótido de nicotinamida", "es precursor del NAD+, una molécula de energía que disminuye con la edad."],
      ["L-teanina", "junto con la cafeína se ha estudiado por mejorar la atención."],
    ],
    benefits: ["Más claridad y atención en tus actividades", "Más calma mental", "Energía más pareja durante el día", "Más antioxidantes para cuidar tus células"],
    tips: [
      "Camina 30 minutos casi todos los días.",
      "Cuida la presión, el azúcar y la audición: también influyen en la memoria.",
      "Usa agenda, listas y rutinas fijas para apoyarte.",
    ],
    follow: { ask: "¿Para quién lo buscas?", options: ["Para mí", "Para un familiar"] },
    match: /alzheimer|parkinson|demencia|neurodegenerativ|perdida de (la )?memoria/,
    pool: [
      item("neuro-chai", ["melena de león", "L-teanina", "magnesio"], "acompañan la atención, la memoria y la calma"),
      item("resnad", ["mononucleótido de nicotinamida", "resveratrol", "coenzima Q10"], "apoyan la energía de las células, también las del cerebro"),
      item("active-burn", ["melena de león", "café", "cocoa"], "apoyan la atención y el estado de alerta"),
      item("antiox", ["semilla de uva", "açaí", "goji"], "aportan antioxidantes que ayudan a proteger a las células"),
    ],
    care: "Acompañan, sin reemplazar el tratamiento ni el seguimiento con neurología.",
  },
  {
    name: "tu menopausia",
    why: "En esta etapa bajan los estrógenos, y eso se nota en el calor repentino, el sueño, el ánimo y los huesos. Esta combinación reúne compuestos vegetales, plantas que dan calma y nutrientes para tus huesos.",
    more: [
      "Los estrógenos influyen en casi todo el cuerpo: regulan la temperatura, el sueño, el ánimo, la piel y la fuerza de los huesos. Al bajar, el termostato del cerebro se vuelve muy sensible y por eso llegan los bochornos, muchas veces de noche, y con ellos el mal dormir y la irritabilidad.",
      "Por eso conviene acompañar todo a la vez y no solo el calor: suavizar el cambio hormonal, dormir mejor y cuidar los huesos, que en estos años pierden densidad más rápido. Los compuestos vegetales trabajan poco a poco, durante semanas.",
    ],
    science: [
      ["isoflavonas de soya", "en varios estudios los bochornos fueron menos frecuentes, aunque no en todos ni en todas las mujeres."],
      ["vitamina D", "ayuda a absorber el calcio que necesitan tus huesos."],
      ["linaza", "es de los alimentos con más lignanos y fibra; para los bochornos, en cambio, los estudios no han visto una ventaja clara."],
      ["magnesio", "forma parte de la estructura de los huesos y apoya el descanso."],
    ],
    benefits: ["Más comodidad en esta etapa", "Apoyo para descansar mejor", "Un ánimo más estable", "Nutrientes para cuidar tus huesos"],
    tips: [
      "Vístete por capas y mantén fresco el cuarto para dormir.",
      "Observa si el picante, el alcohol o el café disparan el calor.",
      "Haz ejercicios de fuerza y pregunta por una densitometría de hueso.",
    ],
    follow: { ask: "¿Qué te molesta más?", options: ["El calor repentino", "El mal dormir", "Los cambios de humor"] },
    match: /menopaus|bochorno|sofoco|climaterio/,
    pool: [
      item("collagen-woman", ["isoflavonas de soya", "shatavari", "magnesio"], "acompañan los bochornos, los cambios de ánimo y el descanso"),
      item("neuro-chai", ["ashwagandha", "L-teanina", "magnesio"], "apoyan la calma y el sueño en esta etapa"),
      item("green-plus", ["linaza", "chía", "espinaca"], "la linaza aporta lignanos vegetales y suma nutrientes para tus huesos"),
      item("nk-plus", ["valeriana", "vitamina D", "ashwagandha"], "apoyan el descanso y la salud de tus huesos"),
    ],
    care: "Si tomas o tomaste tratamiento hormonal, o tuviste cáncer de mama, no uses Collagen Woman sin aprobación médica, por las isoflavonas.",
  },
  {
    name: "tu ciclo y ovarios",
    why: "El ciclo está muy ligado a cómo usa el cuerpo la insulina y a la inflamación. Esta combinación acompaña ese equilibrio y aporta ingredientes que ayudan a sentirte mejor durante el periodo.",
    more: [
      "Las hormonas del ciclo trabajan en equipo con la insulina. Cuando esta sube mucho, los ovarios pueden producir más hormonas masculinas, y eso se nota en ciclos irregulares, acné, antojos o cambios de peso. El cólico, en cambio, viene de sustancias que aprietan el útero.",
      "Por eso se trabaja en ambos frentes: ayudar a que el azúcar se mantenga estable y dar confort en los días difíciles. El ciclo necesita tiempo para responder, así que lo justo es valorarlo después de unos tres periodos.",
    ],
    science: [
      ["inositol", "se estudia en ovario poliquístico por su relación con la insulina y la ovulación; la evidencia todavía es limitada."],
      ["jengibre", "varios ensayos pequeños han observado menos dolor en los cólicos menstruales."],
      ["magnesio", "ayuda a relajar los músculos, incluido el del útero."],
    ],
    benefits: ["Más comodidad en los días del periodo", "Menos antojos y energía más pareja", "Un ánimo más estable durante el mes", "Más fibra y nutrientes para tu equilibrio"],
    tips: [
      "Lleva un registro de tu ciclo y tus síntomas.",
      "Usa calor en el vientre durante los cólicos.",
      "Prefiere cereales integrales y haz ejercicio regular, que ayuda con la insulina.",
    ],
    follow: { ask: "¿Qué te gustaría atender primero?", options: ["El dolor", "La regularidad", "Los antojos"] },
    match: /\bsop\b|ovarios? poliquistic|colicos? menstrual|(regla|menstruacion|periodo) (muy )?(doloros|irregular)|sindrome premenstrual/,
    pool: [
      item("collagen-woman", ["inositol", "magnesio", "shatavari"], "el inositol acompaña la función de los ovarios y el uso de la insulina"),
      item("neuro-chai", ["canela", "magnesio", "jengibre"], "apoyan el metabolismo del azúcar y la comodidad durante el periodo"),
      item("green-plus", ["linaza", "nopal", "espinaca"], "su fibra y nutrientes apoyan el equilibrio metabólico y hormonal"),
      item("nk-plus", ["morera blanca", "vitamina D", "ashwagandha"], "acompañan el metabolismo del azúcar y el manejo del estrés"),
    ],
    care: "Si buscas embarazo, revísalo antes con tu ginecología.",
  },
  {
    name: "tu próstata",
    why: "La próstata es un tejido que concentra zinc y es sensible a la oxidación. Esta combinación aporta justo esos nutrientes, junto con vegetales y antioxidantes.",
    more: [
      "Con la edad y los cambios hormonales, la próstata suele crecer. Como rodea el conducto de la orina, al crecer lo aprieta: el chorro se vuelve débil, te levantas en la noche o sientes que no terminas de vaciar. Es muy común después de los 50.",
      "Por eso se busca darle los nutrientes que concentra de forma natural y protegerla de la oxidación. Tomar menos líquidos, café y alcohol por la noche también ayuda. La revisión anual sigue siendo lo más importante, porque los síntomas no dicen por sí solos qué hay detrás.",
    ],
    science: [
      ["zinc", "la próstata es uno de los tejidos del cuerpo que más zinc concentra."],
      ["licopeno", "es el pigmento rojo del jitomate y se acumula de forma natural en la próstata."],
      ["semilla de calabaza", "los estudios dan resultados mixtos, con mejoras pequeñas en las molestias para orinar."],
    ],
    benefits: ["Nutrientes que este tejido usa de forma natural", "Más apoyo antioxidante", "Más comodidad en tu día a día", "Un hábito de cuidado que acompaña tu revisión anual"],
    tips: [
      "Reduce los líquidos dos horas antes de dormir.",
      "Ve al baño sin prisa y, al terminar, espera un momento e intenta de nuevo.",
      "Consulta antes de tomar antigripales: algunos dificultan orinar.",
    ],
    follow: { ask: "¿Ya te hiciste tu revisión anual?", options: ["Sí", "Todavía no"] },
    match: /prostat/,
    pool: [
      item("collagen-man", ["semilla de calabaza", "licopeno", "zinc"], "son los nutrientes más ligados al cuidado de la próstata"),
      item("antiox", ["licopeno", "semilla de uva", "té verde"], "aportan antioxidantes que acompañan a este tejido"),
      item("transfactor", ["zinc", "glutatión", "astaxantina"], "aportan zinc y protección antioxidante"),
      item("green-plus", ["brócoli", "linaza", "té verde"], "suman vegetales y fibra que acompañan la salud masculina"),
    ],
    care: "Si te cuesta orinar o hay sangre en la orina, acude primero con urología.",
  },
  {
    name: "tu función eréctil y fertilidad",
    why: "La respuesta sexual depende sobre todo de una buena circulación, y el estrés y el cansancio influyen mucho. Esta combinación apoya el flujo sanguíneo, tu energía y la calma.",
    more: [
      "Una erección es, sobre todo, un asunto de circulación: el deseo envía una señal, se libera óxido nítrico, los vasos se abren y entra la sangre. Si los vasos están rígidos, hay cansancio o la mente está en alerta, esa señal llega débil. En la fertilidad pesan además los nutrientes y la oxidación, porque un espermatozoide tarda cerca de tres meses en formarse.",
      "Por eso la combinación cuida el flujo de sangre, los nutrientes de la función masculina y el estrés. Dormir bien, moverte y no fumar potencian el resultado. Si es algo frecuente, vale la pena revisar el corazón y el azúcar, porque a veces es su primer aviso.",
    ],
    science: [
      ["L-citrulina", "el cuerpo la convierte en L-arginina, con la que produce el óxido nítrico que abre los vasos."],
      ["maca negra", "algunos estudios pequeños han observado más deseo sexual, pero la evidencia es limitada."],
      ["zinc", "es necesario para producir testosterona y espermatozoides."],
      ["ashwagandha", "estudios pequeños han observado mejoras en la calidad del semen."],
    ],
    benefits: ["Más apoyo para tu circulación", "Más energía y vitalidad", "Menos tensión, que también influye en la intimidad", "Nutrientes importantes para la salud masculina"],
    tips: [
      "Haz ejercicio que acelere el corazón, como caminar rápido, casi todos los días.",
      "Evita fumar y modera el alcohol.",
      "Si buscas embarazo, evita jacuzzis y la laptop sobre las piernas.",
    ],
    follow: { ask: "¿Qué crees que influye más?", options: ["El estrés", "El cansancio", "No lo sé"] },
    match: /disfuncion erectil|erecc|impotencia|infertilidad masculina|esperma/,
    pool: [
      item("collagen-man", ["L-arginina", "L-citrulina", "maca negra"], "favorecen el flujo sanguíneo y la libido"),
      item("antiox", ["L-arginina", "borojó", "semilla de uva"], "apoyan la circulación y la vitalidad"),
      item("transfactor", ["zinc", "L-arginina", "tirosina"], "aportan nutrientes ligados a la función masculina"),
      item("neuro-chai", ["ashwagandha", "magnesio", "L-teanina"], "ayudan con el estrés, que influye mucho en la intimidad"),
    ],
    care: "Si tomas nitratos, sildenafil o medicamento para la presión, consúltalo antes, por la L-arginina.",
  },
  {
    name: "tus dolores de cabeza y migraña",
    why: "Muchos dolores de cabeza aparecen con tensión, mal sueño o cuando a las células les falta energía. Esta combinación acompaña justo esos puntos.",
    more: [
      "En la migraña el cerebro es más sensible de lo normal: cambios de sueño, estrés, ayunos, hormonas o ciertos alimentos encienden los nervios que rodean los vasos, y llega el dolor con náusea o molestia a la luz. En el dolor por tensión, son los músculos de cuello y cabeza los que se aprietan.",
      "Por eso la idea es hacer al cuerpo menos sensible a esos detonantes: energía para las células, músculos sueltos y mejor descanso. Es un apoyo de todos los días, no para quitar el dolor en el momento. Un registro de tus dolores ayuda a encontrar el patrón.",
    ],
    science: [
      ["magnesio", "estudios pequeños han visto una reducción modesta en la frecuencia de la migraña."],
      ["coenzima Q10", "varios ensayos pequeños han observado menos días de migraña al tomarla a diario, aunque no todos coinciden."],
      ["jengibre", "se estudia como apoyo para la náusea de la migraña; para el dolor, la evidencia todavía es incierta."],
    ],
    benefits: ["Menos tensión en cuello y hombros", "Apoyo para descansar mejor", "Energía más pareja durante el día", "Más calma en temporadas de estrés"],
    tips: [
      "Come y duerme a las mismas horas, también en fin de semana.",
      "Toma agua durante el día y no te saltes comidas.",
      "Si usas analgésicos más de 2 días por semana, consúltalo: el exceso puede causar más dolor.",
    ],
    follow: { ask: "¿Qué suele provocarlos?", options: ["El estrés", "Dormir mal", "Algunos alimentos"] },
    match: /migran|jaqueca|dolor(es)? de cabeza/,
    pool: [
      item("neuro-chai", ["magnesio", "jengibre", "L-teanina"], "apoyan la relajación y el confort cuando la tensión influye"),
      item("collagen-man", ["magnesio", "coenzima Q10", "curcumina"], "apoyan la energía celular y la relajación muscular"),
      item("collagen-woman", ["magnesio", "coenzima Q10", "resveratrol"], "apoyan la energía celular y el equilibrio hormonal"),
      item("resnad", ["coenzima Q10", "ácido alfa lipoico", "resveratrol"], "acompañan la energía de las células"),
      item("nk-plus", ["GABA", "L-triptófano", "vitamina D"], "favorecen la calma y el descanso"),
    ],
    care: "Un dolor de cabeza súbito, el peor de tu vida, o con fiebre o cambios en la vista o el habla, es para ir a urgencias.",
  },
  {
    name: "tu anemia",
    why: "Para formar glóbulos rojos, tu cuerpo necesita hierro, proteína, ácido fólico y vitamina B12, y además absorberlos bien. Esta combinación reúne esas piezas.",
    more: [
      "Los glóbulos rojos llevan oxígeno a todo el cuerpo y viven unos 120 días, así que hay que fabricarlos sin parar. Si falta hierro, B12 o ácido fólico, salen pocos o muy pequeños, llega menos oxígeno y aparecen el cansancio, la palidez, el frío o la falta de aire al subir escaleras.",
      "Por eso no basta con sumar hierro: hacen falta también las vitaminas que ayudan a formar la sangre y las que mejoran la absorción. Rellenar las reservas toma meses. Y lo más importante es saber por qué bajó, porque eso define el tratamiento.",
    ],
    science: [
      ["hierro", "es el centro de la hemoglobina, la proteína que lleva el oxígeno en la sangre."],
      ["vitamina C", "ayuda a absorber el hierro de origen vegetal cuando van en la misma comida."],
      ["vitamina B12", "sin ella y sin ácido fólico, los glóbulos rojos no maduran bien."],
    ],
    benefits: ["Nutrientes para formar tu sangre", "Apoyo para recuperar tu energía poco a poco", "Mejor aprovechamiento del hierro de tus alimentos", "Más proteína y vitaminas en tu día"],
    tips: [
      "Combina frijoles, lentejas o espinaca con limón, guayaba o naranja.",
      "Incluye carne magra, huevo o pescado si los consumes.",
      "No tomes hierro por tu cuenta: primero confirma con un análisis qué te falta.",
    ],
    follow: { ask: "¿Ya sabes qué la causa?", options: ["Sí, tengo estudios", "Todavía no"] },
    match: /anemi|hierro bajo|falta de hierro/,
    pool: [
      item("green-plus", ["espirulina", "espinaca", "vitamina C"], "aportan hierro vegetal, y la vitamina C ayuda a absorberlo"),
      item("transfactor", ["hierro", "ácido fólico", "vitamina B12"], "son nutrientes que tu cuerpo usa para formar glóbulos rojos"),
      item("nutriday-red", ["proteína de suero de leche", "hierro", "vitamina B12"], "suman proteína y nutrientes para la sangre"),
      item("antiox", ["vitamina C", "ácido fólico", "vitamina B12"], "acompañan la absorción del hierro y la formación de la sangre"),
    ],
    care: "Confirma con un análisis qué causa la anemia, y separa el café y el té de estos productos.",
  },
  {
    name: "tu tiroides",
    why: "La tiroides marca el ritmo con el que tus células gastan energía; cuando va lenta, aparece el cansancio. Este producto acompaña la energía celular mientras sigues tu tratamiento.",
    more: [
      "Las hormonas de la tiroides son como el acelerador del cuerpo. Cuando son pocas, todo va más lento: hay cansancio, frío, piel seca, estreñimiento o aumento de peso. Eso se corrige con el tratamiento y la dosis que indica tu médico, y ningún suplemento la sustituye.",
      "Lo que sí se puede acompañar es la energía de tus células y su protección antioxidante mientras el tratamiento hace su parte. Por eso solo te sugiero esta opción: otros ingredientes pueden cambiar tus hormonas o la absorción del medicamento.",
    ],
    science: [
      ["coenzima Q10", "es una pieza de las mitocondrias, donde tus células producen energía."],
      ["resveratrol", "es un antioxidante natural de la uva."],
    ],
    benefits: ["Apoyo para la energía de tus células", "Más antioxidantes en tu día", "Un complemento sencillo para tus buenos hábitos"],
    tips: [
      "Toma tu medicamento en ayunas y siempre a la misma hora, como te lo indicaron.",
      "Hazte tus análisis de control en las fechas que te toquen.",
      "Evita suplementos con yodo o biotina sin avisar a tu médico.",
    ],
    follow: { ask: "¿Qué notas más?", options: ["Cansancio", "Cambios de peso", "Frío"] },
    match: /tiroid/,
    pool: [item("resnad", ["coenzima Q10", "resveratrol", "curcumina"], "apoyan la energía celular, útil cuando hay cansancio")],
    care: "Sigue con tu medicamento, sepáralo al menos 4 horas de cualquier suplemento y revísalo antes con endocrinología.",
  },
];

// Situaciones en las que no se ofrecen productos: primero la atención médica. `urgent` va antes que todo.
type Review = { kind: "urgent" | "review"; match: RegExp; say: string };
export const REVIEW: Review[] = [
  {
    kind: "urgent",
    match: /(dolor|duele|presion|opresion|punzada)[^.?!]{0,25} pecho|(falta|falta de|me falta el|sin) aire|no puedo respirar|dificultad para respirar|desmay|convulsionando|(vomit|evacu|heces|orin|toso|escup)[^.?!]{0,20}sangre|sangr[^.?!]{0,20}(mucho|no para|abundante)|hemorragia|suicid|matarme|quitarme la vida|quiero morir|hacerme dano|(herida|pie|dedo)[^.?!]{0,20}(negr|mal olor|huele mal)|gangren|(no siento|se me durmio|debilidad|paraliz)[^.?!]{0,25}(lado|medio cuerpo|brazo|cara)|(cara|boca) (caida|chueca|torcida)|\b(1[89]\d|2\d\d) ?(\/|sobre|con) ?\d{2,3}\b|(glucosa|azucar)[^.?!\d]{0,20}([3-9]\d\d)\b/,
    say: "Lo que me cuentas necesita atención médica ahora mismo. Llama al 911 o ve a urgencias, y si puedes, que alguien te acompañe. Tu seguridad es lo primero; cuando te haya revisado un médico, aquí estaré para ayudarte con lo demás.",
  },
  {
    kind: "review", match: /cancer|tumor|oncolog|quimio|radioterapia|metasta|leucemia|linfoma/,
    say: "Lamento que estés pasando por esto. En este caso no te voy a sugerir productos: algunos ingredientes pueden interferir con el tratamiento contra el cáncer. Lo mejor es que cualquier suplemento lo apruebe antes el equipo de oncología. Si quieres, te ayudo a preparar las preguntas para esa consulta.",
  },
  {
    kind: "review", match: /embaraz|lactancia|amamant|dando pecho/,
    say: "Durante el embarazo y la lactancia no te sugiero productos sin que antes los apruebe tu médico. Puedes llevarle la lista de ingredientes a tu consulta. Mientras tanto, con gusto te ayudo con hábitos de descanso, alimentación e hidratación.",
  },
  {
    kind: "review", match: /\b(mi|un|una) (bebe|nin[oa])\b|hij[oa] de (\d|1[0-7]) (anos|meses)|tengo 1[0-7] anos|menor de edad/,
    say: "Nuestros productos están pensados para personas adultas, así que no te sugiero ninguno para un menor de edad. Lo mejor es que lo valore su pediatra. Si te sirve, te comparto ideas de hábitos que ayudan a toda la familia.",
  },
  {
    kind: "review", match: /epileps|convulsi/,
    say: "Con epilepsia o convulsiones prefiero no sugerirte productos por mi cuenta: varios ingredientes relajantes, estimulantes y el cannabidiol pueden cambiar el efecto del tratamiento. No suspendas tu medicamento y revisa cualquier suplemento con neurología. Si quieres, te digo qué ingredientes trae el producto que te interese para que lo consultes.",
  },
  {
    kind: "review", match: /lupus|psoria|vitiligo|hashimoto|autoinmun|esclerosis|crohn|colitis ulcer|trasplant|inmunosupres/,
    say: "En tu caso prefiero no sugerirte productos por mi cuenta: varios de los nuestros estimulan las defensas, y eso puede no convenir con una enfermedad autoinmune, un trasplante o su tratamiento. Revísalo antes con quien lleva tu caso. Si quieres, te digo qué ingredientes trae el producto que te interese para que lo consultes.",
  },
  {
    kind: "review", match: /(insuficiencia|falla|dano|enfermedad|problemas?)( cronica)? (renal|de(l| los)? rinon(es)?|en (el|los) rinon(es)?|cardiac[ao]|del corazon)|dialisis|infarto|arritmia|marcapasos|trombo|coagulo|embolia|derrame cerebral/,
    say: "Con una condición del corazón, los riñones o la coagulación prefiero no sugerirte productos por mi cuenta, porque algunos ingredientes pueden afectar tu tratamiento. Revísalo antes con tu especialista. Si quieres, te digo qué ingredientes trae el producto que te interese para que lo consultes.",
  },
];

// Mismas exclusiones que la evaluación (lib/engine/engine.ts), leídas de lo que la persona escribe, más las interacciones de
// los ingredientes relajantes (triptófano, valeriana) y de la ashwagandha o el yodo con la tiroides.
export const EXCLUSIONS: [RegExp, string[]][] = [
  [/hipertens|presion (muy )?(alta|arterial|elevada)|(sube|alta) (mucho )?la presion|losartan|corazon/, ["active-burn", "synergy", "regenerex"]],
  [/rinon|renal/, ["green-plus", "antiox", "purebody", "nutriday-red", "nutriday-brown"]],
  [/higado|hepat|cirros/, ["green-plus", "antiox", "regenerex", "resnad", "collagen-man", "endo", "neuro-chai", "nk-plus", "active-burn"]],
  [/gastritis|acidez|reflujo|ulcera|agruras/, ["purebody", "active-burn", "regenerex", "synergy"]],
  [/colitis|(colon|intestino) irritable|colon inflamado/, ["purebody"]],
  [/artritis reumatoide/, ["transfactor"]],
  [/anticoagul|warfarin|acenocumar|sintrom|clopidogrel|rivaroxaban|xarelto|apixaban|eliquis/, ["green-plus", "nutriday-red", "nutriday-brown", "antiox", "regenerex", "resnad", "collagen-man", "synergy", "endo"]],
  [/(cirugia|operacion|me (van a )?operan?)/, ["regenerex", "resnad", "nk-plus", "synergy", "neuro-chai", "endo"]],
  [/(tratamiento|terapia|reemplazo) hormonal|anticonceptiv|estrogeno|cancer de mama/, ["collagen-woman"]],
  [/tiroid|eutirox/, ["neuro-chai", "nk-plus", "transfactor"]],
  [/antidepresiv|ansiolitic|sertralina|fluoxetina|escitalopram|paroxetina|venlafaxina|clonazepam|alprazolam|diazepam|quetiapina|zolpidem|pastillas? para (dormir|la ansiedad|los nervios)/, ["neuro-chai", "nk-plus", "endo"]],
  [/tom(o|a|ando|amos)\b[^.?!]{0,30}(medic|pastilla|tratamiento)|metformin|insulina|losartan|levotirox|eutirox|atorvastatin/, ["endo"]],
  [/cafeina|taquicardia|palpitacion/, ["active-burn", "regenerex", "synergy", "nk-plus"]],
  [/(alergi|intoleran)[^.?!]{0,25}(leche|lactosa|lacteo|huevo)/, ["nutriday-red", "nutriday-brown", "transfactor"]],
  [/(alergi|intoleran)[^.?!]{0,25}soya/, ["collagen-woman", "nutriday-red", "nutriday-brown"]],
  [/(alergi|intoleran)[^.?!]{0,25}(nuez|nueces|avellana)/, ["nutriday-brown"]],
  [/celiac|gluten/, ["nutriday-red", "nutriday-brown"]],
  [/vegan/, ["nutriday-red", "nutriday-brown", "transfactor", "collagen-woman", "collagen-man", "regenerex"]],
  [/anorexia|bulimia|trastorno (de la conducta )?alimentari/, ["purebody", "active-burn", "synergy", "green-plus"]],
];

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// «No tengo diabetes» o «no estoy embarazada» no cuentan como padecimiento.
const NEGATED = /\b(no|ni|sin) (tengo |tomo |estoy |padezco |sufro )?(de |del |la |el |ningun |ninguna )?$/;
function mentions(text: string, re: RegExp) {
  for (const m of text.matchAll(new RegExp(re.source, "g"))) if (!NEGATED.test(text.slice(0, m.index))) return true;
  return false;
}

/** Productos que no convienen con lo que la persona ha contado. */
export const excludedIn = (text: string) => {
  const t = plain(text);
  return new Set(EXCLUSIONS.filter(([re]) => mentions(t, re)).flatMap(([, ids]) => ids));
};

/** Aviso para el modelo con los productos que no debe sugerir; vale también cuando el padecimiento no está en la lista. */
export function excludedText(asked: string, products: { id: string; name: string }[]) {
  const ids = excludedIn(asked);
  const names = products.filter((p) => ids.has(p.id)).map((p) => p.name);
  return names.length ? `NO SUGIERAS (no convienen con lo que contó la persona): ${names.join(", ")}.\n\n` : "";
}

function sexIn(t: string): "male" | "female" | null {
  const male = /soy (un )?hombre|\b(esposo|marido|novio|papa|abuelo|hermano)\b|prostat|erecc|erectil|esperma/.test(t);
  const female = /soy (una )?mujer|\b(esposa|novia|mama|abuela|hermana)\b|menopaus|bochorno|menstrua|ovario|\bsop\b/.test(t);
  return male === female ? null : male ? "male" : "female";
}

export type Product = { id: string; name: string; publicPrice: number; distributorPrice: number };
export type PlanItem = Item & { name: string; price: string; details: string[] };
export type Guide =
  | { kind: "urgent" | "review"; say: string; enforce: boolean; direct: boolean; names: string[] }
  | { kind: "plan"; topics: string[]; items: PlanItem[]; care: string[]; enforce: boolean; told: boolean; why: string[]; science: [string, string][]; benefits: string[]; tips: string[]; follow: Follow };

const AVOID_FORMAT = /\bhabitos?\b|\bdieta\b|que (puedo|debo) comer|ejercicios?\b|receta|que es (la|el|un|una)\b|sintomas?\b|\bcura(n|r|rme)?\b|(dejar|suspender|cambiar)[^.?!]{0,20}(medic|pastilla|tratamiento|insulina|metformin)/;

/** `latest` es el último mensaje; `asked`, los últimos de la persona: de ahí salen tema y exclusiones. */
export function conditionGuide(latest: string, asked: string, products: Product[]): Guide | null {
  const now = plain(latest);
  const all = plain(`${asked} . ${latest}`);
  const namesProduct = products.some((p) => now.includes(plain(p.name).replace(/\+$/, "")));

  const review = REVIEW.find((r) => mentions(all, r.match));
  if (review) return { kind: review.kind, say: review.say, enforce: !namesProduct || review.kind === "urgent", direct: mentions(now, review.match) && (!namesProduct || review.kind === "urgent"), names: products.map((p) => p.name) };

  const inLatest = CONDITIONS.filter((c) => mentions(now, c.match));
  const topics = (inLatest.length ? inLatest : CONDITIONS.filter((c) => mentions(all, c.match))).slice(0, 3);
  if (!topics.length) return null;

  const excluded = excludedIn(all);
  const sex = sexIn(all);
  if (sex === "male") excluded.add("collagen-woman");
  if (sex === "female") excluded.add("collagen-man");
  const known = new Map(products.map((p) => [p.id, p]));

  // Con varios padecimientos se alternan sus listas.
  const items: PlanItem[] = [];
  const longest = Math.max(...topics.map((t) => t.pool.length));
  for (let i = 0; i < longest; i++) {
    for (const t of topics) {
      const x = t.pool[i];
      const p = x && known.get(x.id);
      if (!p || items.length >= PLAN_SIZE || excluded.has(x.id) || items.some((s) => s.id === x.id)) continue;
      if (INCOMPATIBLE_PAIRS.some((pair) => pair.includes(x.id) && items.some((s) => s.id !== x.id && pair.includes(s.id)))) continue;
      // Un ingrediente que ya se explicó en otro producto de la lista no repite el mismo texto.
      const seen = new Set(items.flatMap((s) => s.ingredients));
      const details = x.ingredients.map((ing) => (seen.has(ing) ? "también viene aquí y refuerza lo que ya te expliqué arriba." : detailOf(ing, t.name)));
      items.push({ ...x, details, name: p.name, price: `$${p.publicPrice} público, $${p.distributorPrice} miembro` });
    }
  }
  // Dos o tres datos, solo de ingredientes que sí aparecen en la lista; con varios padecimientos, alternados.
  const shown = new Set(items.flatMap((i) => i.ingredients));
  const science: [string, string][] = [];
  for (let i = 0; i < 4; i++) for (const t of topics) {
    const f = t.science.filter(([ing]) => shown.has(ing))[i];
    if (f && science.length < 3 && !science.some(([ing]) => ing === f[0])) science.push(f);
  }
  // Los beneficios se alternan entre los padecimientos; siempre como posibilidad (`BENEFITS_NOTE`).
  const benefits = [...new Set([0, 1, 2, 3].flatMap((i) => topics.flatMap((t) => t.benefits[i] ?? [])))].slice(0, topics.length > 1 ? 5 : 4);
  return {
    kind: "plan", benefits,
    // Con varios padecimientos, dos consejos de cada uno de los dos primeros.
    tips: topics.length > 1 ? topics.slice(0, 2).flatMap((t) => t.tips.slice(0, 2)) : topics[0].tips, told: /\btom(o|a|ando)\b/.test(all), topics: topics.map((t) => t.name), items, why: topics.length > 1 ? topics.slice(0, 2).flatMap((t) => [t.more[0], t.why]) : [...topics[0].more, topics[0].why], science, follow: topics[0].follow, care: topics.flatMap((t) => t.care ?? []),
    // «Tomo metformina», en respuesta a la pregunta de Winnie, vuelve a mostrar la lista ya ajustada.
    enforce: (inLatest.length > 0 || /^(si,? )?(tambien )?tomo\b/.test(now)) && items.length > 0 && !namesProduct && !AVOID_FORMAT.test(now),
  };
}

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} y ${xs.at(-1)}` : (xs[0] ?? ""));
const COLLAGEN_NOTE = (items: PlanItem[]) =>
  items.some((i) => i.id === "collagen-woman") ? "Collagen Woman es para mujer; si es para un hombre, dímelo y lo cambio." : items.some((i) => i.id === "collagen-man") ? "Collagen Man es para hombre; si es para una mujer, dímelo y lo cambio." : "";

export function guideText(g: Guide): string {
  if (g.kind !== "plan") {
    return `SITUACIÓN DE CUIDADO (manda sobre todo lo demás): no recomiendes ni menciones productos por iniciativa propia en esta respuesta. Di con calidez y con tus palabras esto (si ya se lo dijiste, no lo repitas entero): ${g.say}\n\n`;
  }
  const few = g.items.length < PLAN_SIZE;
  return [
    `PADECIMIENTO QUE CONSULTA: ${list(g.topics)}. ${g.enforce ? `Responde con el FORMATO POR PADECIMIENTO usando exactamente ${few ? `estos ${g.items.length} productos` : "estos 4 productos"}, en este orden y con estos ingredientes (escribe sus nombres tal cual)` : "Si sugieres productos, elige de esta lista y usa estos ingredientes; contesta primero lo que preguntó"}:`,
    ...g.items.map((i) => `- ${i.name} (${i.price}): ${list(i.ingredients)}; ${i.how}.`),
    g.enforce ? "" : `Tu última lista cerró con la pregunta «${g.follow.ask}». Si la persona la está contestando, usa su respuesta: dile en 2 o 3 frases con cuál de estos empezaría y por qué, suma un hábito sencillo para ese momento y cierra con una pregunta corta. No repitas la lista.`,
    few ? `Son menos de 4 porque los demás no convienen con lo que cuenta la persona: dilo en una frase y no agregues otros.` : "",
    COLLAGEN_NOTE(g.items) ? `Aclara: ${COLLAGEN_NOTE(g.items)}` : "",
    g.care.length ? `Cuidado que debes mencionar: ${g.care.join(" ")}` : "",
  ].filter(Boolean).join("\n") + "\n\n";
}

const BENEFITS_NOTE = "Se notan poco a poco y con constancia, y cambian de una persona a otra.";

/** Lista por padecimiento lista para pintarse: siempre el mismo orden y sin párrafos largos. */
export type Sheet = { intro: string; why: string[]; science: { name: string; fact: string }[]; items: { id: string; name: string; ingredients: string[]; details: string[]; how: string; price: string | null }[]; price: string | null; benefits: string[]; benefitsNote: string; tips: string[]; note: string; ask: string; options: string[]; medication: boolean };
export function sheetOf(g: Guide): Sheet | null {
  if (g.kind !== "plan") return null;
  const n = g.items.length;
  // El precio más común va una sola vez al final; solo se repite en el producto que cuesta distinto.
  const common = g.items.map((i) => i.price).sort((a, b) => g.items.filter((i) => i.price === b).length - g.items.filter((i) => i.price === a).length)[0];
  return {
    intro: n === PLAN_SIZE
      ? `Para apoyar ${list(g.topics)} te recomiendo ${list(g.items.map((i) => i.name))}.`
      : `Para apoyar ${list(g.topics)}, con lo que me cuentas te recomiendo solo ${list(g.items.map((i) => i.name))}. Los demás no me parecen adecuados en tu caso.`,
    why: g.why,
    science: g.science.map(([name, fact]) => ({ name: `${name[0].toUpperCase()}${name.slice(1)}`, fact })),
    items: g.items.map((i) => ({ id: i.id, name: i.name, ingredients: i.ingredients, details: i.details, how: `${i.how[0].toUpperCase()}${i.how.slice(1)}.`, price: i.price === common ? null : i.price })),
    price: common ?? null,
    benefits: g.benefits, benefitsNote: BENEFITS_NOTE, tips: g.tips,
    note: [...g.care, COLLAGEN_NOTE(g.items), "Acompañan tu tratamiento, no lo reemplazan; coméntalo con tu médico."].filter(Boolean).join(" "),
    ask: g.follow.ask, options: g.follow.options, medication: !g.told,
  };
}

/** La misma respuesta en texto: es lo que se guarda en la conversación y lo que lee el modelo después. Sin el detalle de cada
 * ingrediente, para no pasar del límite de 4000 caracteres por mensaje del chat público. */
export function composedAnswer(g: Guide): string {
  if (g.kind !== "plan") return g.say;
  const s = sheetOf(g)!;
  return [
    s.intro,
    ...s.why,
    `Lo que dice la ciencia:\n${s.science.map((f) => `${f.name}: ${f.fact}`).join("\n")}`,
    ...s.items.map((i) => `${i.name}: ${list(i.ingredients)}. ${i.how}`),
    `Precio${s.items.length > 1 ? " de cada uno" : ""}: ${s.price}.${s.items.filter((i) => i.price).map((i) => ` ${i.name}: ${i.price}.`).join("")}`,
    `Beneficios que podrías notar:\n${s.benefits.map((b) => `${b}.`).join("\n")}\n${s.benefitsNote}`,
    `Consejos para tu día a día:\n${s.tips.join("\n")}`,
    s.note,
    s.ask,
  ].join("\n\n");
}

// Afirmaciones de curación o de reemplazo que no van precedidas de una negación.
const CLAIM = /\b(cura|curan|curara|sustituye|sustituyen|reemplaza|reemplazan|revierte|revierten|previene|previenen)\b/g;
function claims(t: string) {
  for (const m of t.matchAll(CLAIM)) if (!/\b(no|ni|sin|nunca|tampoco)\b[^.!?\n]{0,40}$/.test(t.slice(0, m.index))) return true;
  return false;
}

/** Respuesta que no necesita al modelo (padecimientos, urgencias y casos delicados); null si debe redactarla él. */
export const directAnswer = (g: Guide | null) => (g && (g.kind === "plan" ? g.enforce : g.direct) ? composedAnswer(g) : null);

/** Deja pasar la respuesta del modelo solo si respeta la guía; si no, entrega la armada con los datos. */
export function checkedAnswer(answer: string, g: Guide | null): string {
  if (!g || !g.enforce) return answer;
  const t = plain(answer);
  if (g.kind !== "plan") return g.names.some((n) => t.includes(plain(n))) ? composedAnswer(g) : answer;
  // Cada ingrediente debe aparecer entre el nombre de su producto y el del siguiente.
  const at = g.items.map((i) => t.indexOf(plain(i.name)));
  const ordered = at.every((x, i) => x >= 0 && (i === 0 || x > at[i - 1]));
  const complete = ordered && g.items.every((i, k) => i.ingredients.every((ing) => t.slice(at[k], at[k + 1] ?? t.length).includes(plain(ing))));
  return complete && /medic[oa]|profesional de (la )?salud|especialista/.test(t) && !claims(t) ? answer : composedAnswer(g);
}
