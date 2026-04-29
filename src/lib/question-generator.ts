import { QuizQuestion, Level } from '@/types'

export const LEVEL_DURATIONS: Record<Level, number> = {
  debutant: 1800,      // 30 min
  intermediaire: 1500, // 25 min
  avance: 1200,        // 20 min
}

/**
 * Générateur 100% Hors-ligne - Sélectionne des questions dans la banque locale
 */
export async function generateQuestions(
  level: Level,
  count: number = 10,
  usedQuestionIds: string[] = []
): Promise<QuizQuestion[]> {
  
  // Simulation d'un léger délai pour l'UX (0.5s)
  await new Promise(resolve => setTimeout(resolve, 500));

  const pool = QUESTION_BANK[level].map((q, i) => ({
    ...q,
    id: `local_${level}_${i}`,
    level,
    source: 'Base Médicale Nationale (Bénin)',
  }));

  // Filtrer les questions déjà utilisées pour éviter la répétition
  let available = pool.filter(q => !usedQuestionIds.includes(q.id));
  
  // Si on a épuisé le stock, on réutilise tout
  if (available.length < count) available = pool;

  // Mélange aléatoire (Fisher-Yates)
  const shuffled = [...available];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count);
}

type RawQuestion = Omit<QuizQuestion, 'id' | 'level' | 'source'>

const QUESTION_BANK: Record<Level, RawQuestion[]> = {
  debutant: [
    { question: "Quel Plasmodium est responsable de la fièvre tierce maligne ?", options: ["P. vivax", "P. falciparum", "P. ovale", "P. malariae"], correctIndex: 1, explanation: "P. falciparum est l'espèce la plus redoutable, responsable des formes graves.", category: "Paludisme" },
    { question: "Quelle est la forme infestante d'Entamoeba histolytica ?", options: ["Trophozoïte", "Kyste quadrinucléé", "Pré-kyste", "Amibe minute"], correctIndex: 1, explanation: "Le kyste mûr à 4 noyaux est la forme de résistance et de transmission.", category: "Protozoaires" },
    { question: "L'hôte définitif de Toxoplasma gondii est :", options: ["L'homme", "Le chat", "Le porc", "Le mouton"], correctIndex: 1, explanation: "Le chat et les félidés hébergent le cycle sexué du parasite.", category: "Toxoplasmose" },
    { question: "Quel est le vecteur de la Maladie du Sommeil ?", options: ["Anophèle", "Mouche Tsé-tsé", "Phlébotome", "Simulie"], correctIndex: 1, explanation: "La mouche Tsé-tsé (Glossine) transmet le Trypanosome.", category: "Trypanosomose" },
    { question: "Le diagnostic de l'oxyurose repose sur :", options: ["L'examen direct des selles", "Le Test de Graham (Scotch-test)", "La goutte épaisse", "La culture"], correctIndex: 1, explanation: "Les œufs sont pondus sur la marge anale, pas dans les selles.", category: "Helminthes" },
    { question: "La contamination par Ascaris lumbricoides se fait par :", options: ["Pénétration cutanée", "Ingestion d'œufs", "Inhalation", "Piqûre d'insecte"], correctIndex: 1, explanation: "C'est un péril fécal par ingestion d'eau ou aliments souillés.", category: "Helminthes" },
    { question: "Quel parasite provoque le prurit anal nocturne ?", options: ["Ascaris", "Oxyure", "Taenia", "Ankylostome"], correctIndex: 1, explanation: "La femelle oxyure migre vers l'anus la nuit pour pondre.", category: "Helminthes" },
    { question: "La Goutte Épaisse sert principalement à :", options: ["Compter les amibes", "Détecter les hématozoaires", "Voir les œufs", "Doser les anticorps"], correctIndex: 1, explanation: "C'est une technique de concentration des parasites sanguins.", category: "Technique" },
    { question: "L'Anophèle femelle transmet le paludisme par :", options: ["Ses déjections", "Sa salive", "Ses œufs", "Contact cutané"], correctIndex: 1, explanation: "Les sporozoïtes sont inoculés lors du repas sanguin via la salive.", category: "Paludisme" },
    { question: "Quel Taenia possède un scolex armé de crochets ?", options: ["Taenia saginata", "Taenia solium", "Hymenolepis nana", "Diphyllobothrium"], correctIndex: 1, explanation: "T. solium est le ténia du porc, il possède des crochets.", category: "Cestodes" },
    { question: "La forme mobile de l'amibe est appelée :", options: ["Kyste", "Trophozoïte", "Œuf", "Larve"], correctIndex: 1, explanation: "Le trophozoïte est la forme végétative active.", category: "Protozoaires" },
    { question: "Comment se contamine-t-on par Taenia saginata ?", options: ["Viande de porc mal cuite", "Viande de bœuf mal cuite", "Eau souillée", "Légumes mal lavés"], correctIndex: 1, explanation: "T. saginata est transmis par le bœuf hébergeant des cysticerques.", category: "Cestodes" },
    { question: "Le cycle de Plasmodium chez l'homme commence dans :", options: ["Le sang", "Le foie", "La rate", "Le cerveau"], correctIndex: 1, explanation: "C'est la phase pré-érythrocytaire ou hépatique.", category: "Paludisme" },
    { question: "Quel parasite est un flagellé intestinal ?", options: ["Giardia lamblia", "Entamoeba coli", "Balantidium coli", "Ascaris"], correctIndex: 0, explanation: "Giardia possède des flagelles pour sa mobilité.", category: "Protozoaires" },
    { question: "L'agent de la Gale est :", options: ["Un pou", "Un acarien (Sarcoptes)", "Une puce", "Une tique"], correctIndex: 1, explanation: "Sarcoptes scabiei creuse des sillons dans l'épiderme.", category: "Ectoparasites" },
    { question: "La bilharziose urinaire est causée par :", options: ["S. mansoni", "S. haematobium", "S. intercalatum", "S. japonicum"], correctIndex: 1, explanation: "S. haematobium se localise dans les plexus veineux vésicaux.", category: "Schistosomes" },
    { question: "Quelle coloration utilise-t-on pour la goutte épaisse ?", options: ["Gram", "Giemsa", "Ziehl", "Lugol"], correctIndex: 1, explanation: "Le Giemsa colore les noyaux et le cytoplasme des parasites.", category: "Technique" },
    { question: "Les œufs d'ankylostomes sont éliminés dans :", options: ["Les urines", "Les selles", "Le crachat", "La sueur"], correctIndex: 1, explanation: "Le diagnostic est coprologique.", category: "Helminthes" },
    { question: "La pédiculose est une infestation par :", options: ["Les puces", "Les poux", "Les punaises", "Les mites"], correctIndex: 1, explanation: "Pediculus humanus est le pou.", category: "Ectoparasites" },
    { question: "La durée de vie d'un globule rouge est de :", options: ["30 jours", "120 jours", "60 jours", "10 jours"], correctIndex: 1, explanation: "Important pour comprendre la périodicité de certains parasites.", category: "Bio-médical" },
    { question: "Quel parasite ressemble à un 'citron' avec deux bouchons ?", options: ["Ascaris", "Trichure", "Oxyure", "Ankylostome"], correctIndex: 1, explanation: "Trichuris trichiura a des œufs caractéristiques en forme de citron.", category: "Helminthes" },
    { question: "Le moustique mâle se nourrit de :", options: ["Sang", "Sève et jus sucrés", "Chair", "Déchets"], correctIndex: 1, explanation: "Seule la femelle est hématophage.", category: "Entomologie" },
    { question: "La cysticercose humaine est liée à :", options: ["T. saginata", "T. solium", "Fasciola", "Loa loa"], correctIndex: 1, explanation: "L'ingestion d'œufs de T. solium provoque la cysticercose larvaire.", category: "Cestodes" },
    { question: "La transmission de la loase se fait par :", options: ["Chrysops", "Simulie", "Culex", "Phlébotome"], correctIndex: 0, explanation: "Le Chrysops est une mouche de jour.", category: "Filaires" },
    { question: "Quel examen cherche les œufs de Schistosoma mansoni ?", options: ["ECBU", "Examen des selles", "Ponction lombaire", "Biopsie cutanée"], correctIndex: 1, explanation: "Les œufs de S. mansoni ont un éperon latéral et sont dans les selles.", category: "Schistosomes" },
    { question: "L'amibe non pathogène la plus fréquente est :", options: ["E. histolytica", "Entamoeba coli", "Endolimax nanus", "Pseudolimax"], correctIndex: 1, explanation: "E. coli est un commensal très fréquent.", category: "Protozoaires" },
    { question: "Quelle est la couleur des trophozoïtes au Giemsa ?", options: ["Bleu et rouge", "Vert et jaune", "Noir et blanc", "Rose"], correctIndex: 0, explanation: "Cytoplasme bleu et noyau rouge/violet.", category: "Technique" },
    { question: "Le Praziquantel traite :", options: ["Le Paludisme", "Les Bilharzioses", "L'Amibiase", "La Gale"], correctIndex: 1, explanation: "C'est l'anti-helminthique de référence pour les trématodes.", category: "Traitement" },
    { question: "L'agent de la gale appartient aux :", options: ["Insectes", "Arachnides", "Vers", "Bactéries"], correctIndex: 1, explanation: "C'est un acarien (8 pattes à l'état adulte).", category: "Entomologie" },
    { question: "Le diagnostic de la gale est :", options: ["Sérologique", "Clinique et microscopique", "Radiologique", "Culture"], correctIndex: 1, explanation: "On cherche le sarcopte dans les squames.", category: "Technique" },
    { question: "Le terme 'Hématozoaire' désigne :", options: ["Un ver du sang", "Un protozoaire du sang", "Une bactérie", "Un virus"], correctIndex: 1, explanation: "Ex: Plasmodium.", category: "Définition" },
    { question: "L'œuf d'Ascaris est protégé par une coque :", options: ["Fine", "Mamelonnée brune", "Transparente", "Épineuse"], correctIndex: 1, explanation: "La coque externe est recouverte de mamelons.", category: "Helminthes" },
    { question: "Giardia lamblia se fixe sur :", options: ["Le gros intestin", "Le duodénum", "L'estomac", "Le rectum"], correctIndex: 1, explanation: "Il provoque un syndrome de malabsorption intestinale.", category: "Protozoaires" },
    { question: "Le vecteur de la filariose lymphatique est :", options: ["Anophèle/Culex", "Chrysops", "Simulie", "Puce"], correctIndex: 0, explanation: "Plusieurs moustiques peuvent transmettre Wuchereria.", category: "Filaires" },
    { question: "La trichomonose est une infection :", options: ["Digestive", "Urogénitale", "Pulmonaire", "Cutanée"], correctIndex: 1, explanation: "Trichomonas vaginalis est une IST.", category: "Protozoaires" },
    { question: "Quel parasite donne des selles 'pâteuses et graisseuses' ?", options: ["Amibe", "Giardia", "Ascaris", "Taenia"], correctIndex: 1, explanation: "La stéatorrhée est typique de la giardiase.", category: "Protozoaires" },
    { question: "Le traitement de l'amibiase intestinale aiguë est :", options: ["Chloroquine", "Métronidazole", "Pénicilline", "Quinine"], correctIndex: 1, explanation: "Le Flagyl est l'amoebicide tissulaire de référence.", category: "Traitement" },
    { question: "La période d'incubation du paludisme est d'environ :", options: ["1 à 2 jours", "7 à 14 jours", "3 mois", "1 an"], correctIndex: 1, explanation: "Minimum 7 jours correspondant au cycle hépatique.", category: "Paludisme" },
    { question: "Quel parasite peut causer une anémie par carence en B12 ?", options: ["Ascaris", "Bothriocéphale", "Douve", "Oxyure"], correctIndex: 1, explanation: "Ce grand cestode capte la vitamine B12 de l'hôte.", category: "Cestodes" },
    { question: "La prévention du péril fécal repose sur :", options: ["Les moustiquaires", "Le lavage des mains", "Les vaccins", "Les antibiotiques"], correctIndex: 1, explanation: "Hygiène de l'eau et des mains.", category: "Prévention" }
  ],
  intermediaire: [
    { question: "La technique de Ritchie est une méthode de :", options: ["Flottaison", "Sédimentation biphasique", "Culture", "Immunologie"], correctIndex: 1, explanation: "Elle utilise le formol et l'éther pour concentrer les kystes et œufs.", category: "Technique" },
    { question: "L'indice gamétocytique permet d'évaluer :", options: ["La morbidité", "Le réservoir de virus", "Le potentiel de transmission", "La gravité clinique"], correctIndex: 2, explanation: "Les gamétocytes sont les formes infestantes pour le moustique.", category: "Épidémiologie" },
    { question: "Quel réactif est utilisé pour le test de Graham ?", options: ["Alcool", "Ruban adhésif transparent", "Lugol", "Eau physiol"], correctIndex: 1, explanation: "Le ruban adhésif capture les œufs sur les plis anaux.", category: "Technique" },
    { question: "La coloration de Ziehl-Neelsen modifiée cherche :", options: ["Plasmodium", "Cryptosporidium", "Giardia", "Amibes"], correctIndex: 1, explanation: "Elle colore les oocystes de coccidies intestinales en rouge.", category: "Technique" },
    { question: "Le signe de Romana est typique de :", options: ["Paludisme", "Maladie de Chagas", "Leishmaniose", "Filariose"], correctIndex: 1, explanation: "Oedème palpébral unilatéral (Trypanosoma cruzi).", category: "Clinique" },
    { question: "La technique de Kato-Katz sert à :", options: ["Chercher des larves", "Compter les œufs/gramme de selles", "Voir les flagellés", "Doser les IgG"], correctIndex: 1, explanation: "C'est la méthode de référence pour l'intensité des helminthiases.", category: "Technique" },
    { question: "Quel parasite est responsable de l'éléphantiasis ?", options: ["Wuchereria bancrofti", "Loa loa", "Dracunculus", "Sarcoptes"], correctIndex: 0, explanation: "L'obstruction lymphatique par les macrofilaires.", category: "Filaires" },
    { question: "L'hôte intermédiaire de la Douve du foie est :", options: ["Un poisson", "Un mollusque (Limnée)", "Un bœuf", "Un porc"], correctIndex: 1, explanation: "Le cycle passe par un escargot d'eau douce.", category: "Trématodes" },
    { question: "La sortie des larves de Dracunculus medinensis est induite par :", options: ["La chaleur", "Le contact avec l'eau", "La nuit", "La marche"], correctIndex: 1, explanation: "Le ver femelle expulse les larves au contact de l'eau fraîche.", category: "Helminthes" },
    { question: "Le frottis sanguin permet d'identifier l'espèce grâce à :", options: ["La taille du GR infecté", "La forme du parasite", "La présence de pigment", "Toutes ces réponses"], correctIndex: 3, explanation: "Le frottis respecte la morphologie fine.", category: "Technique" },
    { question: "L'hématozoaire qui présente des formes en 'banane' est :", options: ["P. vivax", "P. falciparum (gamétocyte)", "P. malariae", "P. ovale"], correctIndex: 1, explanation: "Forme caractéristique des gamétocytes de falciparum.", category: "Paludisme" },
    { question: "La loi de l'alternance de périodicité concerne :", options: ["Les amibes", "Les microfilaires", "Les taenias", "Les oxyures"], correctIndex: 1, explanation: "Présence dans le sang à des heures fixes.", category: "Filaires" },
    { question: "Le cycle d'Auto-infestation est majeur chez :", options: ["Ascaris", "Anguillule", "Ankylostome", "Trichure"], correctIndex: 1, explanation: "Strongyloides stercoralis peut boucler son cycle dans l'hôte.", category: "Helminthes" },
    { question: "Quel est l'aspect du GR dans l'infection par P. ovale ?", options: ["Petit et rond", "Hypertrophié et dentelé", "En croissant", "Normal"], correctIndex: 1, explanation: "Le GR est souvent ovalisé et frangé.", category: "Paludisme" },
    { question: "La technique de Baermann est spécifique pour :", options: ["Les œufs de taenia", "Les larves d'anguillule", "Les kystes", "Les trypanosomes"], correctIndex: 1, explanation: "Utilise l'hydro-thermotropisme des larves.", category: "Technique" },
    { question: "L'anémie ankylostomienne est de type :", options: ["Macrocytaire", "Microcytaire sidéropénique", "Hémolytique", "Aplasique"], correctIndex: 1, explanation: "Due à la spoliation sanguine chronique.", category: "Helminthes" },
    { question: "Les corps en 'rosace' sont typiques de :", options: ["P. falciparum", "P. malariae", "P. vivax", "P. ovale"], correctIndex: 1, explanation: "Schizonte mûr avec 8 mérozoïtes réguliers.", category: "Paludisme" },
    { question: "Quel parasite peut être transmis par transfusion ?", options: ["Plasmodium", "Trypanosoma", "Toxoplasma", "Toutes ces réponses"], correctIndex: 3, explanation: "Tous les parasites sanguins sont concernés.", category: "Transmission" },
    { question: "La schistosomule est :", options: ["L'œuf", "La forme après pénétration cutanée", "La larve dans le mollusque", "Le ver adulte"], correctIndex: 1, explanation: "Transformation du cercaire après passage de la peau.", category: "Schistosomes" },
    { question: "Le bouton d'Orient est une forme de :", options: ["Filariose", "Leishmaniose cutanée", "Trypanosomose", "Mycose"], correctIndex: 1, explanation: "Lésion ulcéreuse localisée.", category: "Leishmaniose" },
    { question: "La coloration de Lugol sert à voir :", options: ["Les flagelles", "Les noyaux des kystes", "Les membranes", "Les bactéries"], correctIndex: 1, explanation: "L'iode colore le glycogène et les noyaux.", category: "Technique" },
    { question: "Quelle filaire n'a pas de microfilaires sanguines ?", options: ["Loa loa", "Onchocerca volvulus", "W. bancrofti", "B. malayi"], correctIndex: 1, explanation: "Les microfilaires sont cutanées (dermiques).", category: "Filaires" },
    { question: "L'anguillulose est grave chez :", options: ["L'enfant", "L'immunodéprimé (corticothérapie)", "La femme enceinte", "Le vieillard"], correctIndex: 1, explanation: "Risque d'anguillulose maligne disséminée.", category: "Helminthes" },
    { question: "La ponction sternale cherche Leishmania sous forme :", options: ["Promastigote", "Amastigote", "Épimastigote", "Trypomastigote"], correctIndex: 1, explanation: "Forme intracellulaire dans les macrophages.", category: "Leishmaniose" },
    { question: "Le cycle de Loa loa dure environ :", options: ["1 semaine", "1 mois", "1 an", "10 ans"], correctIndex: 2, explanation: "Délai long avant l'apparition des microfilaires.", category: "Filaires" },
    { question: "La technique de Knott sert à concentrer :", options: ["Les œufs", "Les microfilaires", "Les kystes", "Les trophozoïtes"], correctIndex: 1, explanation: "Utilise la lyse des GR et la centrifugation.", category: "Technique" },
    { question: "L'hôte intermédiaire du Taenia solium est :", options: ["Le bœuf", "Le porc", "L'homme", "Le porc et l'homme"], correctIndex: 3, explanation: "L'homme peut être hôte accidentel (cysticercose).", category: "Cestodes" },
    { question: "Quel parasite possède un cinétoplaste ?", options: ["Amoeba", "Trypanosoma", "Plasmodium", "Giardia"], correctIndex: 1, explanation: "Structure mitochondriale contenant de l'ADN.", category: "Protozoaires" },
    { question: "La distomatose hépatique se diagnostique dans :", options: ["Les urines", "Le liquide duodénal / selles", "Le sang", "Le LCR"], correctIndex: 1, explanation: "Par la recherche des œufs.", category: "Trématodes" },
    { question: "Le liquide de conservation des selles le plus courant est :", options: ["L'alcool 90", "Le formol 10%", "L'eau distillée", "L'acétone"], correctIndex: 1, explanation: "Fixe les structures parasitaires.", category: "Technique" },
    { question: "La splénomégalie est constante dans :", options: ["L'oxyurose", "Le paludisme chronique", "La gale", "La téniase"], correctIndex: 1, explanation: "Réaction du système réticulo-histiocytaire.", category: "Clinique" },
    { question: "Quel Plasmodium a le cycle érythrocytaire le plus long (72h) ?", options: ["P. falciparum", "P. malariae", "P. vivax", "P. ovale"], correctIndex: 1, explanation: "Responsable de la fièvre quarte.", category: "Paludisme" },
    { question: "La larve currens est le signe de :", options: ["L'ascaridiose", "L'anguillulose", "L'ankylostomose", "La filariose"], correctIndex: 1, explanation: "Migration sous-cutanée très rapide de la larve.", category: "Helminthes" },
    { question: "Les granulations de Schüffner sont visibles chez :", options: ["P. malariae", "P. vivax / P. ovale", "P. falciparum", "Toutes"], correctIndex: 1, explanation: "Points roses dans le cytoplasme du GR infecté.", category: "Paludisme" },
    { question: "La xénodiagnostic est utilisé pour :", options: ["Paludisme", "Maladie de Chagas", "Amibiase", "Gale"], correctIndex: 1, explanation: "Faire piquer le patient par des punaises saines.", category: "Technique" },
    { question: "Les œufs de S. haematobium sont :", options: ["À éperon latéral", "À éperon terminal", "Sans éperon", "Mamelonnés"], correctIndex: 1, explanation: "Caractéristique diagnostique majeure.", category: "Schistosomes" },
    { question: "Quel parasite donne une 'langue rôtie' (glossite) ?", options: ["Paludisme", "Kala-azar", "Trypanosomose", "Amibiase"], correctIndex: 1, explanation: "Signe de la leishmaniose viscérale.", category: "Clinique" },
    { question: "L'ivermectine est le traitement de choix pour :", options: ["Le Paludisme", "L'Onchocercose", "Taenia", "Amibe"], correctIndex: 1, explanation: "Microfilaricide puissant.", category: "Traitement" },
    { question: "L'examen macroscopique des selles cherche :", options: ["Des kystes", "Des anneaux de taenia", "Des trophozoïtes", "Des microbes"], correctIndex: 1, explanation: "Les proglottis sont visibles à l'œil nu.", category: "Technique" },
    { question: "Le cycle de reproduction sexué de Plasmodium a lieu chez :", options: ["L'homme", "L'anophèle", "Le chat", "L'oiseau"], correctIndex: 1, explanation: "L'anophèle est l'hôte définitif.", category: "Paludisme" }
  ],
  avance: [
    { question: "Quel gène est le marqueur de la résistance aux artémisinines ?", options: ["pfcrt", "pfmdr1", "Kelch 13 (K13)", "dhps"], correctIndex: 2, explanation: "Les mutations sur K13 sont surveillées en Asie et Afrique.", category: "Résistance" },
    { question: "La fièvre bilieuse hémoglobinurique est une complication de :", options: ["La quinine / P. falciparum", "L'amibiase", "La leishmaniose", "Le traitement par ACT"], correctIndex: 0, explanation: "Accès pernicieux avec hémolyse massive souvent post-quinine.", category: "Complication" },
    { question: "L'antigène HRP2 est utilisé pour le TDR de :", options: ["P. vivax", "P. falciparum", "P. malariae", "Toutes"], correctIndex: 1, explanation: "La protéine riche en histidine 2 est spécifique à falciparum.", category: "Diagnostic" },
    { question: "Le traitement de la neurocysticercose associe :", options: ["Albendazole + Corticoïdes", "Quinine", "Pénicilline", "Métronidazole"], correctIndex: 0, explanation: "Les corticoïdes évitent l'inflammation lors de la lyse des larves.", category: "Thérapeutique" },
    { question: "Quel parasite peut induire un cancer de la vessie ?", options: ["S. mansoni", "S. haematobium", "S. intercalatum", "S. japonicum"], correctIndex: 1, explanation: "L'irritation chronique des parois vésicales.", category: "Schistosomes" },
    { question: "En cas d'accès pernicieux, la charge parasitaire est souvent :", options: ["> 5%", "< 0.1%", "Nulle", "Incalculable"], correctIndex: 0, explanation: "Une parasitémie élevée est un critère de gravité de l'OMS.", category: "Paludisme" },
    { question: "La coloration de Gomori-Grocott est utile pour :", options: ["Plasmodium", "Pneumocystis jirovecii", "Toxoplasma", "Leishmania"], correctIndex: 1, explanation: "Colore les parois des kystes de champignons/parasites en noir.", category: "Technique" },
    { question: "La mutation A437G sur le gène dhps confère une résistance à :", options: ["Chloroquine", "Sulfadoxine", "Pyriméthamine", "Luméfantrine"], correctIndex: 1, explanation: "Concerne le traitement préventif intermittent (TPI).", category: "Résistance" },
    { question: "Quel examen est prioritaire devant une suspicion de neuropaludisme ?", options: ["Scanner", "Goutte épaisse en urgence", "Ponction lombaire", "Glycémie"], correctIndex: 1, explanation: "Le diagnostic doit être parasitologique et immédiat.", category: "Urgence" },
    { question: "Le syndrome de Löffler est lié à :", options: ["La phase intestinale des vers", "La migration pulmonaire des larves", "L'anémie", "La piqûre d'insecte"], correctIndex: 1, explanation: "Toux et infiltrats pulmonaires (Ascaris, Ankylostome).", category: "Clinique" },
    { question: "La technique de filtration sur membrane est utilisée pour :", options: ["S. mansoni", "S. haematobium (urines)", "Amibiase", "Gale"], correctIndex: 1, explanation: "Permet de quantifier les œufs dans l'urine.", category: "Technique" },
    { question: "Quel parasite est classé 'opportuniste' chez le sidéen ?", options: ["Cryptosporidium", "Isospora belli", "Toxoplasma (abcès cérébral)", "Toutes ces réponses"], correctIndex: 3, explanation: "Profil typique des infections de stade SIDA.", category: "Opportunistes" },
    { question: "Le test de dénaturation à la soude permet de distinguer :", options: ["P. vivax et P. ovale", "HbA et HbF", "Taenia solium et saginata", "Larves L1 et L2"], correctIndex: 1, explanation: "Utile pour comprendre l'immunité fœtale contre le palu.", category: "Bio-médical" },
    { question: "Quelle est la durée du traitement d'une toxoplasmose cérébrale ?", options: ["3 jours", "6 semaines minimum", "1 an", "À vie"], correctIndex: 1, explanation: "Traitement long par Sulfadiazine + Pyriméthamine.", category: "Thérapeutique" },
    { question: "La loi de l'équilibre de Hardy-Weinberg en parasitologie sert à :", options: ["Compter les vers", "Étudier la génétique des populations de vecteurs", "Calculer le temps de survie", "Doser les médicaments"], correctIndex: 1, explanation: "Utilisée en entomologie médicale.", category: "Épidémiologie" },
    { question: "Quel est le risque majeur d'un kyste hydatique rompu ?", options: ["Anémie", "Choc anaphylactique", "Diarrhée", "Cécité"], correctIndex: 1, explanation: "Le liquide hydatique est très allergisant.", category: "Cestodes" },
    { question: "La technique d'enrichissement de MIF (Merthiolate-Iode-Formol) permet :", options: ["La culture", "La fixation et la coloration simultanée", "La survie des trophozoïtes", "L'immunofluorescence"], correctIndex: 1, explanation: "Idéal pour les envois de selles au laboratoire.", category: "Technique" },
    { question: "Le traitement de masse (TMM) contre les helminthiases utilise :", options: ["Praziquantel et Albendazole", "Quinine", "Métronidazole", "Aspirine"], correctIndex: 0, explanation: "Stratégie OMS en zone d'endémie scolaire.", category: "Prévention" },
    { question: "La spécificité d'un test diagnostique est :", options: ["Sa capacité à détecter les malades", "Sa capacité à détecter les non-malades", "Son prix", "Sa rapidité"], correctIndex: 1, explanation: "Réduit les faux positifs.", category: "Statistiques" },
    { question: "La biopsie cutanée exsangue cherche :", options: ["Sarcoptes", "Onchocerca volvulus (microfilaires)", "Leishmania", "Larva migrans"], correctIndex: 1, explanation: "On cherche les microfilaires dermiques.", category: "Technique" },
    { question: "Quelle molécule inhibe la polymérisation de l'hème par Plasmodium ?", options: ["Chloroquine", "Artémisinine", "Doxycycline", "Primaquine"], correctIndex: 0, explanation: "Le parasite meurt empoisonné par son propre pigment (hémozoïne).", category: "Pharmacologie" },
    { question: "Un patient sous corticoïdes fait une détresse respiratoire et une septicémie. Pensez à :", options: ["Paludisme", "Anguillulose maligne", "Ascaridiose", "Téniase"], correctIndex: 1, explanation: "La corticothérapie déclenche l'hyper-infestation par S. stercoralis.", category: "Urgence" },
    { question: "Le gène pfmrp1 est impliqué dans :", options: ["La sortie du médicament de la vacuole", "La synthèse d'ADN", "La formation de la membrane", "Le métabolisme des sucres"], correctIndex: 0, explanation: "Pompe d'efflux liée à la multirésistance.", category: "Résistance" },
    { question: "Quel est l'hôte intermédiaire de Paragonimus (Douve du poumon) ?", options: ["Mollusque puis Crabe/Crevette", "Poisson", "Vache", "Cochon"], correctIndex: 0, explanation: "Ingestion de crustacés mal cuits.", category: "Trématodes" },
    { question: "La technique de Strout est une méthode de concentration pour :", options: ["Trypanosoma cruzi", "Plasmodium", "Amibes", "Larves"], correctIndex: 0, explanation: "Utilisée en phase aiguë de la maladie de Chagas.", category: "Technique" },
    { question: "Le 'Phénomène de zone' en sérologie peut donner :", options: ["Un faux positif", "Un faux négatif par excès d'anticorps", "Une réaction croisée", "Un résultat illisible"], correctIndex: 1, explanation: "Nécessite la dilution du sérum.", category: "Technique" },
    { question: "Quel parasite provoque une 'dermatite cercarienne' ?", options: ["S. haematobium", "Schistosomes d'oiseaux", "Fasciola", "Ankylostome"], correctIndex: 1, explanation: "Aussi appelée 'prurit des baigneurs'.", category: "Clinique" },
    { question: "La PCR en temps réel permet :", options: ["Seulement de détecter", "De quantifier la charge parasitaire", "De voir le parasite vivant", "De remplacer le microscope"], correctIndex: 1, explanation: "Grâce au cycle de seuil (Ct).", category: "Technique" },
    { question: "Le traitement de la trypanosomose au stade 2 (méningo-encéphalique) est :", options: ["Pentamidine", "Éflornithine / Mélarsoprol", "Quinine", "Nifurtimox seul"], correctIndex: 1, explanation: "Médicaments passant la barrière hémato-encéphalique.", category: "Thérapeutique" },
    { question: "Quel parasite est lié à la consommation de cresson sauvage ?", options: ["Grande Douve du foie", "Petite Douve", "Ascaris", "Giardia"], correctIndex: 0, explanation: "Fasciola hepatica (fixée sur les végétaux d'eau douce).", category: "Trématodes" },
    { question: "La technique d'Adler est utilisée pour :", options: ["Leishmania", "Trypanosoma", "Plasmodium", "Trichomonas"], correctIndex: 0, explanation: "Culture sur milieu NNN.", category: "Technique" },
    { question: "Le complexe Entamoeba histolytica/dispar se différencie par :", options: ["La microscopie", "La biologie moléculaire (PCR) / ELISA", "Le nombre de noyaux", "La taille des kystes"], correctIndex: 1, explanation: "Morphologiquement identiques au microscope.", category: "Diagnostic" },
    { question: "L'indice de Breteau mesure :", options: ["La densité d'Anophèles", "Le nombre de gîtes positifs pour 100 maisons (Aedes)", "Le taux de mortalité", "La parasitémie"], correctIndex: 1, explanation: "Indice entomologique pour la Dengue/Fièvre Jaune.", category: "Entomologie" },
    { question: "Quel médicament est contre-indiqué chez l'enfant < 8 ans ?", options: ["Paracétamol", "Doxycycline", "ACT", "Albendazole"], correctIndex: 1, explanation: "Risque de coloration des dents et atteinte osseuse.", category: "Pharmacologie" },
    { question: "La réaction de Casoni servait au diagnostic de :", options: ["L'Hydatidose", "La Filariose", "L'Amibiase", "Le Paludisme"], correctIndex: 0, explanation: "Intradermo-réaction (peu utilisée aujourd'hui).", category: "Technique" },
    { question: "Quelle est la cible principale de l'Artémisinine dans la cellule ?", options: ["La chaîne respiratoire", "L'ATPase SERCA (PfATP6)", "La paroi", "Les ribosomes"], correctIndex: 1, explanation: "Inhibition du transport du calcium.", category: "Pharmacologie" },
    { question: "Le diagnostic de certitude de l'onchocercose oculaire se fait par :", options: ["Fond d'œil", "Examen à la lampe à fente (microfilaires dans la chambre ant)", "Sérologie", "Scanner"], correctIndex: 1, explanation: "On voit les microfilaires bouger dans l'œil.", category: "Clinique" },
    { question: "Quel parasite possède des 'mésocercaires' ?", options: ["Schistosomes", "Alaria marcianae", "Fasciola", "Taenia"], correctIndex: 1, explanation: "Stade larvaire intermédiaire rare.", category: "Définition" },
    { question: "Le syndrome d'hyper-éosinophilie tropicale est souvent lié à :", options: ["Des filarioses occultes", "Une amibiase", "Un paludisme", "Une gale"], correctIndex: 0, explanation: "Réaction immunitaire massive aux microfilaires.", category: "Clinique" },
    { question: "La 'Mélano-floculation de Henry' était un test pour :", options: ["Leishmania", "Le Paludisme", "La Syphilis", "La Fièvre Jaune"], correctIndex: 1, explanation: "Ancien test basé sur le pigment palustre.", category: "Historique" }
  ]
}
