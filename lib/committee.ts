// Fichas del comité médico de WeNow (Dr. Pedro Santiago A. y Dra. Marisol Huitrón, PDF recibido el 2026-12-23). Son la base de lo que Winnie
// responde por tema de salud. Solo las usa Winnie: no cambian el catálogo, el motor ni las tarjetas del resultado.
//
// Se omitió a propósito lo que podría llevar a alguien a dejar un tratamiento o a retrasar una urgencia: cáncer, tumores y
// metástasis, gangrena, insuficiencia cardiaca, daño renal y trombosis o coágulos. La evaluación tampoco sugiere productos
// con cáncer activo. «Depresión» y «Alzheimer/Parkinson» quedaron como ánimo y salud cerebral. BLOOM está descontinuado.

export type CommitteeSheet = { benefits: string[]; ingredients: string[] };

const PROTEIN: CommitteeSheet = {
  benefits: [
    "alimento funcional con proteína, 13 vitaminas y minerales", "ideal para reemplazar un alimento del día", "construcción y reparación muscular", "aumento de masa muscular",
    "rendimiento deportivo", "regulación del azúcar en sangre", "reduce marcadores de inflamación", "saciedad temprana y control de peso", "reduce grasas en sangre",
    "fortalece los huesos", "fortalece el sistema inmunológico", "reparación de tejidos y cicatrización", "energía para el cerebro",
  ],
  ingredients: ["proteína de suero de leche", "hierro", "vitamina B12", "aminoácidos esenciales (leucina, lisina, valina, isoleucina, triptófano)", "fibra de avena", "fibra de soya", "goma guar", "cromo", "calcio", "vitamina D", "zinc"],
};

export const COMMITTEE: Record<string, CommitteeSheet> = {
  transfactor: {
    benefits: ["antioxidante", "regula el sistema inmunológico y la actividad de las células NK", "estimula huesos, músculos, nervios y cartílagos", "mantiene los niveles de glucosa", "ánimo, claridad y agudeza mental", "cicatrización de heridas", "antienvejecimiento", "masa muscular sana", "salud de la próstata", "cuida el corazón", "neuroprotector", "apoyo en anemias", "función del hígado y los pulmones", "apoya la presión arterial", "función eréctil"],
    ingredients: ["calostro caprino y bovino", "lactoferrina", "L-cisteína", "yema de huevo", "superóxido dismutasa", "glutatión", "L-arginina", "tirosina", "astaxantina", "hierro", "zinc", "ácido fólico", "vitamina B12"],
  },
  resnad: {
    benefits: ["antienvejecimiento de la piel", "aprovechamiento de precursores de NAD", "función renal", "concentración y longevidad", "energía celular", "función cardiovascular", "función metabólica", "potente antioxidante", "reduce el envejecimiento celular y el acortamiento de telómeros", "neuroprotector", "circulación", "función de la tiroides"],
    ingredients: ["ácido alfa lipoico", "mononucleótido de nicotinamida (NMN)", "resveratrol", "curcumina", "coenzima Q10", "piperina", "verbascósido"],
  },
  "nk-plus": {
    benefits: ["fortalece el sistema inmunológico y las células NK", "salud cardiovascular", "salud cerebral", "antioxidante", "revitalizante", "protege el hígado", "regulador hormonal", "antiviral", "reduce el colesterol", "fertilidad masculina", "regula la glucosa", "regula la presión arterial", "antiinflamatorio", "adaptógeno", "salud ósea", "calma la ansiedad", "alivio de molestias", "control de peso"],
    ingredients: ["shiitake", "maitake", "té verde", "guanábana", "valeriana", "ashwagandha", "GABA", "L-triptófano", "vitamina D", "morera blanca (Morus alba)"],
  },
  purebody: {
    benefits: ["fortalece las defensas", "producción de colágeno", "salud de piel, huesos, dientes, tendones y vasos sanguíneos", "apoyo en anemia", "reduce arrugas y manchas", "cicatrización", "salud del corazón", "apoyo en presión arterial alta", "reduce el colesterol", "regula el tránsito intestinal y el estreñimiento", "digestión de las grasas", "depuración del hígado", "regula los niveles de azúcar", "función renal", "energía y menos fatiga", "rendimiento deportivo", "función cerebral", "salud ósea", "contracción muscular", "equilibrio hormonal", "antiparasitario", "quema de grasa y control de peso", "vías respiratorias", "diurético"],
    ingredients: ["mango africano", "alcachofa", "L-carnitina", "hoja de tejocote", "semilla de papaya", "calcio", "vitamina C"],
  },
  "active-burn": {
    benefits: ["antioxidante", "energía y concentración", "salud cerebral, memoria y sistema nervioso", "combate la fatiga", "estado de ánimo", "salud cardiovascular", "ayuda a controlar los niveles de azúcar", "microbiota y salud digestiva", "antiinflamatorio", "antiviral", "saciedad temprana, quema de grasa y control de peso", "salud ósea y absorción de calcio"],
    ingredients: ["café", "ganoderma (reishi)", "chaga", "shiitake", "maitake", "melena de león", "L-carnitina", "mango africano", "cetonas de frambuesa", "cocoa", "canela"],
  },
  "green-plus": {
    benefits: ["diurético y eliminación de toxinas", "digestión, estreñimiento, flora intestinal y prebiótico", "potente antioxidante", "sistema inmunológico", "salud cardiovascular", "molestias menstruales", "protección ocular", "reduce grasas, colesterol LDL y triglicéridos, y apoya el colesterol HDL", "antiinflamatorio", "dolor articular y artritis", "neuroprotector", "saciedad y control de peso", "estado de ánimo", "regula la glucosa", "regula la presión arterial", "energía sostenida", "piel y cabello", "deportistas y recuperación de la fatiga", "apoyo en anemia", "protege el hígado", "gastritis", "salud ósea", "equilibrio hormonal en la menopausia", "cicatrización"],
    ingredients: ["nopal", "chía", "linaza", "ciruela", "espirulina", "clorela", "clorofila", "perejil", "apio", "piña", "noni", "goji", "brócoli", "espinaca", "hierba de cebada", "té verde", "vitamina C"],
  },
  "nutriday-brown": PROTEIN,
  "nutriday-red": PROTEIN,
  regenerex: {
    benefits: ["energía física y recuperación muscular", "neuroprotección, claridad mental y función cognitiva", "defensa antioxidante y antiinflamatoria", "reparación de tejidos", "salud osteoarticular", "piel, cabello y uñas", "concentración", "cuida el corazón", "salud digestiva", "estado de ánimo", "regula los niveles de glucosa", "apoyo en anemia", "regula la presión alta", "rinitis alérgica", "antienvejecimiento", "función sexual", "adaptógeno", "reduce grasas y colesterol"],
    ingredients: ["café", "curcumina", "resveratrol", "ganoderma (reishi)", "açaí", "chaga", "espirulina", "cordyceps", "shiitake", "maitake", "cacao", "canela"],
  },
  "neuro-chai": {
    benefits: ["sueño reparador y ciclo sueño-vigilia", "reduce el estrés, propiedades calmantes", "síntomas de ansiedad y ánimo bajo", "relajante muscular", "dolor de cabeza y migrañas", "memoria, aprendizaje, atención y función cerebral", "digestión, acidez y estreñimiento", "reduce el apetito, control de peso", "reduce el colesterol", "control del azúcar en la sangre", "recuperación después del ejercicio, masa muscular y fuerza", "fertilidad masculina", "síntomas de la menopausia", "ovulación en síndrome de ovario poliquístico", "sistema inmunológico", "antiviral y antibacteriano", "salud respiratoria", "protección del hígado", "salud cardiovascular", "salud ósea", "adaptógeno"],
    ingredients: ["citrato y glicinato de magnesio", "L-triptófano", "ashwagandha", "valeriana", "L-teanina", "GABA", "toronjil", "canela", "jengibre", "cardamomo", "inulina de agave", "melena de león", "ganoderma (reishi)", "cola de pavo"],
  },
  antiox: {
    benefits: ["antibacteriano, antiviral y antifúngico", "aumenta las defensas", "sistema nervioso y salud cerebral", "metabolismo del hígado", "antiinflamatorio y antialérgico", "envejecimiento celular", "función muscular", "apoyo en hipertensión", "disminuye grasas y colesterol", "saciedad y control de peso", "digestión", "salud cardiovascular", "piel", "salud ocular", "energía y vitalidad", "regulación del azúcar en sangre", "potencial afrodisíaco"],
    ingredients: ["mangostán", "noni", "goji", "açaí", "amalaki", "borojó", "semilla de uva", "licopeno", "betacaroteno", "L-arginina", "té verde", "vitamina C", "ácido fólico", "vitamina B12"],
  },
  "collagen-woman": {
    benefits: ["piel, cabello, uñas, tendones, ligamentos y huesos", "función hormonal, síndrome premenstrual y ovario poliquístico", "síntomas de la menopausia (sofocos, sudoración, insomnio, cambios de ánimo)", "salud ósea", "flora intestinal", "tracto urinario", "sistema inmunológico y salud pulmonar", "fertilidad, libido y función sexual", "salud ocular", "rendimiento físico y energía", "cicatrización", "concentración y memoria", "salud cardiovascular", "control de la glucosa en sangre", "relajación y calidad del sueño", "antiinflamatorio"],
    ingredients: ["colágeno tipo I y III", "colágeno marino", "ácido hialurónico", "inositol", "shatavari", "isoflavonas de soya", "biotina", "magnesio", "coenzima Q10", "resveratrol", "granada", "probiótico Lactobacillus rhamnosus", "astaxantina"],
  },
  "collagen-man": {
    benefits: ["piel, huesos, tendones, cartílagos y cabello", "articulaciones: dolor, inflamación y desgaste del cartílago", "cicatrización", "absorción de calcio y hierro", "antioxidante", "salud del corazón", "vista", "fatiga y cansancio", "calidad del sueño", "salud mental", "migrañas", "regula la presión arterial", "fertilidad masculina y calidad del semen", "dolor muscular", "óxido nítrico y flujo sanguíneo", "función eréctil y libido", "función cerebral y memoria a corto plazo", "apoyo metabólico relacionado con el azúcar", "digestión de grasas", "adaptógeno"],
    ingredients: ["colágeno tipo I y II", "ácido hialurónico", "L-arginina", "L-citrulina", "maca negra", "shilajit", "ginseng coreano", "tribulus", "curcumina", "semilla de calabaza", "licopeno", "coenzima Q10", "zinc", "selenio", "magnesio"],
  },
  synergy: {
    benefits: ["energía y menos cansancio", "enfoque, claridad mental y concentración", "metabolismo y control de peso", "sistema inmunológico", "resistencia física y rendimiento", "antioxidante y protección celular", "digestión y bienestar intestinal", "equilibrio hormonal y bienestar emocional", "salud cardiovascular y circulación", "reduce la inflamación"],
    ingredients: ["guaraná", "ginseng", "té verde", "damiana", "jengibre", "complejo B", "moringa", "schisandra", "kiwi", "semilla de uva"],
  },
};

// Temas frecuentes: qué productos convienen primero y por qué ingredientes. `care` es el único cuidado que Winnie menciona en
// ese tema, y solo si la persona dice que tiene el padecimiento o que toma tratamiento.
type Topic = { name: string; match: RegExp; products: [id: string, why: string][]; care?: string };

export const TOPICS: Topic[] = [
  {
    name: "azúcar en sangre y diabetes", match: /diabet|glucos|glicem|glucem|azucar|insulin|metformin/,
    products: [["green-plus", "nopal, chía y linaza: su fibra hace más lenta la absorción del azúcar"], ["nk-plus", "morera blanca y maitake"], ["neuro-chai", "canela, magnesio e inulina de agave"], ["resnad", "ácido alfa lipoico y resveratrol"]],
    care: "seguir con su medicamento y medir su glucosa al empezar, porque los efectos se pueden sumar y bajarla de más",
  },
  {
    name: "presión arterial", match: /presion (alta|arterial)|hipertens|losartan|\bpresion\b/,
    products: [["antiox", "semilla de uva, L-arginina y licopeno"], ["purebody", "hoja de tejocote"], ["collagen-man", "L-arginina y L-citrulina, que favorecen el óxido nítrico"], ["green-plus", "apio, linaza y potasio"]],
    care: "seguir con su medicamento y vigilar su presión; los productos con cafeína (Active Burn+, RegeneREX y Synergy) no son los primeros a elegir",
  },
  { name: "colesterol y triglicéridos", match: /colesterol|triglicerid|grasas? en (la )?sangre/, products: [["green-plus", "chía, linaza y nopal"], ["purebody", "alcachofa y tejocote"], ["antiox", "semilla de uva y amalaki"], ["nk-plus", "shiitake y té verde"]] },
  { name: "sueño y descanso", match: /insomni|dormir|duermo|sueno|desvel|descans/, products: [["neuro-chai", "magnesio, L-triptófano, valeriana, L-teanina y GABA"], ["nk-plus", "valeriana, GABA y L-triptófano"], ["endo", "cannabidiol"]], care: "no combinarlos por su cuenta con pastillas para dormir o para la ansiedad, porque dan más sueño" },
  { name: "estrés, ansiedad y ánimo", match: /estres|ansiedad|ansios|nervios|depres|animo|triste/, products: [["neuro-chai", "ashwagandha, L-teanina, GABA y toronjil"], ["nk-plus", "ashwagandha, GABA y valeriana"], ["endo", "cannabidiol"]], care: "no dejar su tratamiento y avisar a quien se lo indicó antes de combinarlo, porque el L-triptófano y los relajantes pueden sumarse a antidepresivos y ansiolíticos" },
  { name: "articulaciones, artritis y dolor", match: /articula|artritis|artrosis|rodilla|reuma|\bdolor(es)? (de|en) (la |las |el |los )?(espalda|huesos?|manos?|cintura)|cartilago/, products: [["collagen-man", "colágeno tipo II, ácido hialurónico y curcumina"], ["collagen-woman", "colágeno, ácido hialurónico y magnesio"], ["regenerex", "curcumina y resveratrol"], ["green-plus", "piña, linaza y espirulina"]], care: "si toma anticoagulantes, consultarlo antes, por la curcumina" },
  { name: "digestión, colitis, gastritis y estreñimiento", match: /digest|colitis|gastritis|estren|acidez|intestin|inflamacion (del |de )?(estomago|abdom)|panza|reflujo/, products: [["green-plus", "nopal, ciruela, linaza y chía"], ["neuro-chai", "jengibre, cardamomo e inulina"], ["purebody", "alcachofa y semilla de papaya"]] },
  { name: "hígado", match: /higado|hepat/, products: [["purebody", "alcachofa"], ["transfactor", "glutatión y L-cisteína"]], care: "revisarlo con quien lleva su caso si tiene el hígado enfermo o graso" },
  { name: "defensas", match: /defensa|inmun|gripe|gripa|resfri/, products: [["transfactor", "calostro y lactoferrina"], ["nk-plus", "shiitake, maitake y vitamina D"], ["antiox", "goji, amalaki y vitamina C"]], care: "si tiene un trasplante, una enfermedad autoinmune o toma inmunosupresores, consultarlo antes" },
  { name: "peso y apetito", match: /bajar de peso|adelgaz|obesid|sobrepeso|apetito|\bkilos?\b|quemar? grasa/, products: [["active-burn", "café, L-carnitina, mango africano y cetonas de frambuesa"], ["purebody", "mango africano, L-carnitina y alcachofa"], ["nutriday-red", "proteína y fibra que dan saciedad"]] },
  { name: "energía y cansancio", match: /energia|cansan|cansad|fatiga|agotad/, products: [["synergy", "guaraná, ginseng y complejo B"], ["resnad", "NMN y coenzima Q10"], ["regenerex", "café y cordyceps"]] },
  { name: "memoria y enfoque", match: /memoria|concentra|enfoque|alzheimer|parkinson|cerebr|demencia/, products: [["neuro-chai", "melena de león y L-teanina"], ["active-burn", "melena de león"], ["synergy", "ginseng y schisandra"], ["resnad", "NMN, resveratrol y curcumina"]], care: "acompañan la salud del cerebro sin reemplazar su tratamiento" },
  { name: "menopausia, periodo y ovario poliquístico", match: /menopaus|bochorn|sofoco|menstrua|\bsop\b|ovario|hormon|premenstrual/, products: [["collagen-woman", "inositol, shatavari, isoflavonas de soya y magnesio"], ["neuro-chai", "ashwagandha y magnesio"], ["green-plus", "linaza"]], care: "si tomó o toma tratamiento hormonal, consultarlo antes, por las isoflavonas" },
  { name: "salud masculina", match: /erecc|erectil|prostata|esperma|libido|testosterona/, products: [["collagen-man", "L-arginina, L-citrulina, maca negra, semilla de calabaza y licopeno"], ["transfactor", "zinc y L-arginina"], ["antiox", "borojó y licopeno"]], care: "si toma nitratos o medicamento para la presión, consultarlo antes, por la L-arginina" },
  { name: "piel, cabello y uñas", match: /\bpiel|cabello|unas\b|arruga|flacidez|caida del (pelo|cabello)/, products: [["collagen-woman", "colágeno, ácido hialurónico y biotina"], ["collagen-man", "colágeno, ácido hialurónico y zinc"], ["antiox", "açaí, semilla de uva y vitamina C"]] },
  { name: "dolor de cabeza y migraña", match: /migran|dolor(es)? de cabeza|jaqueca/, products: [["neuro-chai", "magnesio, jengibre y L-teanina"], ["collagen-man", "magnesio y coenzima Q10"]] },
  { name: "anemia", match: /anemi|hierro/, products: [["green-plus", "espirulina, espinaca y vitamina C"], ["transfactor", "hierro, ácido fólico, vitamina B12 y lactoferrina"]], care: "confirmar con un análisis qué causa la anemia" },
  { name: "tiroides", match: /tiroid/, products: [["resnad", "coenzima Q10 y ácido alfa lipoico"]], care: "seguir con su medicamento y consultar antes de tomar ashwagandha (Neuro CHAI, NK+) o yodo (TransFactor), que pueden mover sus niveles" },
];

const plain = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const topicsIn = (text: string) => {
  const t = plain(text);
  return TOPICS.filter((x) => x.match.test(t));
};

export function committeeText(productId: string) {
  const s = COMMITTEE[productId];
  return s ? `Beneficios según el comité médico: ${s.benefits.join("; ")}.\nIngredientes que destaca el comité: ${s.ingredients.join(", ")}.` : null;
}

// Guía para el modelo con los temas que la persona mencionó; vacía si no mencionó ninguno.
export function topicsText(text: string, names: Record<string, string>) {
  const found = topicsIn(text).slice(-3);
  if (!found.length) return "";
  return `TEMAS QUE MENCIONÓ (parte de aquí para responder; los productos van en orden):\n${found
    .map((t) => `- ${t.name}: ${t.products.filter(([id]) => names[id]).map(([id, why]) => `${names[id]} (${why})`).join("; ")}.${t.care ? ` Cuidado si tiene el padecimiento o toma tratamiento: ${t.care}.` : ""}`)
    .join("\n")}\n\n`;
}
