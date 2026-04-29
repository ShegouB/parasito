// ============================================
// Générateur de questions via Claude API (Free tier)
// Anthropic offre $5 de crédits gratuits à l'inscription
// ============================================

import Anthropic from '@anthropic-ai/sdk'
import { QuizQuestion, Level } from '@/types'
import { fetchPubMedContext } from './pubmed'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const LEVEL_CONFIG = {
  debutant: {
    label: 'Débutant (Licence L1-L2)',
    duration: 1800, // 30 min
    description: 'morphologie des parasites, cycles biologiques de base, identification microscopique simple, techniques de prélèvement',
    complexity: 'Questions directes avec 4 choix dont 1 seul correct. Vocabulaire accessible niveau L1.',
  },
  intermediaire: {
    label: 'Intermédiaire (Licence L3)',
    duration: 1500, // 25 min
    description: 'physiopathologie, diagnostic différentiel, techniques d\'analyses biologiques (Kato-Katz, Ritchie, Baermann), interprétation de résultats simples',
    complexity: 'Questions avec des pièges subtils. Peut inclure des données chiffrées ou des cas cliniques courts.',
  },
  avance: {
    label: 'Avancé (Master / Concours)',
    duration: 1200, // 20 min
    description: 'cas cliniques complexes, résistances aux antiparasitaires, immunologie parasitaire, biologie moléculaire (PCR, ELISA), épidémiologie',
    complexity: 'Cas cliniques avec plusieurs données. Nécessite de synthétiser des informations. Niveau concours professionnel.',
  }
}

const CATEGORIES = [
  'Protozoaires sanguins (Plasmodium, Trypanosomes)',
  'Protozoaires intestinaux (Amibes, Giardia, Cryptosporidium)',
  'Protozoaires tissulaires (Toxoplasme, Leishmania)',
  'Nématodes intestinaux (Ascaris, Ankylostomes, Oxyures)',
  'Nématodes tissulaires (Filaires, Trichinella)',
  'Trématodes (Schistosomes, Douves)',
  'Cestodes (Ténia, Echinocoque)',
  'Techniques de diagnostic parasitologique',
  'Traitement et pharmacologie antiparasitaire',
  'Épidémiologie et prévention parasitaire'
]

export async function generateQuestions(
  level: Level,
  count: number = 10,
  usedQuestionIds: string[] = []
): Promise<QuizQuestion[]> {
  const config = LEVEL_CONFIG[level]
  const pubmedContext = await fetchPubMedContext(level)
  
  // Sélectionner des catégories aléatoires
  const shuffled = [...CATEGORIES].sort(() => Math.random() - 0.5)
  const selectedCategories = shuffled.slice(0, Math.min(count, CATEGORIES.length))

  const prompt = `Tu es un expert en parasitologie médicale et analyses biomédicales, spécialisé dans la création de questions d'examen de niveau ${config.label}.

CONTEXTE SCIENTIFIQUE RÉCENT:
${pubmedContext}

INSTRUCTIONS:
- Génère exactement ${count} questions QCM de niveau: ${config.description}
- Complexité: ${config.complexity}
- Couvre ces catégories (une question par catégorie minimum): ${selectedCategories.join(', ')}
- Les questions doivent être DIFFÉRENTES et ne jamais se répéter
- Adapte au contexte africain (Bénin, maladies tropicales) quand pertinent
- Inclus des données chiffrées réalistes (durée cycles, sensibilité tests, etc.)

FORMAT DE RÉPONSE (JSON strict, aucun autre texte):
{
  "questions": [
    {
      "question": "Texte de la question complète?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Explication détaillée de 2-3 phrases justifiant la bonne réponse et pourquoi les autres sont fausses.",
      "category": "Catégorie de la question"
    }
  ]
}

IMPORTANT: Réponds UNIQUEMENT avec le JSON. Pas d'introduction, pas de conclusion.`

  try {
    const response = await client.messages.create({
      model: 'claude-haiku-20240307', // Modèle le moins cher (gratuit avec credits)
      max_tokens: 4000,
      messages: [{ role: 'user', content: prompt }]
    })

    const content = response.content[0]
    if (content.type !== 'text') throw new Error('Unexpected response type')

    // Extraire le JSON
    const jsonMatch = content.text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) throw new Error('No JSON found in response')

    const parsed = JSON.parse(jsonMatch[0])
    const questions: QuizQuestion[] = parsed.questions.map((q: any, i: number) => ({
      id: `q_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 9)}`,
      question: q.question,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      category: q.category,
      source: 'Claude AI + PubMed',
      level,
    }))

    return questions.slice(0, count)
  } catch (error) {
    console.error('AI generation failed, using fallback:', error)
    return getFallbackQuestions(level, count)
  }
}

// ============================================
// QUESTIONS DE SECOURS (si API indisponible)
// Base de données locale complète
// ============================================
function getFallbackQuestions(level: Level, count: number): QuizQuestion[] {
  const allQuestions = FALLBACK_DB[level]
  const shuffled = [...allQuestions].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map((q, i) => ({
    ...q,
    id: `fallback_${Date.now()}_${i}`,
    level,
    source: 'Base locale'
  }))
}

const FALLBACK_DB: Record<Level, Omit<QuizQuestion, 'id' | 'level' | 'source'>[]> = {
  debutant: [
    {
      question: "Quel est l'agent responsable du paludisme à fièvre tierce maligne ?",
      options: ["Plasmodium vivax", "Plasmodium falciparum", "Plasmodium malariae", "Plasmodium ovale"],
      correctIndex: 1,
      explanation: "Plasmodium falciparum est responsable du paludisme le plus grave (fièvre tierce maligne). Son cycle érythrocytaire dure 48h. Il est responsable du neuropaludisme et du paludisme grave.",
      category: "Protozoaires sanguins"
    },
    {
      question: "Quelle est la forme infestante d'Entamoeba histolytica pour l'homme ?",
      options: ["Le trophozoïte", "Le kyste mature à 4 noyaux", "Le kyste immature à 1 noyau", "Le précyste"],
      correctIndex: 1,
      explanation: "La forme infestante est le kyste mûr à 4 noyaux. Il résiste dans le milieu extérieur et contamine l'eau et les aliments. Le trophozoïte est la forme végétative pathogène mais fragile.",
      category: "Protozoaires intestinaux"
    },
    {
      question: "Quel vecteur transmet le Plasmodium à l'homme ?",
      options: ["Culex femelle", "Anopheles femelle", "Aedes femelle", "Glossina femelle"],
      correctIndex: 1,
      explanation: "Anopheles femelle est le vecteur du paludisme. La femelle pique la nuit et injecte les sporozoïtes dans le sang. Culex transmet la filariose, Aedes la dengue et la fièvre jaune, Glossina la trypanosomiase.",
      category: "Protozoaires sanguins"
    },
    {
      question: "Quelle technique de coloration est utilisée pour identifier les parasites du paludisme sur frottis sanguin ?",
      options: ["Coloration de Gram", "Coloration de Giemsa", "Coloration de Ziehl-Neelsen", "Coloration de Grocott"],
      correctIndex: 1,
      explanation: "La coloration de Giemsa est la référence pour identifier les plasmodiums sur frottis mince ou goutte épaisse. Elle colore le noyau en rouge et le cytoplasme en bleu, permettant de distinguer les espèces.",
      category: "Techniques de diagnostic"
    },
    {
      question: "Les œufs de Taenia saginata et Taenia solium sont morphologiquement :",
      options: ["Très différents et facilement distinguables", "Identiques, indiscernables", "Différents par leur taille uniquement", "Différents par leur couleur"],
      correctIndex: 1,
      explanation: "Les œufs de T. saginata et T. solium sont morphologiquement identiques (onkosphère entourée d'une coque striée brune). Seul l'examen du scolex ou des anneaux gravides permet de différencier les deux espèces.",
      category: "Cestodes"
    },
    {
      question: "Quelle est la durée du cycle érythrocytaire de Plasmodium falciparum ?",
      options: ["24 heures", "48 heures", "72 heures", "36 heures"],
      correctIndex: 1,
      explanation: "Le cycle érythrocytaire de P. falciparum dure 48h, d'où la fièvre tierce (fièvre tous les 2 jours). P. malariae a un cycle de 72h (fièvre quarte) et P. vivax/ovale de 48h également.",
      category: "Protozoaires sanguins"
    },
    {
      question: "L'examen parasitologique des selles doit être réalisé de préférence :",
      options: ["Sur des selles conservées 48h", "Sur des selles fraîches émises depuis moins de 2h", "Sur des selles congelées", "Sur des selles prélevées après lavement intestinal"],
      correctIndex: 1,
      explanation: "Les selles doivent être fraîches (moins de 2h) pour observer les formes végétatives (trophozoïtes) qui se détruisent rapidement. Les selles conservées ne permettent d'observer que les formes kystiques et les œufs.",
      category: "Techniques de diagnostic"
    },
    {
      question: "Quelle est la localisation préférentielle des trophozoïtes d'Entamoeba histolytica dans l'intestin ?",
      options: ["Intestin grêle proximal", "Côlon (caecum et côlon ascendant)", "Rectum uniquement", "Estomac"],
      correctIndex: 1,
      explanation: "E. histolytica colonise préférentiellement le caecum et le côlon ascendant. Les trophozoïtes envahissent la muqueuse et créent des ulcérations en bouton de chemise caractéristiques de l'amibiase intestinale.",
      category: "Protozoaires intestinaux"
    },
    {
      question: "Quel est l'hôte définitif de Toxoplasma gondii ?",
      options: ["L'homme", "Le chien", "Le chat et les félidés", "Le porc"],
      correctIndex: 2,
      explanation: "Les félidés (chat domestique et sauvages) sont les hôtes définitifs de T. gondii car ils permettent la reproduction sexuée du parasite. L'homme et les autres mammifères sont des hôtes intermédiaires.",
      category: "Protozoaires tissulaires"
    },
    {
      question: "La transmission du paludisme par transfusion sanguine peut-elle survenir ?",
      options: ["Non, impossible", "Oui, transmission possible", "Seulement pour P. vivax", "Seulement pour P. malariae"],
      correctIndex: 1,
      explanation: "Oui, la transmission par transfusion est possible car les hématies parasitées sont présentes dans le sang. C'est le seul mode de transmission ne nécessitant pas de vecteur. Également possible par voie materno-fœtale (paludisme congénital).",
      category: "Protozoaires sanguins"
    },
    {
      question: "Quel parasite est responsable de la bilharziose intestinale en Afrique sub-saharienne ?",
      options: ["Schistosoma haematobium", "Schistosoma mansoni", "Schistosoma japonicum", "Fasciola hepatica"],
      correctIndex: 1,
      explanation: "S. mansoni est responsable de la bilharziose intestinale et hépatique en Afrique sub-saharienne. S. haematobium cause la bilharziose urogénitale. S. japonicum sévit en Asie.",
      category: "Trématodes"
    },
    {
      question: "Quelle est la taille approximative d'un adulte d'Ascaris lumbricoides ?",
      options: ["1-2 cm", "5-10 cm", "15-35 cm", "50-80 cm"],
      correctIndex: 2,
      explanation: "L'adulte d'Ascaris lumbricoides mesure 15-25 cm pour le mâle et 20-35 cm pour la femelle. C'est le plus grand nématode intestinal. La femelle pond jusqu'à 200.000 œufs par jour.",
      category: "Nématodes intestinaux"
    }
  ],
  intermediaire: [
    {
      question: "La technique de Kato-Katz est particulièrement indiquée pour :",
      options: ["La recherche de trophozoïtes d'amibes", "La quantification des œufs d'helminthes (épg)", "La recherche de microfilaires", "Le diagnostic de la toxoplasmose"],
      correctIndex: 1,
      explanation: "La technique de Kato-Katz permet la quantification des œufs d'helminthes en œufs par gramme de selles (épg). Elle utilise du glycérol pour éclaircir les selles. Elle est recommandée par l'OMS pour l'évaluation de l'intensité des géohelminthiases.",
      category: "Techniques de diagnostic"
    },
    {
      question: "En présence d'une hyperéosinophilie à 2500/mm³ chez un patient revenant du Bénin, quel diagnostic devez-vous évoquer en priorité ?",
      options: ["Paludisme à P. falciparum", "Amibiase intestinale", "Helminthiase (anguillulose, toxocarose, filariose)", "Giardiose"],
      correctIndex: 2,
      explanation: "L'hyperéosinophilie est caractéristique des helminthiases lors de la migration larvaire (phase d'invasion). Les protozoaires (Plasmodium, Entamoeba, Giardia) ne provoquent pas d'éosinophilie. La courbe de Lavier décrit l'évolution de l'éosinophilie selon le stade.",
      category: "Nématodes tissulaires"
    },
    {
      question: "Le test de Baermann est utilisé pour la recherche de :",
      options: ["Œufs de Schistosoma dans les urines", "Larves d'Strongyloïdes stercoralis dans les selles", "Kystes de Giardia dans les selles", "Microfilaires dans le sang"],
      correctIndex: 1,
      explanation: "Le test de Baermann exploite le thermotropisme et l'hydrotropisme positifs des larves d'Strongyloides stercoralis. Les selles sont placées sur une grille dans de l'eau tiède, les larves migrent vers le bas et sont récupérées. Très utile dans les autoinfestations.",
      category: "Techniques de diagnostic"
    },
    {
      question: "La leishmaniose viscérale (kala-azar) se manifeste par une triade clinique comprenant :",
      options: ["Fièvre, ictère, prurit", "Fièvre irrégulière, splénomégalie, altération de l'état général", "Fièvre tierce, anémie hémolytique, thrombopénie", "Diarrhée profuse, déshydratation, fièvre"],
      correctIndex: 1,
      explanation: "La triade classique du kala-azar est : fièvre irrégulière prolongée + grosse rate (splénomégalie massive) + altération progressive de l'état général avec perte de poids et pancytopénie. La pancytopénie est due à l'hypersplénisme et l'envahissement médullaire.",
      category: "Protozoaires tissulaires"
    },
    {
      question: "Quelle est la sensibilité de la goutte épaisse pour le diagnostic du paludisme par rapport au frottis mince ?",
      options: ["Inférieure au frottis mince", "Identique au frottis mince", "Supérieure (10-20x plus sensible)", "Supérieure de 100x"],
      correctIndex: 2,
      explanation: "La goutte épaisse est 10 à 20 fois plus sensible que le frottis mince car elle concentre plus de globules rouges sur une plus petite surface. Elle permet de détecter des parasitémies à partir de 5-10 parasites/μL. Le frottis mince permet l'identification précise de l'espèce.",
      category: "Techniques de diagnostic"
    },
    {
      question: "La technique de Ritchie (formol-éther) permet de concentrer :",
      options: ["Uniquement les œufs lourds (Ascaris, Trichuris)", "Kystes de protozoaires et œufs d'helminthes sauf les larves", "Uniquement les trophozoïtes", "Les microfilaires sanguines"],
      correctIndex: 1,
      explanation: "La technique de Ritchie concentre les kystes de protozoaires et la plupart des œufs d'helminthes. Elle utilise le formol pour fixer et l'éther pour extraire les lipides des selles. Les larves d'Anisakis et Strongyloides sont mieux recherchées par Baermann.",
      category: "Techniques de diagnostic"
    },
    {
      question: "Chez un patient VIH+ avec CD4 < 100/mm³, quelle parasitose opportuniste doit être systématiquement recherchée en cas de diarrhée profuse chronique ?",
      options: ["Amibiase intestinale", "Giardiose", "Cryptosporidiose à Cryptosporidium parvum", "Ascaridiose"],
      correctIndex: 2,
      explanation: "Cryptosporidium parvum est la principale parasitose opportuniste digestive chez les patients sévèrement immunodéprimés (CD4 < 100). La diarrhée est profuse (>5L/j), cholériforme, résistante aux traitements. Diagnostic par Ziehl-Neelsen modifié ou immunofluorescence.",
      category: "Protozoaires intestinaux"
    },
    {
      question: "La sérologie toxoplasmose montre IgG positifs et IgM négatifs. Cette sérologie évoque :",
      options: ["Une primo-infection récente", "Une infection ancienne (immunité acquise)", "Une toxoplasmose congénitale active", "Un résultat faussement positif systématique"],
      correctIndex: 1,
      explanation: "IgG+ / IgM- = infection ancienne avec immunité acquise. C'est la situation la plus fréquente (séroprévalence ~50% en France, plus élevée en Afrique). Rassurant en dehors de la grossesse. Une primo-infection récente donne IgM+ puis IgG+.",
      category: "Protozoaires tissulaires"
    },
    {
      question: "L'ivermectine est le traitement de choix pour toutes ces helminthiases SAUF :",
      options: ["Onchocercose", "Anguillulose (Strongyloïdose)", "Filariose lymphatique (Wuchereria bancrofti)", "Ascaridiose"],
      correctIndex: 3,
      explanation: "L'ivermectine est efficace contre l'onchocercose, l'anguillulose et la filariose lymphatique. L'ascaridiose est traitée par albendazole ou mébendazole (benzimidazolés). L'ivermectine a une activité macrofilaricide limitée.",
      category: "Traitement antiparasitaire"
    },
    {
      question: "Le cycle de Strongyloides stercoralis se distingue des autres nématodes par :",
      options: ["Sa transmission par piqûre de vecteur", "Sa capacité d'autoinfection interne permettant une anguillulose chronique", "Son absence de phase larvaire", "Sa transmission par ingestion d'eau contaminée uniquement"],
      correctIndex: 1,
      explanation: "L'auto-infestation est la particularité de Strongyloides : les larves rhabditoïdes se transforment en larves strongyloïdes dans le côlon et traversent la muqueuse pour recommencer le cycle. Cela peut maintenir l'infection des décennies et provoquer des hyperinfestations fatales chez l'immunodéprimé.",
      category: "Nématodes intestinaux"
    }
  ],
  avance: [
    {
      question: "Un patient originaire du Bénin, chauffeur routier, présente une splénomégalie massive, une pancytopénie, de la fièvre et une perte de poids de 8 kg en 3 mois. La sérologie rK39 est positive. Quel traitement initiez-vous ?",
      options: ["Chloroquine 25 mg/kg en 3 jours", "Amphotéricine B liposomale 3 mg/kg/j x 5 jours (total 15 mg/kg)", "Pentamidine IM 4 mg/kg/j x 21 jours", "Miltefosine orale 100 mg/j x 28 jours"],
      correctIndex: 1,
      explanation: "L'amphotéricine B liposomale (AmBisome) est le traitement de référence de la leishmaniose viscérale en Afrique. Le schéma OMS recommande 3 mg/kg/j J1-J5 + J14 = 18 mg/kg total. Taux de guérison >95%. La miltefosine est alternative mais résistances émergentes. La pentamidine a plus d'effets secondaires.",
      category: "Protozoaires tissulaires"
    },
    {
      question: "Concernant la résistance de Plasmodium falciparum aux artémisinines, quelle mutation est principalement impliquée ?",
      options: ["Mutation pfmdr1 Y86N", "Mutation pfcrt K76T", "Mutation pfkelch13 C580Y (propeller domain)", "Mutation dhfr 108N"],
      correctIndex: 2,
      explanation: "Les mutations dans le domaine kelch13 (surtout C580Y en Asie du Sud-Est) sont associées à la résistance aux artémisinines. pfcrt K76T = résistance à la chloroquine. pfmdr1 = résistance à la méfloquine. dhfr 108N = résistance à la pyriméthamine (antifolates).",
      category: "Traitement antiparasitaire"
    },
    {
      question: "La technique PCR multiplex en temps réel pour le diagnostic du paludisme présente quel avantage majeur par rapport à la microscopie ?",
      options: ["Elle est moins coûteuse en routine", "Elle détecte les co-infections et les parasitémies submicroscopiques (<50 parasites/µL)", "Elle donne un résultat en 5 minutes", "Elle est réalisable sans équipement spécialisé"],
      correctIndex: 1,
      explanation: "La PCR détecte les parasitémies submicroscopiques (non visibles au microscope, <50/µL) et identifie simultanément les 4 espèces de Plasmodium, y compris les co-infections. Sensibilité >99%. Indispensable pour les études épidémiologiques et la détection des réservoirs asymptomatiques.",
      category: "Techniques de diagnostic"
    },
    {
      question: "Un enfant de 5 ans présente des crises comitiales et un scanner cérébral montrant des calcifications punctiformes multiples. Le Western Blot cysticercose est positif. Le mécanisme physiopathologique principal est :",
      options: ["Embolie parasitaire directe des vaisseaux cérébraux", "Réaction inflammatoire peri-lésionnelle autour des kystes dégénérescents de Cysticercus cellulosae", "Hypertension intracrânienne aiguë par œdème cérébral", "Vascularite parasitaire auto-immune"],
      correctIndex: 1,
      explanation: "La neurocysticercose provoque des crises par l'œdème inflammatoire périlésionnel lors de la dégénérescence des cysticerques. Les anticorps de l'hôte attaquent le parasite mort, créant une réaction inflammatoire intense. Traitement : albendazole + corticoïdes (pour contrôler l'inflammation) + antiépileptiques.",
      category: "Cestodes"
    },
    {
      question: "Quelle est la sensibilité et spécificité de la sérologie ELISA r-rK39 pour le diagnostic de la leishmaniose viscérale en Afrique de l'Ouest ?",
      options: ["Sensibilité 60% / Spécificité 70%", "Sensibilité 87-95% / Spécificité 90-97%", "Sensibilité 99% / Spécificité 99%", "Sensibilité 50% / Spécificité 95%"],
      correctIndex: 1,
      explanation: "En Afrique de l'Ouest et de l'Est, l'ELISA rK39 a une sensibilité de 87-95% et spécificité de 90-97%. Les tests RDT (rapid diagnostic test) rK39 ont des performances comparables. Des faux positifs existent dans la maladie de Chagas et certaines helminthiases. La confirmation par myélogramme reste la référence.",
      category: "Protozoaires tissulaires"
    },
    {
      question: "Dans le cadre du programme OMS d'élimination de la filariose lymphatique, quelle combinaison thérapeutique est recommandée en Afrique subsaharienne où l'onchocercose est co-endémique ?",
      options: ["Diéthylcarbamazine (DEC) + albendazole", "Ivermectine + albendazole (éviter DEC en zone d'onchocercose)", "Ivermectine + DEC + albendazole", "Doxycycline + albendazole uniquement"],
      correctIndex: 1,
      explanation: "En zones co-endémiques filariose + onchocercose, la DEC est contre-indiquée (risque de réaction sévère de Mazzotti sur les microfilaires d'Onchocerca). Le schéma OMS recommande ivermectine + albendazole. En zones sans onchocercose : DEC + albendazole est plus efficace.",
      category: "Nématodes tissulaires"
    },
    {
      question: "La biopsie rectale dans le diagnostic de la bilharziose à Schistosoma mansoni est indiquée quand :",
      options: ["La sérologie est positive (toujours confirmer)", "Les selles sont négatives malgré une forte suspicion clinique et sérologique", "Il y a une hématurie macroscopique", "Le patient présente une fibrose péri-portale à l'échographie"],
      correctIndex: 1,
      explanation: "La biopsie rectale avec examen par compression entre 2 lames est indiquée si l'examen des selles est négatif malgré une forte suspicion. Elle permet de détecter des œufs viables ou morts dans la muqueuse rectale. Sensibilité supérieure aux selles dans les infections chroniques légères.",
      category: "Trématodes"
    },
    {
      question: "Un technicien de laboratoire effectue un examen microscopique et observe des microfilaires sans gaine dans un sang prélevé à 14h. Quelle espèce est la plus probable ?",
      options: ["Wuchereria bancrofti (périodicité nocturne)", "Mansonella perstans (apériodique, sans gaine)", "Loa loa (diurne, avec gaine)", "Brugia malayi (sub-périodique, avec gaine)"],
      correctIndex: 1,
      explanation: "Mansonella perstans est apériodique (présente à n'importe quelle heure) et n'a pas de gaine. Wuchereria bancrofti est nocturne (pic minuit). Loa loa est diurne (pic midi-14h) mais possède une gaine. L'absence de gaine + apériodicité = Mansonella perstans ou M. ozzardi.",
      category: "Nématodes tissulaires"
    },
    {
      question: "La réaction de polymérisation en chaîne (PCR) ciblant le gène SSU rRNA permet de diagnostiquer quel parasite même en cas d'examen parasitologique des selles négatif ?",
      options: ["Ascaris lumbricoides uniquement", "Strongyloides stercoralis avec sensibilité supérieure au Baermann", "Taenia solium uniquement", "Giardia intestinalis (seulement)"],
      correctIndex: 1,
      explanation: "La PCR SSU rRNA pour Strongyloides stercoralis a une sensibilité de 97% vs 59% pour la technique de Baermann et 30% pour l'examen direct. Indispensable chez l'immunodéprimé avant immunosuppression pour éviter le syndrome d'hyperinfestation fatal. La PCR multiplex détecte également Giardia, Cryptosporidium et Entamoeba en même temps.",
      category: "Techniques de diagnostic"
    },
    {
      question: "Dans le cycle de Taenia solium, l'homme peut être à la fois hôte définitif ET hôte intermédiaire. Quelle est la différence épidémiologique entre ces deux situations ?",
      options: ["Aucune différence clinique", "Hôte définitif (téniasis): ingestion de viande de porc infectée. Hôte intermédiaire (cysticercose): ingestion d'œufs de T. solium par voie oro-fécale", "Hôte définitif: ingestion d'eau contaminée. Hôte intermédiaire: piqûre de vecteur", "Hôte définitif: transmission transplacentaire uniquement"],
      correctIndex: 1,
      explanation: "Téniasis (hôte définitif) = ingestion de cysticerques dans la viande de porc insuffisamment cuite → ver adulte dans intestin grêle. Cysticercose (hôte intermédiaire) = ingestion d'œufs embryonnés (eau, aliments, mains sales) → cysticerques dans muscles, cerveau, œil. La neurocysticercose est la complication grave. L'auto-infestation interne est possible par régurgitation d'anneaux gravides.",
      category: "Cestodes"
    }
  ]
}
