export type ExpertiseCategory = 'all' | 'formations' | 'conseil-audit' | 'ingenierie-technique';

export interface ExpertiseDomain {
  id: string;
  index: string;
  category: Exclude<ExpertiseCategory, 'all'>;
  categoryLabel: string;
  title: string;
  summary: string;
  items: string[];
  image: string;
  images?: string[];
  imageAlt: string;
}

export interface IsoStandard {
  code: string;
  title: string;
  scope: string;
  colorHex: string;
}

export interface SectorItem {
  id: string;
  index: string;
  name: string;
  description: string;
  focus: string;
  image: string;
}

export interface AgencyLocation {
  id: 'port-gentil' | 'libreville' | 'franceville' | 'moanda';
  city: string;
  role: string;
  region: string;
  summary: string;
  servicesHighlight: string[];
  phones: string[];
  emails: string[];
  image: string;
}

export interface MethodologyStep {
  step: string;
  title: string;
  description: string;
  deliverable: string;
}

export interface ValueItem {
  index: string;
  title: string;
  description: string;
}

export interface AccreditationItem {
  acronym: string;
  fullName: string;
  scope: string;
  logo?: string;
}

export interface ClientItem {
  name: string;
  sector: string;
  logo?: string;
}

export interface PartnerItem {
  name: string;
  country: string;
  specialty: string;
  logo?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  city: 'Libreville' | 'Port-Gentil' | 'Franceville' | 'Moanda';
  image: string;
}

export const BRAND_INFO = {
  shortName: 'CAHMAC',
  legalName: 'CABINET HSEQ MANAGEMENT CONSULTING SUARL',
  foundedYear: 2012,
  tagline: 'Formations spécialisées · Assistance technique · Conseil',
  motto: 'Nous vous accompagnons dans la réalisation de vos projets',
  logoUrl: '/assets/cahmac/logo-cahmac.png',
  heroImage: '/assets/aistudio/img9_55bd4234.jpeg',
  phones: ['077203280', '062113848'],
  emails: ['service.commercial@cahmac.ga', 'managergeneral.cahmac@gmail.com'],
  headquarters: 'Libreville, Gabon',
};

export const CORPORATE_VIDEO = {
  src: '/assets/aistudio/Video_cahmac_c64fb598.mp4',
  poster: '/assets/aistudio/img9_55bd4234.jpeg',
  durationSeconds: 167,
  durationLabel: '02:47',
} as const;

export const HERO_GALLERY = [
  {
    src: '/assets/aistudio/img9_55bd4234.jpeg',
    label: 'Terminal portuaire & levage lourd · AGL / RUBiS',
  },
  {
    src: '/assets/aistudio/img_extinction_incendie_c21d837a.webp',
    label: 'Exercice pratique de lutte incendie sur site',
  },
  {
    src: '/assets/aistudio/img1_f1e0c691.jpeg',
    label: 'Équipe CAHMAC en inspection technique sur site industriel',
  },
  {
    src: '/assets/aistudio/img4_fa4232ae.jpeg',
    label: 'Supervision et consignation en installation électrique industrielle',
  },
] as const;

/**
 * Provides calibrated crop & object-position framing per real CAHMAC photograph
 * (e.g., cropping bottom camera bar on img1 and keeping faces/helmets cleanly framed on portraits).
 */
export function getRealImageObjectClass(src: string): string {
  if (src.includes('img1_f1e0c691')) {
    return 'object-cover object-[50%_14%] scale-[1.16] origin-top';
  }
  if (
    src.includes('img2_bc6a821a') ||
    src.includes('img3_2acf9773') ||
    src.includes('img4_fa4232ae') ||
    src.includes('img6_9df63afa') ||
    src.includes('img7_02e4ecdb') ||
    src.includes('img10_0feaee5c') ||
    src.includes('img11_a94b7220') ||
    src.includes('img12_ca761c0a')
  ) {
    return 'object-cover object-[50%_20%]';
  }
  return 'object-cover object-center';
}

export const KEY_PILLARS = [
  'Formation professionnelle',
  'Assistance technique',
  'Conseil stratégique',
  'Audit et Inspection',
  'Certification et Conformité',
];

export const COMPANY_IMPACT_GOALS = [
  'Amélioration de la performance opérationnelle',
  'Gestion et maîtrise des risques industriels',
  'Conformité réglementaire nationale et internationale',
  'Renforcement durable des compétences métiers',
];

export const VISION_PILLARS = [
  {
    index: '01',
    title: 'La formation technique',
    detail: 'Montée en qualification des opérateurs, techniciens et superviseurs.',
  },
  {
    index: '02',
    title: 'L’ingénierie environnementale',
    detail: 'Études d’impact, bilans carbone et gestion durable des sites.',
  },
  {
    index: '03',
    title: 'Le management QHSE',
    detail: 'Déploiement de systèmes intégrés Qualité, Hygiène, Sécurité et Environnement.',
  },
  {
    index: '04',
    title: 'L’inspection industrielle',
    detail: 'Contrôle réglementaire des équipements de levage, engins et soudures.',
  },
];

export const MISSION_AXES = [
  {
    index: '01',
    title: 'La maîtrise des risques',
    description: 'Identifier, évaluer et prévenir les aléas humains, techniques et environnementaux sur site.',
  },
  {
    index: '02',
    title: 'La conformité réglementaire',
    description: 'Aligner vos opérations sur les exigences gabonaises (DGEPN, DGTT, AGANOR) et normes ISO.',
  },
  {
    index: '03',
    title: 'L’amélioration des performances',
    description: 'Structurer vos processus qualité et énergie pour optimiser la productivité et la fiabilité.',
  },
  {
    index: '04',
    title: 'La formation des ressources humaines',
    description: 'Doter vos équipes des habilitations sécurité, techniques et managériales indispensables.',
  },
];

export const CORE_VALUES: ValueItem[] = [
  {
    index: '01',
    title: 'Satisfaction client',
    description:
      'La satisfaction client mesure l’écart entre les attentes d’un client et l’expérience réelle vécue avec nos prestations sur le terrain.',
  },
  {
    index: '02',
    title: 'Excellence',
    description:
      'La recherche constante de la plus haute qualité, combinant rigueur méthodologique, mérite technique et dévouement dans chaque mission.',
  },
  {
    index: '03',
    title: 'Professionnalisme',
    description:
      'La compétence éprouvée, le sérieux et l’éthique de nos experts dans l’exercice de leur métier, loin de tout amateurisme.',
  },
  {
    index: '04',
    title: 'Innovation',
    description:
      'Créer de la valeur en introduisant des solutions adaptées et améliorées pour résoudre durablement les enjeux industriels complexes.',
  },
];

export const EXPERTISE_CATEGORIES: { id: ExpertiseCategory; label: string }[] = [
  { id: 'all', label: 'Tous les domaines (9)' },
  { id: 'formations', label: 'Formations (4)' },
  { id: 'conseil-audit', label: 'Audit, Conseil & ISO (3)' },
  { id: 'ingenierie-technique', label: 'Environnement & Inspection (2)' },
];

export const EXPERTISE_DOMAINS: ExpertiseDomain[] = [
  {
    id: 'formation-professionnelle',
    index: '01',
    category: 'formations',
    categoryLabel: 'Formations',
    title: 'Formation professionnelle',
    summary:
      'Parcours certifiants pour les entreprises et formation initiale QHSE dédiée aux particuliers.',
    items: [
      'Formation initiale QHSE (particuliers)',
      'Formation HSE',
      'Formation QHSE',
      'Formation industrielle',
      'Formation management',
      'Formation technique',
    ],
    image: '/assets/aistudio/img6_9df63afa.jpeg',
    images: [
      '/assets/aistudio/img6_9df63afa.jpeg',
      '/assets/aistudio/img4_fa4232ae.jpeg',
    ],
    imageAlt: 'Formateur HSE équipé d’EPI animant une session pratique en installation industrielle',
  },
  {
    id: 'assistance-technique',
    index: '02',
    category: 'conseil-audit',
    categoryLabel: 'Conseil & Assistance',
    title: 'Assistance technique',
    summary: 'Déploiement d’experts dédiés sur vos chantiers et sites industriels pour piloter la conformité au quotidien.',
    items: [
      'Supervision HSE',
      'Assistance technique projet',
      'Mise en place système QHSE',
      'Suivi chantier',
    ],
    image: '/assets/aistudio/img7_02e4ecdb.jpeg',
    images: [
      '/assets/aistudio/img7_02e4ecdb.jpeg',
      '/assets/aistudio/img1_f1e0c691.jpeg',
    ],
    imageAlt: 'Superviseurs et ingénieurs CAHMAC en assistance technique sur site industriel',
  },
  {
    id: 'audits-inspections',
    index: '03',
    category: 'conseil-audit',
    categoryLabel: 'Audit & Conformité',
    title: 'Audits & Inspections',
    summary: 'Évaluations indépendantes de vos systèmes de management et vérifications de conformité sur le terrain.',
    items: [
      'Audit QHSE',
      'Audit ISO',
      'Inspection industrielle',
      'Inspection des équipements',
    ],
    image: '/assets/aistudio/img2_bc6a821a.jpeg',
    images: [
      '/assets/aistudio/img2_bc6a821a.jpeg',
      '/assets/aistudio/img10_0feaee5c.jpeg',
    ],
    imageAlt: 'Inspectrice CAHMAC apposant un macaron QR de conformité sur un engin élévateur',
  },
  {
    id: 'certification-conformite',
    index: '04',
    category: 'conseil-audit',
    categoryLabel: 'Normes ISO',
    title: 'Certification & Conformité',
    summary: 'Accompagnement complet vers la certification selon les référentiels internationaux majeurs.',
    items: [
      'ISO 9001 · Management de la Qualité',
      'ISO 45001 · Santé et Sécurité au Travail',
      'ISO 14001 · Management de l’Environnement',
      'ISO 50001 · Management de l’Énergie',
    ],
    image: '/assets/aistudio/img8_07fcb2e1.jpeg',
    images: [
      '/assets/aistudio/img8_07fcb2e1.jpeg',
      '/assets/aistudio/img5_f413a859.jpeg',
    ],
    imageAlt: 'Signalétique et fiche de consignation réglementaire sur installation industrielle',
  },
  {
    id: 'etude-environnementale',
    index: '05',
    category: 'ingenierie-technique',
    categoryLabel: 'Ingénierie Environnementale',
    title: 'Étude environnementale',
    summary: 'Maîtrise de l’empreinte écologique de vos projets industriels et conformité aux directives DGEPN.',
    items: [
      'Étude d’impact environnemental',
      'Audit environnemental',
      'Bilan carbone',
      'Gestion environnementale',
    ],
    image: '/assets/aistudio/img1_f1e0c691.jpeg',
    imageAlt: 'Équipe CAHMAC effectuant des mesures de contrôle environnemental sur site industriel',
  },
  {
    id: 'inspection-industrielle',
    index: '06',
    category: 'ingenierie-technique',
    categoryLabel: 'Contrôle Réglementaire',
    title: 'Inspection industrielle',
    summary: 'Contrôles techniques critiques pour prévenir les défaillances mécaniques et sécuriser les manœuvres.',
    items: [
      'Inspection des équipements de levage',
      'Inspection des engins de chantier',
      'Inspection des échafaudages',
      'Inspection de soudures',
    ],
    image: '/assets/aistudio/img11_a94b7220.jpeg',
    images: [
      '/assets/aistudio/img11_a94b7220.jpeg',
      '/assets/aistudio/img12_ca761c0a.jpeg',
      '/assets/aistudio/img10_0feaee5c.jpeg',
    ],
    imageAlt: 'Inspecteur CAHMAC vérifiant des manilles et élingues de levage industriel',
  },
  {
    id: 'formations-specialisees',
    index: '07',
    category: 'formations',
    categoryLabel: 'Formations',
    title: 'Formations spécialisées',
    summary: 'Modules avancés destinés aux coordinateurs, chefs de projets et responsables logistiques.',
    items: [
      'Superviseur HSE',
      'Gestion des projets',
      'Logistique',
      'Management QHSE avancé',
    ],
    image: '/assets/aistudio/img4_fa4232ae.jpeg',
    images: [
      '/assets/aistudio/img4_fa4232ae.jpeg',
      '/assets/aistudio/img9_55bd4234.jpeg',
    ],
    imageAlt: 'Équipe technique en session de supervision et coordination opérationnelle sur site',
  },
  {
    id: 'formations-securite',
    index: '08',
    category: 'formations',
    categoryLabel: 'Formations',
    title: 'Formations sécurité',
    summary: 'Entraînements pratiques à la gestion des urgences, secours au travail et risques majeurs.',
    items: [
      'Sauveteur secouriste du travail (SST)',
      'Lutte incendie',
      'Risques industriels',
      'Habilitation ATEX',
    ],
    image: '/assets/aistudio/img1_formation_SST__GPM-POG_d951b822.jpg',
    images: [
      '/assets/aistudio/img1_formation_SST__GPM-POG_d951b822.jpg',
      '/assets/aistudio/img_extinction_incendie_c21d837a.webp',
    ],
    imageAlt: 'Formation pratique SST (Sauveteur Secouriste du Travail) et exercice de lutte incendie',
  },
  {
    id: 'formations-techniques',
    index: '09',
    category: 'formations',
    categoryLabel: 'Formations',
    title: 'Formations techniques',
    summary: 'Qualification opérationnelle des techniciens sur le levage, la maintenance et les habilitations réglementaires.',
    items: [
      'Levage et élingage',
      'Maintenance industrielle',
      'Sécurité industrielle',
      'Habilitations électriques et techniques',
    ],
    image: '/assets/aistudio/img3_2acf9773.jpeg',
    images: [
      '/assets/aistudio/img3_2acf9773.jpeg',
      '/assets/aistudio/img5_f413a859.jpeg',
      '/assets/aistudio/img11_a94b7220.jpeg',
    ],
    imageAlt: 'Formation pratique aux habilitations électriques, consignation et levage industriel',
  },
];

export const ISO_STANDARDS: IsoStandard[] = [
  {
    code: 'ISO 9001',
    title: 'Management de la Qualité',
    scope: 'Structuration des processus, satisfaction client et amélioration continue.',
    colorHex: '#0284C7',
  },
  {
    code: 'ISO 45001',
    title: 'Santé & Sécurité au Travail',
    scope: 'Prévention des accidents du travail, maîtrise des risques et culture sécurité.',
    colorHex: '#D97706',
  },
  {
    code: 'ISO 14001',
    title: 'Management de l’Environnement',
    scope: 'Réduction des impacts écologiques, gestion des déchets et conformité réglementaire.',
    colorHex: '#10B981',
  },
  {
    code: 'ISO 50001',
    title: 'Management de l’Énergie',
    scope: 'Performance énergétique, sobriété des installations et maîtrise des coûts.',
    colorHex: '#64748B',
  },
];

export const INTERVENTION_SECTORS: SectorItem[] = [
  {
    id: 'petroliere',
    index: '01',
    name: 'Industrie pétrolière',
    description: 'Supervision HSE offshore/onshore, formations ATEX, lutte incendie et inspections d’équipements sous pression et levage.',
    focus: 'Offshore & Onshore · ATEX · Supervision HSE',
    image: '/assets/aistudio/img6_9df63afa.jpeg',
  },
  {
    id: 'miniere',
    index: '02',
    name: 'Industrie minière',
    description: 'Contrôle des engins lourds, études d’impact environnemental, sécurité sur carrière et suivi sanitaire des équipes.',
    focus: 'Engins miniers · Études EIE · Haut-Ogooué',
    image: '/assets/aistudio/img1_f1e0c691.jpeg',
  },
  {
    id: 'transport',
    index: '03',
    name: 'Transport & Logistique',
    description: 'Formations agréées DGTT, sécurité routière et ferroviaire, gestion des matières dangereuses et audits logistiques.',
    focus: 'Agrément DGTT · Flottes & Rail · Logistique',
    image: '/assets/aistudio/img2_bc6a821a.jpeg',
  },
  {
    id: 'btp',
    index: '04',
    name: 'BTP & Infrastructures',
    description: 'Inspection des échafaudages et grues, suivi HSE chantier, habilitations travail en hauteur et SST.',
    focus: 'Suivi chantier · Échafaudages · Levage',
    image: '/assets/aistudio/img12_ca761c0a.jpeg',
  },
  {
    id: 'energie',
    index: '05',
    name: 'Énergie',
    description: 'Déploiement ISO 50001, habilitations électriques, bilans carbone et maintenance préventive sécurisée.',
    focus: 'ISO 50001 · Habilitations · Bilan carbone',
    image: '/assets/aistudio/img3_2acf9773.jpeg',
  },
  {
    id: 'portuaire',
    index: '06',
    name: 'Industrie portuaire',
    description: 'Sûreté et sécurité des terminaux maritimes, inspection des portiques de levage et gestion des risques portuaires.',
    focus: 'Terminaux maritimes · Levage lourd · QHSE',
    image: '/assets/aistudio/img9_55bd4234.jpeg',
  },
];

export const METHODOLOGY_STEPS: MethodologyStep[] = [
  {
    step: '01',
    title: 'Analyse du besoin',
    description:
      'Immersion initiale avec vos directions techniques et RH pour cerner vos contraintes opérationnelles, effectifs et échéances réglementaires.',
    deliverable: 'Cahier de cadrage opérationnel',
  },
  {
    step: '02',
    title: 'Diagnostic',
    description:
      'Évaluation factuelle sur site des écarts QHSE, de l’état des équipements ou du niveau de compétence des équipes face aux normes applicables.',
    deliverable: 'Rapport d’audit et cartographie des risques',
  },
  {
    step: '03',
    title: 'Proposition technique',
    description:
      'Élaboration d’un programme sur mesure détaillant les modules de formation, le protocole d’inspection ou la feuille de route ISO.',
    deliverable: 'Offre technique et calendrier d’intervention',
  },
  {
    step: '04',
    title: 'Mise en œuvre',
    description:
      'Déploiement terrain par nos formateurs, auditeurs et inspecteurs certifiés dans le respect strict des procédures de sécurité.',
    deliverable: 'Sessions pratiques, inspections ou système déployé',
  },
  {
    step: '05',
    title: 'Suivi et amélioration',
    description:
      'Contrôle post-intervention, délivrance des attestations officielles et accompagnement continu pour pérenniser la performance.',
    deliverable: 'Certificats, KPIs de conformité et plan d’action',
  },
];

export const COMMITMENTS = [
  { index: '01', label: 'Sécurité', detail: 'Zéro compromis sur l’intégrité physique et la prévention des risques.' },
  { index: '02', label: 'Qualité', detail: 'Livrables audités et conformes aux standards internationaux.' },
  { index: '03', label: 'Performance', detail: 'Impact mesurable sur la productivité et la fiabilité de vos sites.' },
  { index: '04', label: 'Satisfaction client', detail: 'Réactivité d’exécution et accompagnement de bout en bout.' },
];

export const WHY_CAHMAC = [
  { title: 'Expertise reconnue', detail: 'Plus d’une décennie d’expérience terrain auprès des leaders industriels depuis 2012.' },
  { title: 'Solutions adaptées', detail: 'Ingénierie pédagogique et technique calibrée aux réalités de chaque site.' },
  { title: 'Réactivité', detail: 'Déploiement rapide grâce à notre siège social de Libreville et nos trois agences au Gabon.' },
  { title: 'Accompagnement complet', detail: 'De l’analyse initiale jusqu’à la certification et au suivi post-mission.' },
];

export const AGENCIES: AgencyLocation[] = [
  {
    id: 'libreville',
    city: 'Libreville',
    role: 'Siège Social · Direction & Institutions',
    region: 'Estuaire',
    summary:
      'Siège social de CAHMAC, relais stratégique auprès des directions générales, institutions publiques, entreprises de BTP, transport et énergie. Pilotage des démarches de certification ISO et des études environnementales.',
    servicesHighlight: ['Certification ISO 9001/45001/14001', 'Études d’impact DGEPN', 'Formations management & SST'],
    phones: ['077203280', '062113848'],
    emails: ['service.commercial@cahmac.ga', 'managergeneral.cahmac@gmail.com'],
    image: '/assets/cahmac/agence-libreville.jpg',
  },
  {
    id: 'port-gentil',
    city: 'Port-Gentil',
    role: 'Agence · Pôle Pétrolier & Portuaire',
    region: 'Ogooué-Maritime',
    summary:
      'Agence implantée au cœur de l’activité pétrolière et maritime du Gabon. Centre de coordination pour la supervision offshore/onshore, les formations sécurité (ATEX, lutte incendie) et l’inspection portuaire.',
    servicesHighlight: ['Formations ATEX & Incendie', 'Inspection levage & portuaire', 'Supervision HSE offshore'],
    phones: ['077203280', '062113848'],
    emails: ['service.commercial@cahmac.ga', 'managergeneral.cahmac@gmail.com'],
    image: '/assets/cahmac/agence-port-gentil.jpg',
  },
  {
    id: 'franceville',
    city: 'Franceville',
    role: 'Agence · Pôle Haut-Ogooué & Industries',
    region: 'Haut-Ogooué',
    summary:
      'Agence régionale dédiée aux grands chantiers d’infrastructures, à la logistique ferroviaire et aux opérateurs industriels du sud-est gabonais.',
    servicesHighlight: ['Formations professionnelles & BTP', 'Audits QHSE multi-sites', 'Habilitations techniques'],
    phones: ['077203280', '062113848'],
    emails: ['service.commercial@cahmac.ga', 'managergeneral.cahmac@gmail.com'],
    image: '/assets/cahmac/agence-franceville.jpg',
  },
  {
    id: 'moanda',
    city: 'Moanda',
    role: 'Agence · Pôle Minier & Contrôle Engins',
    region: 'Haut-Ogooué',
    summary:
      'Agence de proximité au cœur du bassin minier gabonais pour l’inspection des engins lourds de chantier, la maintenance sécurisée et le suivi environnemental.',
    servicesHighlight: ['Inspection engins miniers', 'Sécurité industrielle & levage', 'Suivi environnemental'],
    phones: ['077203280', '062113848'],
    emails: ['service.commercial@cahmac.ga', 'managergeneral.cahmac@gmail.com'],
    image: '/assets/cahmac/agence-moanda.jpg',
  },
];

export const ACCREDITATIONS: AccreditationItem[] = [
  {
    acronym: 'DGEPN',
    fullName: 'Direction Générale de l’Environnement et de la Protection de la Nature',
    scope: 'Agrément pour les études d’impact et audits environnementaux.',
    logo: '/assets/aistudio/logo-DGEPN_25e14a37.jpeg',
  },
  {
    acronym: 'DGTT',
    fullName: 'Direction Générale des Transports Terrestres',
    scope: 'Agrément pour les formations sécurité routière et transport.',
    logo: '/assets/aistudio/logo-DGTT_8b413277.jpeg',
  },
  {
    acronym: 'MENICFP',
    fullName: 'Ministère de l’Éducation Nationale, de l’Instruction Civique et de la Formation Professionnelle',
    scope: 'Reconnaissance officielle des parcours de formation professionnelle.',
    logo: '/assets/aistudio/logo-MENICFP_802e49be.jpeg',
  },
  {
    acronym: 'AGANOR',
    fullName: 'Agence Gabonaise de Normalisation',
    scope: 'Conformité aux référentiels normatifs nationaux et certification.',
    logo: '/assets/aistudio/logo-AGANOR_09512073.png',
  },
];

export const CLIENTS: ClientItem[] = [
  { name: 'AGL', sector: 'Africa Global Logistics', logo: '/assets/aistudio/logo-AGL_dbdf977e.png' },
  { name: 'COMILOG', sector: 'Industrie minière', logo: '/assets/aistudio/logo-COMILOG_b0d5d39b.png' },
  { name: 'SOGARA', sector: 'Raffinage pétrolier', logo: '/assets/aistudio/logo-SOGARA_c280ee03.png' },
  { name: 'SOBRAGA', sector: 'Les Boissons du Gabon', logo: '/assets/aistudio/logo-SOBRAGA_3d7b0a61.png' },
  { name: 'MIKA Services', sector: 'BTP & Logistique', logo: '/assets/aistudio/logo-MIKA_SERVICE_298dcfdd.png' },
  { name: 'SETRAG', sector: 'Exploitation Transgabonais', logo: '/assets/aistudio/logo-SETRAG_a21c38bd.jpeg' },
  { name: 'ETSL', sector: 'Transport & Logistique', logo: '/assets/aistudio/logo-ETSL_c2d5800c.jpeg' },
  { name: 'ENGEN', sector: 'Distribution énergétique', logo: '/assets/aistudio/logo-ENGEN_5d827c49.jpeg' },
  { name: 'ADCHIM', sector: 'Groupe ALM International', logo: '/assets/aistudio/logo-ADCHIM_f61a0b11.jpeg' },
  { name: 'DHL', sector: 'Logistique internationale', logo: '/assets/aistudio/logo-DHL_d82ed988.jpg' },
  { name: 'CIMAF', sector: 'Cimenterie', logo: '/assets/aistudio/logo-CIMAF_75d58089.jpeg' },
  { name: 'CNEE', sector: 'Eau & Électricité', logo: '/assets/aistudio/logo-CNEE_ebf0a040.jpeg' },
  { name: 'GPM', sector: 'Gabon Port Management SA', logo: '/assets/aistudio/logo-GPM_9df49901.jpeg' },
  { name: 'ITG', sector: 'Industrie & Services' },
  { name: 'Groupe SOGAFRIC', sector: 'Industrie & Équipements' },
];

export const PARTNERS: PartnerItem[] = [
  {
    name: 'GABON TRAINING',
    country: 'Gabon',
    specialty: 'Formation & Ingénierie pédagogique',
    logo: '/assets/aistudio/logo-GABON-TRANING_3e6f47dd.png',
  },
  {
    name: 'ECOTONE',
    country: 'Gabon',
    specialty: 'Ingénierie écologique',
    logo: '/assets/aistudio/logo-ECOTONE_0fb90a3f.jpeg',
  },
  {
    name: 'GFEC',
    country: 'Gabon',
    specialty: 'Global Forest Environment Consulting',
    logo: '/assets/aistudio/logo-GFEC_f6a9199a.png',
  },
  { name: 'SMARTTEC', country: 'Tunisie', specialty: 'Expertise technique & Conseil' },
  { name: 'ARIM PERFORMANCE', country: 'Maroc', specialty: 'Management & Performance' },
  { name: 'TECHWIN', country: 'Tunisie', specialty: 'Solutions industrielles' },
  { name: 'ENVIROPASS', country: 'Gabon', specialty: 'Conformité environnementale' },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'antoine-guitzombi',
    name: 'GUITZOMBI antoine',
    role: 'Fondateur',
    city: 'Libreville',
    image: '/assets/aistudio/ANTOINE_GUITZOMBI__fondateur_dbc3f290.jpg',
  },
  {
    id: 'paulin-oyame',
    name: 'OYAME paulin',
    role: 'Manager Général',
    city: 'Libreville',
    image: '/assets/aistudio/PAULIN_OYAME_manager_g_n_ral_619aac02.jpg',
  },
  {
    id: 'jules-francis-imalet',
    name: 'IMALET jules francis',
    role: 'Responsable Administratif et Financier · CAHMAC Siège',
    city: 'Libreville',
    image: '/assets/aistudio/Jules_Francis_IMALET_e83246c1.jpeg',
  },
  {
    id: 'landry-edou-toung',
    name: 'EDOU TOUNG landry',
    role: 'Responsable QHSE & Formations',
    city: 'Libreville',
    image: '/assets/aistudio/LANDRY_EDOU_TOUNG_Responsable_QHSE_et_formations_4f76d7e9.jpg',
  },
  {
    id: 'gwen-darren-nkolo',
    name: 'NKOLO gwen darren',
    role: 'Responsable Inspection & Chef d’Agence par intérim',
    city: 'Port-Gentil',
    image:
      '/assets/aistudio/GWEN_DARREN_NKOLO__Responsable_inspection_et_Chef_d_agence_par_interim_agence_de_Port-Gentil_3e8701de.jpg',
  },
  {
    id: 'bernard-gage-pangou',
    name: 'PANGOU KOUSSOU NZENGUI bernard gage',
    role: 'Chef d’Agence',
    city: 'Franceville',
    image:
      '/assets/aistudio/PANGOU_KOUSSOU_NZENGUI_BERNARD_Gage_chef_d_agence_franceville_c70891d4.jpg',
  },
  {
    id: 'brendaly-mbenangoye',
    name: 'MBENANGOYE LIMBILA brendaly',
    role: 'Formatrice & Chef d’Agence par intérim',
    city: 'Moanda',
    image:
      '/assets/aistudio/MBENANGOYE_LIMBILA_Brendaly_Formatrice_et_chef_d_agence_par_interim_a_Moanda_862db78e.jpg',
  },
  {
    id: 'wilma-ndombonangoye',
    name: 'NDOMBONANGOYE MATSOU wilma',
    role: 'Inspecteur',
    city: 'Moanda',
    image: '/assets/aistudio/NDOMBONANGOYE_MATSOU_Wilma_inspecteur_f2f394a0.jpg',
  },
  {
    id: 'wendy-sysley-tigatsia',
    name: 'TIGATSIA wendy sysley',
    role: 'Assistante de Direction',
    city: 'Libreville',
    image: '/assets/aistudio/TIGATSIA_WENDY_SYSLEY_Assistante_de_direction_Libreville_7dd21898.jpg',
  },
  {
    id: 'mariama-koumba',
    name: 'KOUMBA mariama',
    role: 'Assistante RH & HSE',
    city: 'Libreville',
    image: '/assets/aistudio/KOUMBA_mariama_assistante_RH___HSE_Libreville_9915cded.jpg',
  },
  {
    id: 'yves-stephane-atsame',
    name: 'ATSAME ZEH EKOME yves stéphane',
    role: 'Assistant QHSE',
    city: 'Libreville',
    image:
      '/assets/aistudio/ATSAME_ZEH_EKOME_Yves_St_phane_Assistant_QHSE_agence_de_Libreville_a0b75986.jpg',
  },
  {
    id: 'syndi-francia-moubeyi',
    name: 'MOUBEYI BOUSSOUGOU syndi francia',
    role: 'Secrétaire Technique Inspection & Chargée de la Formation',
    city: 'Libreville',
    image:
      '/assets/aistudio/MOUBEYI_BOUSSOUGOU_Syndi_Francia_secretaire_technique_inspection_et_charg__de_la_formation_agence_de_libreville_680c1adb.jpg',
  },
  {
    id: 'lucia-grace-moussirou',
    name: 'MOUSSIROU lucia grace',
    role: 'Inspectrice Assistante & Agent Commercial',
    city: 'Libreville',
    image:
      '/assets/aistudio/MOUSSIROU_Lucia_Grace_inspecteur_assistant__Agent_commercial_agence_de_Libreville_79c49f6a.jpg',
  },
  {
    id: 'gloire-jeannette-ndzienghe',
    name: 'NDZIENGHE gloire jeannette',
    role: 'Assistante QHSE & Formatrice',
    city: 'Franceville',
    image:
      '/assets/aistudio/NDZIENGHE_Gloire_Jeannette_Assistante_QHSE_et_formatrice_agence_de_Franceville_01845af3.jpg',
  },
  {
    id: 'lyse-zincia-magotsi-nzamba',
    name: 'MAGOTSI NZAMBA lyse zincia',
    role: 'Assistante Administrative et Commerciale',
    city: 'Port-Gentil',
    image: '/assets/aistudio/MAGOTSI_NZAMBA_Lyse_Zincia_35e1903c.jpg',
  },
  {
    id: 'josee-epassaga',
    name: 'EPASSAGA josée',
    role: 'Assistante QHSE & Formation',
    city: 'Libreville',
    image:
      '/assets/aistudio/EPASSAGA_Jos_e__assistante_QHSE_et_formation_Libreville_2bcbf331.jpeg',
  },
];
