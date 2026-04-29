// ============================================
// PubMed NCBI API - TOTALEMENT GRATUIT
// Pas besoin de clé API (optionnelle pour +débit)
// ============================================

export interface PubMedResult {
  title: string
  abstract: string
  pmid: string
}

const PARASITO_QUERIES = [
  'Plasmodium falciparum malaria diagnosis',
  'Toxoplasma gondii laboratory diagnosis',
  'Entamoeba histolytica parasitology',
  'Giardia lamblia stool examination',
  'Schistosoma mansoni Africa',
  'Trypanosoma brucei sleeping sickness',
  'Leishmania diagnosis treatment',
  'Ascaris lumbricoides intestinal parasites',
  'hookworm Ancylostoma diagnosis',
  'Taenia solium cysticercosis',
  'malaria thick blood smear',
  'parasitology techniques concentration methods',
  'cryptosporidium immunocompromised',
  'filariasis lymphatic Wuchereria',
  'intestinal parasites tropical Africa diagnosis'
]

export async function fetchPubMedContext(level: string): Promise<string> {
  const query = PARASITO_QUERIES[Math.floor(Math.random() * PARASITO_QUERIES.length)]
  const apiKey = process.env.NCBI_API_KEY ? `&api_key=${process.env.NCBI_API_KEY}` : ''

  try {
    // Step 1: Search for PMIDs
    const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(query)}&retmax=5&retmode=json${apiKey}`
    const searchRes = await fetch(searchUrl, { next: { revalidate: 3600 } })
    const searchData = await searchRes.json()
    const pmids: string[] = searchData.esearchresult?.idlist || []

    if (pmids.length === 0) return getStaticContext(level)

    // Step 2: Fetch abstracts
    const fetchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${pmids.slice(0, 3).join(',')}&retmode=xml${apiKey}`
    const fetchRes = await fetch(fetchUrl, { next: { revalidate: 3600 } })
    const xmlText = await fetchRes.text()

    // Extract abstracts from XML
    const abstracts: string[] = []
    
    // CORRECTION ICI : Utilisation de Array.from pour éviter l'erreur d'itération
    const abstractMatches = Array.from(xmlText.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/g))
    
    for (const match of abstractMatches) {
      const text = match[1].replace(/<[^>]+>/g, '').trim()
      if (text.length > 50) abstracts.push(text.substring(0, 300))
    }

    if (abstracts.length === 0) return getStaticContext(level)
    return `Contexte scientifique récent (PubMed):\n${abstracts.join('\n---\n')}`
  } catch {
    return getStaticContext(level)
  }
}

function getStaticContext(level: string): string {
  const contexts: Record<string, string[]> = {
    debutant: [
      "Le Plasmodium falciparum est le parasite responsable de la forme grave de paludisme. Son diagnostic repose sur la goutte épaisse et le frottis sanguin. Le cycle asexué dure 48h chez l'homme.",
      "Entamoeba histolytica est un protozoaire responsable de l'amibiase. On distingue la forme végétative (trophozoïte) et la forme kystique. Le diagnostic se fait par examen parasitologique des selles.",
      "Giardia lamblia est un flagellé intestinal. Les kystes sont résistants dans l'eau. Le diagnostic repose sur l'examen direct des selles ou la méthode de Baermann.",
      "Les helminthes intestinaux comme Ascaris lumbricoides se diagnostiquent par la technique de Kato-Katz ou l'examen direct des selles. Les œufs ont une morphologie caractéristique.",
    ],
    intermediaire: [
      "La technique de concentration de Ritchie permet de concentrer les parasites dans les selles. Elle utilise du formol et de l'éther. Indiquée pour les kystes de protozoaires et les œufs d'helminthes.",
      "Le test de Knott est utilisé pour la détection des microfilaires dans le sang. Il consiste à lyser les GR et centrifuger. Les microfilaires de Wuchereria bancrofti apparaissent la nuit.",
      "Toxoplasma gondii : la sérologie repose sur la détection des IgM (primo-infection) et IgG (immunité). La PCR sur liquide amniotique est indiquée en cas de suspicion de toxoplasmose congénitale.",
      "Schistosoma mansoni : les œufs à éperon latéral se trouvent dans les selles. La bilharziose intestinale est diagnostiquée par la technique de filtration des selles ou biopsie rectale.",
    ],
    avance: [
      "La résistance du Plasmodium falciparum à la chloroquine est médiée par la mutation pfcrt K76T. Les artémisinines restent efficaces mais des résistances émergentes ont été décrites en Asie du Sud-Est (mutation kelch13).",
      "La leishmaniose viscérale (kala-azar) est diagnostiquée par sérologie (DAT, ELISA rK39), PCR ou myélogramme. L'amphotéricine B liposomale est le traitement de référence. L'antigène urinaire KAtex a une sensibilité de 87%.",
      "En immunodépression (VIH, transplantation), Cryptosporidium parvum provoque des diarrhées profuses résistantes. Le diagnostic repose sur la coloration de Ziehl-Neelsen modifiée ou l'immunofluorescence. Aucun traitement curatif établi.",
      "L'onchocercose (Onchocerca volvulus) se diagnostique par la biopsie cutanée exsangue (skin snip). Le test de Mazzotti confirme le diagnostic. L'ivermectine est le traitement de masse recommandé par l'OMS.",
    ]
  }
  const arr = contexts[level] || contexts['debutant']
  return arr[Math.floor(Math.random() * arr.length)]
}
