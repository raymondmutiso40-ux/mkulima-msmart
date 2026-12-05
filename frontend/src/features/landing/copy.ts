export type Lang = 'en' | 'sw';

const en = {
  signIn: 'Sign in',
  start: 'Explore your farm',
  how: 'See how it works',
  title: 'Better farming starts with knowing your land.',
  sub: 'Manage your fields, monitor crop health and plan farm operations in one place. Use practical crop inspection tools and drone technology to make more informed farming decisions.',
  sample: 'Illustrative crop inspection',
  photoAlt: 'Close-up view of a crop leaf being inspected.',
  crop: 'Maize leaf',
  finding: 'Possible leaf blight symptoms',
  severity: 'Observation',
  severityValue: 'Moderate',
  next: 'Inspect more plants and confirm findings with an agricultural expert.',
  stepsTitle: 'A clearer picture of your farm',
  steps: [
    ['Set up your farm', 'Add your farm, mark field boundaries and record the crops you grow.'],
    ['Monitor your crops', 'Inspect crop photos, review field conditions and follow reported issues.'],
    ['Plan your next move', 'Use farm reports to plan treatment, drone missions and harvest activities.'],
  ],
  featTitle: 'Everything your farm needs in one place',
  feats: [
    ['Crop inspection', 'Review crop photos and identify possible signs of pests and diseases.', 'Available'],
    ['Farm and field management', 'Register farms, map field boundaries and keep farm information organised.', 'Available'],
    ['Harvest planning', 'Review crop progress and harvest-readiness estimates.', 'Available'],
    ['Drone monitoring', 'Plan survey missions and explore simulated drone flights over your fields. Physical drone operations are not yet connected.', 'Demo'],
    ['Targeted spraying', 'Explore simulated spraying missions and treatment coverage. Real spraying requires compatible drone hardware.', 'Demo'],
    ['Farm activity reports', 'Keep track of inspections, findings and planned farm activities.', 'In development'],
  ],
  honestTitle: 'Technology that supports the farmer',
  honest: 'Crop observations and harvest estimates are guidance, not guaranteed diagnoses or predictions. Confirm important decisions with qualified agricultural experts. Drone flight and spraying demonstrations are simulations until compatible physical equipment is connected.',
  footer: 'Mkulima MSmart. Supporting better farming in Kenya.',
};

const sw: typeof en = {
  signIn: 'Ingia',
  start: 'Angalia shamba lako',
  how: 'Tazama jinsi inavyofanya kazi',
  title: 'Kilimo bora huanza kwa kuijua ardhi yako.',
  sub: 'Simamia mashamba yako, fuatilia afya ya mazao na panga shughuli za kilimo sehemu moja. Tumia ukaguzi wa mazao na teknolojia ya ndege zisizo na rubani kufanya maamuzi bora.',
  sample: 'Mfano wa ukaguzi wa zao',
  photoAlt: 'Picha ya karibu ya jani la zao likikaguliwa.',
  crop: 'Jani la mahindi',
  finding: 'Dalili zinazoweza kuashiria ukungu wa majani',
  severity: 'Uchunguzi',
  severityValue: 'Wastani',
  next: 'Kagua mimea mingine na uthibitishe matokeo na mtaalamu wa kilimo.',
  stepsTitle: 'Pata picha kamili ya shamba lako',
  steps: [
    ['Sajili shamba lako', 'Ongeza shamba, weka mipaka ya vitalu na sajili mazao unayolima.'],
    ['Fuatilia mazao yako', 'Kagua picha za mazao, hali ya mashamba na matatizo yaliyoripotiwa.'],
    ['Panga hatua zinazofuata', 'Tumia taarifa za shamba kupanga matibabu, safari za drone na shughuli za mavuno.'],
  ],
  featTitle: 'Mahitaji ya shamba lako sehemu moja',
  feats: [
    ['Ukaguzi wa mazao', 'Kagua picha za mazao na utambue dalili zinazoweza kuashiria wadudu na magonjwa.', 'Inapatikana'],
    ['Usimamizi wa mashamba na vitalu', 'Sajili mashamba, weka mipaka ya vitalu na panga taarifa za shamba.', 'Inapatikana'],
    ['Mipango ya mavuno', 'Kagua maendeleo ya mazao na makadirio ya utayari wa kuvuna.', 'Inapatikana'],
    ['Ufuatiliaji wa drone', 'Panga safari za ukaguzi na uone safari za majaribio za drone. Safari halisi bado hazijaunganishwa.', 'Jaribio'],
    ['Unyunyiziaji wa maeneo maalum', 'Jaribu safari za majaribio za kunyunyizia na ufuatiliaji wa maeneo yaliyofikiwa. Unyunyiziaji halisi unahitaji drone inayofaa.', 'Jaribio'],
    ['Taarifa za shughuli za shamba', 'Fuatilia ukaguzi, matokeo na shughuli za kilimo zilizopangwa.', 'Inaendelea'],
  ],
  honestTitle: 'Teknolojia inayomsaidia mkulima',
  honest: 'Uchunguzi wa mazao na makadirio ya mavuno ni mwongozo tu, si utambuzi au utabiri wa uhakika. Thibitisha maamuzi muhimu na wataalamu wa kilimo. Safari na unyunyiziaji wa drone unaoonyeshwa ni majaribio hadi vifaa halisi viunganishwe.',
  footer: 'Mkulima MSmart. Kusaidia kilimo bora nchini Kenya.',
};

export const copy: Record<Lang, typeof en> = { en, sw };
