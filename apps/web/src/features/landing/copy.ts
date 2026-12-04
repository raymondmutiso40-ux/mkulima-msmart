// Landing page text. Kept separate so the dashboard i18n can absorb it later.
export type Lang = 'en' | 'sw';

const en = {
  signIn: 'Sign in',
  start: 'Start scanning',
  how: 'See how it works',
  title: "Know what's wrong with your crop before it spreads.",
  sub: 'Photograph a leaf or fruit. Mkulima MSmart tells you what it can see, how serious it looks and what to do next, in English or Kiswahili.',
  sample: 'Sample result, for illustration',
  photoAlt: 'A farmer holds her phone up to a maize leaf to photograph it.',
  crop: 'Maize leaf',
  finding: 'Possible leaf blight',
  severity: 'Severity',
  severityValue: 'Moderate',
  next: 'Photograph more leaves and ask an extension officer to confirm.',
  stepsTitle: 'From photo to decision',
  steps: [
    ['Take a photo', 'Photograph one leaf or fruit in daylight. A phone camera is enough.'],
    ['Read the result', 'See what is visible, how serious it looks and whether the plant can recover.'],
    ['Decide what to do', 'Get safe next steps, and a clear note on when to ask an expert.'],
  ],
  featTitle: 'What you can do today',
  feats: [
    ['Crop disease check', 'Upload a photo for an AI assessment of visible symptoms.', 'Available'],
    ['Farm and field map', 'Draw your field boundaries and see their area.', 'Available'],
    ['Harvest readiness', 'See whether a crop looks ready, approaching or not ready. Estimates from photos only.', 'Available'],
    ['Drone monitoring', 'Plan survey missions and watch simulated flights over your fields. Real solar-drone flights are not live yet.', 'Available'],
  ],
  honestTitle: 'Guidance, not a diagnosis',
  honest: 'Results come from AI looking at a photo. They are preliminary. Always confirm with an agricultural expert before you treat your crop or decide when to harvest.',
  footer: 'Mkulima MSmart. Smart farming for Kenya.',
};

const sw: typeof en = {
  signIn: 'Ingia',
  start: 'Anza kuchunguza',
  how: 'Tazama inavyofanya kazi',
  title: 'Jua tatizo la zao lako kabla halijaenea.',
  sub: 'Piga picha ya jani au tunda. Mkulima MSmart inakuambia inachoona, ukubwa wa tatizo na hatua za kuchukua, kwa Kiswahili au Kiingereza.',
  sample: 'Matokeo ya mfano, kwa mchoro tu',
  photoAlt: 'Mkulima ameshika simu yake karibu na jani la mahindi kupiga picha.',
  crop: 'Jani la mahindi',
  finding: 'Huenda ni ukungu wa majani',
  severity: 'Ukubwa wa tatizo',
  severityValue: 'Wastani',
  next: 'Piga picha za majani zaidi na umwombe afisa ugani athibitishe.',
  stepsTitle: 'Kutoka picha hadi uamuzi',
  steps: [
    ['Piga picha', 'Piga picha ya jani au tunda moja mchana. Kamera ya simu inatosha.'],
    ['Soma matokeo', 'Ona kinachoonekana, ukubwa wa tatizo na kama mmea unaweza kupona.'],
    ['Amua hatua', 'Pata hatua salama za kuchukua, na ushauri wa lini kumwomba mtaalamu.'],
  ],
  featTitle: 'Unachoweza kufanya leo',
  feats: [
    ['Ukaguzi wa magonjwa ya mazao', 'Pakia picha upate tathmini ya AI ya dalili zinazoonekana.', 'Inapatikana'],
    ['Ramani ya shamba na vitalu', 'Chora mipaka ya vitalu vyako na uone ukubwa wake.', 'Inapatikana'],
    ['Utayari wa mavuno', 'Ona kama zao linaonekana tayari, linakaribia au bado. Makadirio ya picha tu.', 'Inapatikana'],
    ['Ufuatiliaji kwa ndege isiyo na rubani', 'Panga safari za ukaguzi na utazame safari za majaribio juu ya mashamba yako. Safari halisi za ndege ya jua bado hazijaanza.', 'Inapatikana'],
  ],
  honestTitle: 'Ushauri, si utambuzi rasmi',
  honest: 'Matokeo yanatoka kwa AI inayotazama picha. Ni ya awali. Thibitisha kila mara na mtaalamu wa kilimo kabla ya kutibu zao au kuamua wakati wa kuvuna.',
  footer: 'Mkulima MSmart. Kilimo cha kisasa kwa Kenya.',
};

export const copy: Record<Lang, typeof en> = { en, sw };