import {
  ACCREDITATIONS,
  AGENCIES,
  AccreditationItem,
  AgencyLocation,
  BRAND_INFO,
  CLIENTS,
  COMMITMENTS,
  COMPANY_IMPACT_GOALS,
  CORE_VALUES,
  ClientItem,
  EXPERTISE_CATEGORIES,
  EXPERTISE_DOMAINS,
  ExpertiseCategory,
  ExpertiseDomain,
  INTERVENTION_SECTORS,
  ISO_STANDARDS,
  IsoStandard,
  KEY_PILLARS,
  METHODOLOGY_STEPS,
  MISSION_AXES,
  MethodologyStep,
  PARTNERS,
  PartnerItem,
  SectorItem,
  TEAM_MEMBERS,
  TeamMember,
  VISION_PILLARS,
  ValueItem,
  WHY_CAHMAC,
} from '../data/cahmacData';

export type Language = 'fr' | 'en';
export type Theme = 'dark' | 'light';
export type FaqCategory = 'all' | 'formations' | 'iso' | 'inspections' | 'devis';

export interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  categoryLabel: string;
  question: string;
  answer: string;
}

export interface LocalizedContent {
  documentTitle: string;
  brand: {
    legalName: string;
    tagline: string;
    motto: string;
    headquarters: string;
  };
  preloader: {
    subtitle: string;
    status: string;
    ariaLabel: string;
  };
  nav: {
    links: { href: string; label: string }[];
    cta: string;
    openMenu: string;
    closeMenu: string;
  };
  controls: {
    themeLabel: string;
    light: string;
    dark: string;
    langLabel: string;
  };
  hero: {
    kicker: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineLine3: string;
    description: string;
    ctaPrimary: string;
    ctaSecondary: string;
    watchVideoCta: string;
    pillarsHeading: string;
    pillarsBadge: string;
    keyPillars: string[];
    proofStrip: { metric: string; label: string }[];
    heroImageAlt: string;
  };
  videoShowcase: {
    kicker: string;
    headline: string;
    subtitle: string;
    badgeDuration: string;
    overlayTitle: string;
    overlaySubtitle: string;
    playButtonLabel: string;
    pauseButtonLabel: string;
    muteLabel: string;
    unmuteLabel: string;
    fullscreenLabel: string;
    chapterPrefix: string;
    chapters: {
      index: string;
      timeSeconds: number;
      timeLabel: string;
      title: string;
      detail: string;
    }[];
  };
  visionMission: {
    kicker: string;
    headline: string;
    introPrefix: string;
    introSuffix: string;
    impactGoals: string[];
    photoCaptionKicker: string;
    photoCaptionText: string;
    photoAlt: string;
    fieldGallery: {
      src: string;
      kicker: string;
      caption: string;
    }[];
    visionKicker: string;
    visionTitle: string;
    visionPillars: { index: string; title: string; detail: string }[];
    missionKicker: string;
    missionTitle: string;
    missionAxes: { index: string; title: string; description: string }[];
    valuesKicker: string;
    valuesTitle: string;
    valuesSubtitle: string;
    valueTag: string;
    coreValues: ValueItem[];
    whyCahmac: { title: string; detail: string }[];
    team: {
      kicker: string;
      title: string;
      subtitle: string;
      allCitiesLabel: string;
      prevLabel: string;
      nextLabel: string;
      playLabel: string;
      pauseLabel: string;
      members: TeamMember[];
    };
  };
  faq: {
    kicker: string;
    headline: string;
    subtitle: string;
    expandAll: string;
    collapseAll: string;
    ctaLabel: string;
    categories: { id: FaqCategory; label: string }[];
    items: FaqItem[];
  };
  expertise: {
    kicker: string;
    headline: string;
    subtitle: string;
    categories: { id: ExpertiseCategory; label: string }[];
    searchPlaceholder: string;
    searchAria: string;
    selectedSingular: string;
    selectedPlural: string;
    finalizeQuote: string;
    emptyPrefix: string;
    resetFilters: string;
    addToQuote: string;
    addedToQuote: string;
    domains: ExpertiseDomain[];
    individualTraining: {
      id: string;
      kicker: string;
      title: string;
      summary: string;
      badge: string;
      image: string;
      imageAlt: string;
      highlights: string[];
      ctaSelect: string;
      ctaSelected: string;
    };
    isoKicker: string;
    isoTitle: string;
    isoAction: string;
    isoBadge: string;
    isoStandards: IsoStandard[];
  };
  sectors: {
    kicker: string;
    headline: string;
    subtitle: string;
    sectorTag: string;
    requestAction: string;
    playLabel: string;
    pauseLabel: string;
    items: SectorItem[];
  };
  methodology: {
    kicker: string;
    headline: string;
    subtitle: string;
    deliverablePrefix: string;
    steps: MethodologyStep[];
    commitmentsKicker: string;
    commitments: { index: string; label: string; detail: string }[];
  };
  agenciesTrust: {
    kicker: string;
    headline: string;
    tabAria: string;
    headquartersPrefix: string;
    agencyPrefix: string;
    zonePriorities: string;
    ctaHeadquartersPrefix: string;
    ctaPrefix: string;
    playLabel: string;
    pauseLabel: string;
    agencies: AgencyLocation[];
    accreditationsKicker: string;
    accreditationsTitle: string;
    accreditations: AccreditationItem[];
    clientsKicker: string;
    clientsTitle: string;
    clients: ClientItem[];
    partnersKicker: string;
    partnersTitle: string;
    partners: PartnerItem[];
  };
  quote: {
    kicker: string;
    headline: string;
    subtitle: string;
    step1Title: string;
    step1Subtitle: string;
    step2Title: string;
    step2Subtitle: string;
    stepLabel: string;
    clientTypeLabel: string;
    clientTypes: {
      company: string;
      companyHint: string;
      individual: string;
      individualHint: string;
    };
    stepAgency: string;
    headquartersBadge: string;
    directLine: string;
    directLineHint: string;
    stepDomains: string;
    individualFocusHint: string;
    showOtherDomains: string;
    hideOtherDomains: string;
    customNeedOption: string;
    selectedCountSuffix: string;
    nextStepCta: string;
    backStepCta: string;
    editSelection: string;
    optionalTag: string;
    companyLabel: string;
    companyPlaceholder: string;
    nameLabel: string;
    namePlaceholder: string;
    individualNameLabel: string;
    individualNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    sectorLabel: string;
    otherSector: string;
    volumeLabel: string;
    volumes: string[];
    individualVolumeLabel: string;
    detailsLabel: string;
    detailsPlaceholder: string;
    individualDetailsPlaceholder: string;
    submitPrefix: string;
    errors: {
      company: string;
      contactName: string;
      email: string;
      phone: string;
      services: string;
    };
    confirmation: {
      badgePrefix: string;
      titlePrefix: string;
      titleSuffix: string;
      description: string;
      sendEmail: string;
      copySummary: string;
      copied: string;
      editRequest: string;
      customNeed: string;
      summaryLabels: {
        ref: string;
        profile: string;
        agency: string;
        company: string;
        contact: string;
        email: string;
        phone: string;
        sector: string;
        volume: string;
        domains: string;
        details: string;
      };
    };
  };
  footer: {
    description: string;
    navTitle: string;
    contactTitle: string;
    locationsLabel: string;
    rights: string;
    accreditationLine: string;
  };
}

const FR_CONTENT: LocalizedContent = {
  documentTitle: 'CAHMAC — CABINET HSEQ MANAGEMENT CONSULTING | Gabon & Afrique Centrale',
  brand: {
    legalName: BRAND_INFO.legalName,
    tagline: BRAND_INFO.tagline,
    motto: BRAND_INFO.motto,
    headquarters: BRAND_INFO.headquarters,
  },
  preloader: {
    subtitle: 'Gabon · Afrique Centrale · Depuis 2012',
    status: 'Initialisation',
    ariaLabel: "Chargement de l'expérience CAHMAC",
  },
  nav: {
    links: [
      { href: '#a-propos', label: 'À propos' },
      { href: '#faq', label: 'FAQ' },
      { href: '#expertises', label: 'Expertises' },
      { href: '#secteurs', label: 'Secteurs' },
      { href: '#methodologie', label: 'Méthodologie' },
      { href: '#agences', label: 'Agences' },
    ],
    cta: 'Demander un devis',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
  },
  controls: {
    themeLabel: 'Thème',
    light: 'Clair',
    dark: 'Sombre',
    langLabel: 'Langue',
  },
  hero: {
    kicker: `${BRAND_INFO.legalName} · Gabon & Afrique Centrale`,
    headlineLine1: 'Maîtrise des risques,',
    headlineLine2: 'formations spécialisées',
    headlineLine3: 'et conformité QHSE.',
    description:
      'Depuis nos implantations de Libreville, Port-Gentil, Franceville et Moanda, nous accompagnons les entreprises gabonaises et les groupes internationaux sur l’ensemble du territoire. CAHMAC votre partenaire local, partout au Gabon.',
    ctaPrimary: 'Demander un devis',
    ctaSecondary: 'Explorer les 9 expertises',
    watchVideoCta: 'Film CAHMAC · 02:47',
    pillarsHeading: 'Pôles d’intervention',
    pillarsBadge: '5 PÔLES',
    keyPillars: KEY_PILLARS,
    proofStrip: [
      { metric: 'Depuis 2012', label: 'Accompagnement public & privé' },
      { metric: '1 Siège · 3 Agences', label: 'Libreville (Siège) · Port-Gentil · Franceville · Moanda' },
      { metric: '09 Expertises', label: 'Formations · Audits · ISO · Inspections' },
      { metric: '04 Agréments', label: 'DGEPN · DGTT · MENICFP · AGANOR' },
    ],
    heroImageAlt: 'Opérations portuaires et levage industriel lourd au Gabon',
  },
  videoShowcase: {
    kicker: 'Film Institutionnel · Découvrir CAHMAC',
    headline: 'CAHMAC en action au cœur des opérations industrielles du Gabon.',
    subtitle:
      'Agréments nationaux, déploiement sur sites pétroliers, miniers, BTP et portuaires, audits ISO et formations sécurité : explorez notre présentation complète en vidéo.',
    badgeDuration: '02:47',
    overlayTitle: 'Film de présentation CAHMAC',
    overlaySubtitle: 'Agréments officiels · Inspections techniques · Formations QHSE',
    playButtonLabel: 'Lire la vidéo',
    pauseButtonLabel: 'Mettre en pause',
    muteLabel: 'Couper le son',
    unmuteLabel: 'Activer le son',
    fullscreenLabel: 'Plein écran',
    chapterPrefix: 'Chapitre',
    chapters: [
      {
        index: '01',
        timeSeconds: 0,
        timeLabel: '00:00',
        title: 'Cabinet & Agréments',
        detail: 'MENICFP, AGANOR, DGEPN, DGTT et secteurs critiques.',
      },
      {
        index: '02',
        timeSeconds: 46,
        timeLabel: '00:46',
        title: 'Audits, HSE & Inspections',
        detail: 'Management QHSE, levage, études de dangers et suivi.',
      },
      {
        index: '03',
        timeSeconds: 83,
        timeLabel: '01:23',
        title: 'Formations Sécurité & SST',
        detail: 'SST, lutte incendie, maintenance, projets et RH.',
      },
      {
        index: '04',
        timeSeconds: 121,
        timeLabel: '02:01',
        title: 'Réseau & Implantations',
        detail: 'Partenaires, clients clés et couverture nationale.',
      },
    ],
  },
  visionMission: {
    kicker: 'Qui sommes-nous · Depuis 2012',
    headline: 'Le partenaire technique des industries exigeantes en Afrique Centrale.',
    introPrefix: 'Le',
    introSuffix:
      'est un cabinet spécialisé en formation professionnelle, assistance technique, conseil stratégique, audit, inspection, certification et conformité.',
    impactGoals: COMPANY_IMPACT_GOALS,
    photoCaptionKicker: 'VISION AFRIQUE CENTRALE',
    photoCaptionText:
      'Devenir le cabinet de référence dans la formation technique, l’ingénierie environnementale, le management QHSE et l’inspection industrielle.',
    photoAlt: 'Agents CAHMAC en intervention et inspection technique sur site',
    fieldGallery: [
      {
        src: '/assets/aistudio/img1_f1e0c691.jpeg',
        kicker: 'ASSISTANCE & AUDIT TERRAIN',
        caption: 'Équipe CAHMAC en évaluation technique et mesures environnementales sur site industriel.',
      },
      {
        src: '/assets/aistudio/img2_bc6a821a.jpeg',
        kicker: 'INSPECTION & CONFORMITÉ',
        caption: 'Apposement du macaron officiel CAHMAC après contrôle réglementaire d’engin élévateur.',
      },
      {
        src: '/assets/aistudio/img10_0feaee5c.jpeg',
        kicker: 'CONTRÔLE ÉQUIPEMENTS',
        caption: 'Vérification technique et audit de sécurité sur nacelle élévatrice sur chantier.',
      },
      {
        src: '/assets/aistudio/img12_ca761c0a.jpeg',
        kicker: 'CONTRÔLE LEVAGE & ÉLINGAGE',
        caption: 'Contrôle d’intégrité des accessoires de levage et élingues auprès des équipes terrain.',
      },
      {
        src: '/assets/aistudio/img3_2acf9773.jpeg',
        kicker: 'HABILITATION & CONSIGNATION',
        caption: 'Supervision pratique de manœuvre et consignation en poste électrique haute tension.',
      },
      {
        src: '/assets/aistudio/img_extinction_incendie_c21d837a.webp',
        kicker: 'FORMATIONS SÉCURITÉ INCENDIE',
        caption: 'Exercice pratique d’extinction incendie et intervention d’urgence en milieu industriel.',
      },
    ],
    visionKicker: 'Notre Vision',
    visionTitle: 'Quatre piliers d’excellence régionale',
    visionPillars: VISION_PILLARS,
    missionKicker: 'Notre Mission',
    missionTitle: 'Accompagner les entreprises sur toute la chaîne de valeur',
    missionAxes: MISSION_AXES,
    valuesKicker: 'Nos Valeurs & Atouts',
    valuesTitle: 'Quatre principes directeurs au service de vos opérations',
    valuesSubtitle:
      'Une équipe expérimentée, une couverture nationale complète et des agréments officiels gabonais.',
    valueTag: 'VALEUR',
    coreValues: CORE_VALUES,
    whyCahmac: WHY_CAHMAC,
    team: {
      kicker: 'Notre Équipe · Direction & Terrain',
      title: 'Les experts qui portent CAHMAC au quotidien',
      subtitle:
        'Une équipe pluridisciplinaire mobilisée entre Libreville, Port-Gentil, Franceville et Moanda pour sécuriser vos opérations.',
      allCitiesLabel: 'Toutes les villes',
      prevLabel: 'Membre précédent',
      nextLabel: 'Membre suivant',
      playLabel: 'Reprendre le carrousel',
      pauseLabel: 'Mettre le carrousel en pause',
      members: TEAM_MEMBERS,
    },
  },
  faq: {
    kicker: 'Questions Fréquentes · FAQ',
    headline: 'Tout savoir sur les services et modalités d’intervention de CAHMAC.',
    subtitle:
      'Retrouvez les réponses essentielles sur nos formations pour entreprises et particuliers, nos audits ISO, nos inspections techniques et nos agréments au Gabon.',
    expandAll: 'Tout déplier',
    collapseAll: 'Tout replier',
    ctaLabel: 'Poser une question / Devis',
    categories: [
      { id: 'all', label: 'Toutes' },
      { id: 'formations', label: 'Formations & Particuliers' },
      { id: 'iso', label: 'Audits & ISO' },
      { id: 'inspections', label: 'Inspections & Agréments' },
      { id: 'devis', label: 'Agences & Devis' },
    ],
    items: [
      {
        id: 'faq-particuliers',
        category: 'formations',
        categoryLabel: 'Formations & Particuliers',
        question: 'Quelle formation propose CAHMAC pour les particuliers ?',
        answer:
          'CAHMAC propose la Formation initiale QHSE spécialement dédiée aux particuliers, étudiants, jeunes diplômés et candidats en reconversion professionnelle. Ce parcours couvre les fondamentaux Qualité, Hygiène, Sécurité et Environnement, la prévention des risques et une initiation aux normes ISO 9001, ISO 45001 et ISO 14001, sanctionnée par une attestation officielle CAHMAC.',
      },
      {
        id: 'faq-formations-entreprises',
        category: 'formations',
        categoryLabel: 'Formations & Particuliers',
        question: 'Quelles formations sécurité et techniques dispensez-vous pour les entreprises ?',
        answer:
          'Nous animons des sessions pratiques adaptées aux sites industriels : Sauveteur Secouriste du Travail (SST), lutte et prévention incendie, habilitation ATEX, gestion des risques industriels, levage et élingage, maintenance industrielle, sécurité routière agréée DGTT et habilitations électriques.',
      },
      {
        id: 'faq-iso',
        category: 'iso',
        categoryLabel: 'Audits & ISO',
        question: 'Quels référentiels ISO accompagnez-vous jusqu’à la certification ?',
        answer:
          'Les consultants et auditeurs de CAHMAC accompagnent les organisations publiques et privées du diagnostic initial à l’audit de certification sur les référentiels ISO 9001 (Qualité), ISO 45001 (Santé & Sécurité au Travail), ISO 14001 (Environnement) et ISO 50001 (Énergie).',
      },
      {
        id: 'faq-agrements',
        category: 'inspections',
        categoryLabel: 'Inspections & Agréments',
        question: 'Quels agréments techniques officiels détient CAHMAC au Gabon ?',
        answer:
          'CAHMAC dispose des agréments techniques délivrés par les autorités gabonaises compétentes : DGEPN (études d’impact et audits environnementaux), DGTT (formations transport et sécurité routière), MENICFP (reconnaissance des formations professionnelles) et AGANOR (conformité normative et certification).',
      },
      {
        id: 'faq-inspections',
        category: 'inspections',
        categoryLabel: 'Inspections & Agréments',
        question: 'Quels équipements industriels peuvent être inspectés par vos équipes ?',
        answer:
          'Nos inspecteurs certifiés réalisent les contrôles réglementaires et inspections techniques sur les appareils et accessoires de levage (grues, portiques, élingues), échafaudages, équipements sous pression, engins lourds de chantier et de mine, ainsi que les contrôles de soudures.',
      },
      {
        id: 'faq-agences',
        category: 'devis',
        categoryLabel: 'Agences & Devis',
        question: 'Comment demander un devis et dans quelles villes intervenez-vous ?',
        answer:
          'CAHMAC possède 1 siège social basé à Libreville et 3 agences implantées à Port-Gentil, Franceville et Moanda, avec déploiement sur l’ensemble du territoire gabonais. Vous pouvez sélectionner directement vos domaines d’expertise (ou la Formation initiale QHSE) dans notre formulaire en ligne pour générer et transmettre votre demande à l’implantation la plus proche.',
      },
    ],
  },
  expertise: {
    kicker: 'Catalogue Interactif · 9 Domaines d’Expertise',
    headline: 'Formations spécialisées, audits, conformité ISO et inspections terrain.',
    subtitle:
      'Sélectionnez un ou plusieurs domaines ci-dessous pour pré-remplir votre demande de devis multi-agences.',
    categories: EXPERTISE_CATEGORIES,
    searchPlaceholder: 'Rechercher un module (ATEX, SST, Levage...)',
    searchAria: "Rechercher un module d'expertise",
    selectedSingular: 'domaine sélectionné pour votre devis',
    selectedPlural: 'domaines sélectionnés pour votre devis',
    finalizeQuote: 'Finaliser le devis',
    emptyPrefix: 'Aucun domaine ne correspond à',
    resetFilters: 'Réinitialiser les filtres',
    addToQuote: 'Ajouter au devis',
    addedToQuote: 'Ajouté au devis',
    domains: EXPERTISE_DOMAINS,
    individualTraining: {
      id: 'formation-initiale-qhse',
      kicker: 'Formation dédiée aux particuliers',
      title: 'Formation initiale QHSE',
      summary:
        'Parcours conçu spécialement pour les particuliers, étudiants, jeunes diplômés et candidats en reconversion souhaitant acquérir des bases solides en Qualité, Hygiène, Sécurité et Environnement.',
      badge: 'PARTICULIERS',
      image: '/assets/aistudio/img7_02e4ecdb.jpeg',
      imageAlt: 'Session pratique de sensibilisation et formation QHSE sur site',
      highlights: [
        'Fondamentaux Qualité, Hygiène, Sécurité & Environnement',
        'Prévention des risques professionnels & sécurité au travail',
        'Initiation aux référentiels ISO 9001, ISO 45001 & ISO 14001',
        'Attestation officielle délivrée par CAHMAC',
      ],
      ctaSelect: 'Ajouter la formation initiale QHSE',
      ctaSelected: 'Formation initiale QHSE ajoutée',
    },
    isoKicker: 'Certification & Conformité Internationale',
    isoTitle: 'Référentiels ISO maîtrisés de l’audit initial à la certification',
    isoAction: 'Planifier un audit ISO',
    isoBadge: 'CERTIFIÉ',
    isoStandards: ISO_STANDARDS,
  },
  sectors: {
    kicker: 'Nos Secteurs d’Intervention',
    headline: 'Une expertise multisectorielle ancrée dans les industries clés du Gabon.',
    subtitle:
      'CAHMAC déploie ses équipes sur les sites pétroliers, miniers, portuaires, logistiques, énergétiques et BTP sur l’ensemble du territoire.',
    sectorTag: 'SECTEUR',
    requestAction: 'Demander une intervention',
    playLabel: 'Reprendre le défilement',
    pauseLabel: 'Mettre en pause',
    items: INTERVENTION_SECTORS,
  },
  methodology: {
    kicker: 'Notre Méthodologie en 5 Étapes',
    headline: 'Un protocole rigoureux de l’analyse au suivi continu.',
    subtitle:
      'Chaque mission de formation, d’audit ou d’inspection suit un cycle structuré pour garantir des résultats mesurables et durables.',
    deliverablePrefix: 'Livrable',
    steps: METHODOLOGY_STEPS,
    commitmentsKicker: 'Notre Engagement',
    commitments: COMMITMENTS,
  },
  agenciesTrust: {
    kicker: 'Notre Présence Nationale · Gabon',
    headline: 'Un siège social à Libreville et trois agences au cœur des bassins industriels.',
    tabAria: 'Sélectionner une implantation CAHMAC',
    headquartersPrefix: 'Siège social de',
    agencyPrefix: 'Agence de',
    zonePriorities: 'Interventions prioritaires sur zone',
    ctaHeadquartersPrefix: 'Adresser un devis au siège de',
    ctaPrefix: 'Adresser un devis à l’agence de',
    playLabel: 'Reprendre le défilement des agences',
    pauseLabel: 'Mettre en pause le défilement des agences',
    agencies: AGENCIES,
    accreditationsKicker: 'Nos Agréments Officiels',
    accreditationsTitle: 'Agréments techniques délivrés par les autorités gabonaises',
    accreditations: ACCREDITATIONS,
    clientsKicker: 'Quelques Clients',
    clientsTitle: 'Ils nous font confiance sur leurs sites critiques',
    clients: CLIENTS,
    partnersKicker: 'Quelques Partenaires',
    partnersTitle: 'Réseau d’alliances techniques',
    partners: PARTNERS,
  },
  quote: {
    kicker: 'Demande de Devis Rapide',
    headline: 'Obtenez votre proposition QHSE en 2 étapes.',
    subtitle:
      'Choisissez votre besoin et votre agence, puis laissez vos coordonnées. Notre équipe prépare votre dossier sans engagement.',
    step1Title: 'Votre besoin',
    step1Subtitle: 'Profil, agence et prestations souhaitées',
    step2Title: 'Vos coordonnées',
    step2Subtitle: 'Pour vous transmettre le devis rapidement',
    stepLabel: 'Étape',
    clientTypeLabel: 'Vous êtes',
    clientTypes: {
      company: 'Entreprise / Organisation',
      companyHint: 'Formations équipes, audits, ISO, inspections',
      individual: 'Particulier',
      individualHint: 'Formation initiale QHSE',
    },
    stepAgency: 'Agence la plus proche',
    headquartersBadge: 'Siège',
    directLine: 'Besoin d’une réponse immédiate ?',
    directLineHint: 'Appelez ou écrivez directement à notre équipe commerciale.',
    stepDomains: 'Que souhaitez-vous ?',
    individualFocusHint:
      'La Formation initiale QHSE est présélectionnée pour les particuliers et jeunes diplômés.',
    showOtherDomains: 'Ajouter une autre formation ou prestation',
    hideOtherDomains: 'Masquer les autres prestations',
    customNeedOption: 'Autre besoin / Je souhaite être conseillé',
    selectedCountSuffix: 'sélectionné(s)',
    nextStepCta: 'Continuer vers mes coordonnées',
    backStepCta: 'Retour',
    editSelection: 'Modifier',
    optionalTag: 'Optionnel',
    companyLabel: 'Nom de l’entreprise *',
    companyPlaceholder: 'Ex. COMILOG, SOGARA, PME...',
    nameLabel: 'Votre nom complet *',
    namePlaceholder: 'Ex. Jean Mbadinga — Responsable QHSE',
    individualNameLabel: 'Votre nom complet *',
    individualNamePlaceholder: 'Ex. Marc Ondo',
    emailLabel: 'E-mail *',
    emailPlaceholder: 'nom@entreprise.ga',
    phoneLabel: 'Téléphone *',
    phonePlaceholder: 'Ex. 077 20 32 80',
    sectorLabel: 'Secteur d’activité',
    otherSector: 'Autre secteur industriel ou institutionnel',
    volumeLabel: 'Effectif / Taille du projet',
    volumes: [
      '1 à 10 personnes',
      '11 à 30 personnes',
      'Plus de 30 personnes',
      'Audit / Inspection site complet',
    ],
    individualVolumeLabel: 'Particulier — Formation initiale QHSE',
    detailsLabel: 'Précisions sur votre besoin',
    detailsPlaceholder:
      'Ex. Formation SST pour 15 techniciens à Port-Gentil, dates souhaitées, norme ISO visée...',
    individualDetailsPlaceholder:
      'Ex. Disponibilités souhaitées, ville de session ou question sur le programme...',
    submitPrefix: 'Préparer ma demande pour',
    errors: {
      company: 'Veuillez indiquer le nom de votre entreprise ou organisation.',
      contactName: 'Veuillez renseigner votre nom complet.',
      email: 'Veuillez saisir une adresse e-mail valide.',
      phone: 'Veuillez saisir un numéro de téléphone valide (ex. 077203280).',
      services:
        'Choisissez au moins une prestation ou sélectionnez « Autre besoin ».',
    },
    confirmation: {
      badgePrefix: 'DOSSIER PRÉPARÉ',
      titlePrefix: 'Votre demande pour',
      titleSuffix: 'est prête.',
      description:
        'Envoyez ce récapitulatif en un clic par e-mail à CAHMAC ou copiez-le pour vos archives internes.',
      sendEmail: 'Envoyer par e-mail à CAHMAC',
      copySummary: 'Copier le récapitulatif',
      copied: 'Récapitulatif copié',
      editRequest: 'Modifier la demande',
      customNeed: 'Demande personnalisée / Conseil',
      summaryLabels: {
        ref: 'Référence',
        profile: 'Profil',
        agency: 'Agence cible',
        company: 'Entreprise',
        contact: 'Contact',
        email: 'E-mail',
        phone: 'Téléphone',
        sector: 'Secteur',
        volume: 'Volume / Effectif',
        domains: 'Prestations souhaitées',
        details: 'Précisions',
      },
    },
  },
  footer: {
    description:
      'Nous vous accompagnons dans la réalisation de vos projets. Présent depuis 2012 au service de la sécurité industrielle, de la qualité et de l’environnement au Gabon.',
    navTitle: 'Navigation',
    contactTitle: 'Siège & Coordonnées',
    locationsLabel: 'Implantations',
    rights: 'Tous droits réservés.',
    accreditationLine: 'Agréments DGEPN · DGTT · MENICFP · AGANOR',
  },
};

const EN_CONTENT: LocalizedContent = {
  documentTitle: 'CAHMAC — CABINET HSEQ MANAGEMENT CONSULTING | Gabon & Central Africa',
  brand: {
    legalName: 'CABINET HSEQ MANAGEMENT CONSULTING SUARL',
    tagline: 'Specialized Training · Technical Assistance · Consulting',
    motto: 'Supporting you in bringing your industrial projects to life',
    headquarters: 'Libreville, Gabon',
  },
  preloader: {
    subtitle: 'Gabon · Central Africa · Since 2012',
    status: 'Initializing',
    ariaLabel: 'Loading CAHMAC experience',
  },
  nav: {
    links: [
      { href: '#a-propos', label: 'About' },
      { href: '#faq', label: 'FAQ' },
      { href: '#expertises', label: 'Expertise' },
      { href: '#secteurs', label: 'Sectors' },
      { href: '#methodologie', label: 'Methodology' },
      { href: '#agences', label: 'Agencies' },
    ],
    cta: 'Request a Quote',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
  },
  controls: {
    themeLabel: 'Theme',
    light: 'Light',
    dark: 'Dark',
    langLabel: 'Language',
  },
  hero: {
    kicker: 'CABINET HSEQ MANAGEMENT CONSULTING SUARL · Gabon & Central Africa',
    headlineLine1: 'Risk mastery,',
    headlineLine2: 'specialized training',
    headlineLine3: '& QHSE compliance.',
    description:
      'From our offices in Libreville, Port-Gentil, Franceville, and Moanda, we support Gabonese companies and international groups nationwide. CAHMAC, your local partner across Gabon.',
    ctaPrimary: 'Request a Quote',
    ctaSecondary: 'Explore 9 Expertise Areas',
    watchVideoCta: 'CAHMAC Film · 02:47',
    pillarsHeading: 'Core Practice Areas',
    pillarsBadge: '5 PILLARS',
    keyPillars: [
      'Professional Training',
      'Technical Assistance',
      'Strategic Consulting',
      'Audit & Inspection',
      'Certification & Compliance',
    ],
    proofStrip: [
      { metric: 'Since 2012', label: 'Public & private sector advisory' },
      { metric: '1 HQ · 3 Offices', label: 'Libreville (HQ) · Port-Gentil · Franceville · Moanda' },
      { metric: '09 Domains', label: 'Training · Audits · ISO · Inspections' },
      { metric: '04 Accreditations', label: 'DGEPN · DGTT · MENICFP · AGANOR' },
    ],
    heroImageAlt: 'Port container handling and heavy industrial logistics in Gabon',
  },
  videoShowcase: {
    kicker: 'Corporate Film · Discover CAHMAC',
    headline: 'CAHMAC in action across Gabon’s flagship industrial operations.',
    subtitle:
      'Official Gabonese accreditations, deployment across oil & gas, mining, civil works and port terminals, ISO audits, and hands-on safety training.',
    badgeDuration: '02:47',
    overlayTitle: 'CAHMAC Corporate Showcase',
    overlaySubtitle: 'Official Accreditations · Technical Inspections · QHSE Training',
    playButtonLabel: 'Play corporate film',
    pauseButtonLabel: 'Pause corporate film',
    muteLabel: 'Mute audio',
    unmuteLabel: 'Enable audio',
    fullscreenLabel: 'Fullscreen',
    chapterPrefix: 'Chapter',
    chapters: [
      {
        index: '01',
        timeSeconds: 0,
        timeLabel: '00:00',
        title: 'Firm & Accreditations',
        detail: 'MENICFP, AGANOR, DGEPN, DGTT & critical sectors.',
      },
      {
        index: '02',
        timeSeconds: 46,
        timeLabel: '00:46',
        title: 'Audits, HSE & Inspections',
        detail: 'QHSE systems, lifting controls, hazard studies & field QA.',
      },
      {
        index: '03',
        timeSeconds: 83,
        timeLabel: '01:23',
        title: 'Safety & Technical Training',
        detail: 'First aid (SST), firefighting, maintenance & management.',
      },
      {
        index: '04',
        timeSeconds: 121,
        timeLabel: '02:01',
        title: 'Clients & Locations',
        detail: 'Key partners, industrial references & nationwide reach.',
      },
    ],
  },
  visionMission: {
    kicker: 'Who We Are · Since 2012',
    headline: 'The technical partner for demanding industries across Central Africa.',
    introPrefix: '',
    introSuffix:
      'is a specialized consultancy dedicated to professional training, technical assistance, strategic consulting, audits, industrial inspection, and ISO certification.',
    impactGoals: [
      'Operational performance improvement',
      'Industrial risk management & mitigation',
      'National and international regulatory compliance',
      'Sustainable workforce skill development',
    ],
    photoCaptionKicker: 'CENTRAL AFRICA VISION',
    photoCaptionText:
      'Becoming the benchmark consultancy in technical training, environmental engineering, QHSE management, and industrial inspection.',
    photoAlt: 'CAHMAC HSE specialists conducting field inspection and supervision',
    fieldGallery: [
      {
        src: '/assets/aistudio/img1_f1e0c691.jpeg',
        kicker: 'FIELD ASSISTANCE & AUDIT',
        caption: 'CAHMAC team conducting technical evaluation and site monitoring on an industrial plant.',
      },
      {
        src: '/assets/aistudio/img2_bc6a821a.jpeg',
        kicker: 'INSPECTION & COMPLIANCE',
        caption: 'CAHMAC inspector affixing official QR conformity certification onto an aerial crane.',
      },
      {
        src: '/assets/aistudio/img10_0feaee5c.jpeg',
        kicker: 'EQUIPMENT CONTROL',
        caption: 'Regulatory mechanical and safety inspection on a mobile elevating work platform.',
      },
      {
        src: '/assets/aistudio/img12_ca761c0a.jpeg',
        kicker: 'LIFTING & RIGGING AUDIT',
        caption: 'On-site integrity verification of lifting slings and rigging gear with client crews.',
      },
      {
        src: '/assets/aistudio/img3_2acf9773.jpeg',
        kicker: 'LOCKOUT & ELECTRICAL SAFETY',
        caption: 'Hands-on supervision of switchgear lockout/tagout inside a high-voltage substation.',
      },
      {
        src: '/assets/aistudio/img_extinction_incendie_c21d837a.webp',
        kicker: 'FIREFIGHTING TRAINING',
        caption: 'Live industrial fire suppression drill led by CAHMAC safety instructors.',
      },
    ],
    visionKicker: 'Our Vision',
    visionTitle: 'Four pillars of regional excellence',
    visionPillars: [
      {
        index: '01',
        title: 'Technical training',
        detail: 'Hands-on upskilling for operators, technicians, and field supervisors.',
      },
      {
        index: '02',
        title: 'Environmental engineering',
        detail: 'Environmental impact assessments, carbon footprints, and sustainable site management.',
      },
      {
        index: '03',
        title: 'QHSE management',
        detail: 'Deployment of integrated Quality, Health, Safety, and Environment systems.',
      },
      {
        index: '04',
        title: 'Industrial inspection',
        detail: 'Regulatory verification of lifting gear, heavy machinery, and structural welds.',
      },
    ],
    missionKicker: 'Our Mission',
    missionTitle: 'Supporting companies across the full operational chain',
    missionAxes: [
      {
        index: '01',
        title: 'Risk control',
        description: 'Identify, assess, and prevent human, technical, and environmental hazards on site.',
      },
      {
        index: '02',
        title: 'Regulatory compliance',
        description: 'Align operations with Gabonese authorities (DGEPN, DGTT, AGANOR) and ISO standards.',
      },
      {
        index: '03',
        title: 'Performance improvement',
        description: 'Structure quality and energy workflows to boost reliability and operational output.',
      },
      {
        index: '04',
        title: 'Workforce training',
        description: 'Equip teams with essential safety, technical, and leadership certifications.',
      },
    ],
    valuesKicker: 'Our Values & Strengths',
    valuesTitle: 'Four guiding principles behind every engagement',
    valuesSubtitle:
      'An experienced multidisciplinary team, full national coverage, and official Gabonese accreditations.',
    valueTag: 'VALUE',
    coreValues: [
      {
        index: '01',
        title: 'Client satisfaction',
        description:
          'Measuring and closing the gap between client expectations and the actual field experience delivered across every mission.',
      },
      {
        index: '02',
        title: 'Excellence',
        description:
          'Uncompromising pursuit of the highest standards, combining methodological rigor, technical merit, and dedication.',
      },
      {
        index: '03',
        title: 'Professionalism',
        description:
          'Proven competence, integrity, and accountability from our specialists in every industrial setting.',
      },
      {
        index: '04',
        title: 'Innovation',
        description:
          'Creating value through tailored, forward-looking solutions that solve persistent operational challenges.',
      },
    ],
    whyCahmac: [
      {
        title: 'Recognized expertise',
        detail: 'Over a decade of field-proven delivery alongside leading industrial operators since 2012.',
      },
      {
        title: 'Tailored solutions',
        detail: 'Training curricula and engineering protocols calibrated to your exact site conditions.',
      },
      {
        title: 'Rapid mobilization',
        detail: 'Fast response times backed by our Libreville headquarters and three regional offices across Gabon.',
      },
      {
        title: 'End-to-end support',
        detail: 'From initial gap diagnosis to certification and ongoing post-mission follow-up.',
      },
    ],
    team: {
      kicker: 'Our Team · Leadership & Field Specialists',
      title: 'The people driving CAHMAC across Gabon',
      subtitle:
        'A multidisciplinary team operating across Libreville, Port-Gentil, Franceville, and Moanda to safeguard your sites.',
      allCitiesLabel: 'All cities',
      prevLabel: 'Previous member',
      nextLabel: 'Next member',
      playLabel: 'Resume carousel',
      pauseLabel: 'Pause carousel',
      members: [
        { ...TEAM_MEMBERS[0], role: 'Founder' },
        { ...TEAM_MEMBERS[1], role: 'General Manager' },
        { ...TEAM_MEMBERS[2], role: 'Administrative & Financial Manager · CAHMAC HQ' },
        { ...TEAM_MEMBERS[3], role: 'QHSE & Training Manager' },
        { ...TEAM_MEMBERS[4], role: 'Inspection Manager & Acting Agency Head' },
        { ...TEAM_MEMBERS[5], role: 'Agency Head' },
        { ...TEAM_MEMBERS[6], role: 'Trainer & Acting Agency Head' },
        { ...TEAM_MEMBERS[7], role: 'Inspector' },
        { ...TEAM_MEMBERS[8], role: 'Executive Assistant' },
        { ...TEAM_MEMBERS[9], role: 'HR & HSE Assistant' },
        { ...TEAM_MEMBERS[10], role: 'QHSE Assistant' },
        {
          ...TEAM_MEMBERS[11],
          role: 'Technical Inspection Secretary & Training Coordinator',
        },
        { ...TEAM_MEMBERS[12], role: 'Assistant Inspector & Sales Representative' },
        { ...TEAM_MEMBERS[13], role: 'QHSE Assistant & Trainer' },
        { ...TEAM_MEMBERS[14], role: 'Administrative & Commercial Assistant' },
        { ...TEAM_MEMBERS[15], role: 'QHSE & Training Assistant' },
      ],
    },
  },
  faq: {
    kicker: 'Frequently Asked Questions · FAQ',
    headline: 'Everything you need to know about CAHMAC services and delivery.',
    subtitle:
      'Find key answers on our corporate and individual training tracks, ISO certification audits, technical inspections, and Gabonese accreditations.',
    expandAll: 'Expand all',
    collapseAll: 'Collapse all',
    ctaLabel: 'Ask a question / Quote',
    categories: [
      { id: 'all', label: 'All' },
      { id: 'formations', label: 'Training & Individuals' },
      { id: 'iso', label: 'Audits & ISO' },
      { id: 'inspections', label: 'Inspections & Accreditations' },
      { id: 'devis', label: 'Offices & Quotes' },
    ],
    items: [
      {
        id: 'faq-particuliers',
        category: 'formations',
        categoryLabel: 'Training & Individuals',
        question: 'Which training program does CAHMAC offer for individual applicants?',
        answer:
          'CAHMAC delivers Initial QHSE Training dedicated specifically to individuals, students, recent graduates, and career switchers. The curriculum covers Quality, Health, Safety, and Environment fundamentals, workplace risk prevention, and an introduction to ISO 9001, ISO 45001, and ISO 14001 standards, culminating in an official CAHMAC certificate.',
      },
      {
        id: 'faq-formations-entreprises',
        category: 'formations',
        categoryLabel: 'Training & Individuals',
        question: 'What safety and technical training courses do you provide for companies?',
        answer:
          'We deliver hands-on courses tailored to industrial sites: Workplace First Aid (SST), firefighting and fire prevention, ATEX certification, industrial risk management, lifting and rigging, industrial maintenance, DGTT-accredited defensive driving, and electrical clearances.',
      },
      {
        id: 'faq-iso',
        category: 'iso',
        categoryLabel: 'Audits & ISO',
        question: 'Which ISO management standards do you support through certification?',
        answer:
          'CAHMAC consultants and auditors guide public and private organizations from initial gap assessment through certification audits across ISO 9001 (Quality), ISO 45001 (Occupational Health & Safety), ISO 14001 (Environment), and ISO 50001 (Energy).',
      },
      {
        id: 'faq-agrements',
        category: 'inspections',
        categoryLabel: 'Inspections & Accreditations',
        question: 'What official technical accreditations does CAHMAC hold in Gabon?',
        answer:
          'CAHMAC holds official technical accreditations issued by Gabonese regulatory authorities: DGEPN (environmental impact assessments and audits), DGTT (road safety and transport training), MENICFP (vocational training recognition), and AGANOR (national standardization and certification alignment).',
      },
      {
        id: 'faq-inspections',
        category: 'inspections',
        categoryLabel: 'Inspections & Accreditations',
        question: 'What industrial equipment and assets can your team inspect?',
        answer:
          'Our certified inspectors perform regulatory inspections and technical controls on lifting equipment and cranes (gantries, slings, hoists), scaffolding, pressure vessels, heavy mining and civil engineering fleets, as well as structural weld inspections.',
      },
      {
        id: 'faq-agences',
        category: 'devis',
        categoryLabel: 'Offices & Quotes',
        question: 'How do I request a quote and which cities in Gabon do you cover?',
        answer:
          'CAHMAC operates from 1 headquarters in Libreville and 3 regional offices located in Port-Gentil, Franceville, and Moanda, with nationwide deployment across Gabon. You can select your required expertise areas (or Initial QHSE Training) directly in our online quote form to route your brief to the closest office.',
      },
    ],
  },
  expertise: {
    kicker: 'Interactive Catalog · 9 Expertise Domains',
    headline: 'Specialized training, audits, ISO certification, and field inspections.',
    subtitle:
      'Select one or more domains below to pre-populate your multi-agency quote request.',
    categories: [
      { id: 'all', label: 'All domains (9)' },
      { id: 'formations', label: 'Training (4)' },
      { id: 'conseil-audit', label: 'Audit, Consulting & ISO (3)' },
      { id: 'ingenierie-technique', label: 'Environment & Inspection (2)' },
    ],
    searchPlaceholder: 'Search a module (ATEX, First Aid, Lifting...)',
    searchAria: 'Search expertise modules',
    selectedSingular: 'domain selected for your quote',
    selectedPlural: 'domains selected for your quote',
    finalizeQuote: 'Finalize quote',
    emptyPrefix: 'No domain matches',
    resetFilters: 'Reset filters',
    addToQuote: 'Add to quote',
    addedToQuote: 'Added to quote',
    domains: [
      {
        id: 'formation-professionnelle',
        index: '01',
        category: 'formations',
        categoryLabel: 'Training',
        title: 'Professional training',
        summary:
          'Certified tracks for companies alongside initial QHSE training dedicated to individual learners.',
        items: [
          'Initial QHSE Training (Individuals)',
          'HSE Training',
          'QHSE Training',
          'Industrial Training',
          'Management Training',
          'Technical Training',
        ],
        image: '/assets/aistudio/img6_9df63afa.jpeg',
        images: [
          '/assets/aistudio/img6_9df63afa.jpeg',
          '/assets/aistudio/img4_fa4232ae.jpeg',
        ],
        imageAlt: 'HSE instructor equipped with PPE leading an industrial field training session',
      },
      {
        id: 'assistance-technique',
        index: '02',
        category: 'conseil-audit',
        categoryLabel: 'Consulting & Support',
        title: 'Technical assistance',
        summary: 'Deployment of dedicated field specialists on your plants and job sites to manage daily compliance.',
        items: [
          'HSE Supervision',
          'Project Technical Assistance',
          'QHSE System Implementation',
          'Site Construction Monitoring',
        ],
        image: '/assets/aistudio/img7_02e4ecdb.jpeg',
        images: [
          '/assets/aistudio/img7_02e4ecdb.jpeg',
          '/assets/aistudio/img1_f1e0c691.jpeg',
        ],
        imageAlt: 'CAHMAC supervisors and engineers delivering on-site technical assistance',
      },
      {
        id: 'audits-inspections',
        index: '03',
        category: 'conseil-audit',
        categoryLabel: 'Audit & Compliance',
        title: 'Audits & Inspections',
        summary: 'Independent assessments of your management systems and on-site equipment compliance checks.',
        items: [
          'QHSE Audit',
          'ISO Audit',
          'Industrial Inspection',
          'Equipment Inspection',
        ],
        image: '/assets/aistudio/img2_bc6a821a.jpeg',
        images: [
          '/assets/aistudio/img2_bc6a821a.jpeg',
          '/assets/aistudio/img10_0feaee5c.jpeg',
        ],
        imageAlt: 'CAHMAC inspector applying QR conformity tag to an aerial lift crane',
      },
      {
        id: 'certification-conformite',
        index: '04',
        category: 'conseil-audit',
        categoryLabel: 'ISO Standards',
        title: 'Certification & Compliance',
        summary: 'Comprehensive guidance toward certification across four major international ISO frameworks.',
        items: [
          'ISO 9001 · Quality Management',
          'ISO 45001 · Occupational Health & Safety',
          'ISO 14001 · Environmental Management',
          'ISO 50001 · Energy Management',
        ],
        image: '/assets/aistudio/img8_07fcb2e1.jpeg',
        images: [
          '/assets/aistudio/img8_07fcb2e1.jpeg',
          '/assets/aistudio/img5_f413a859.jpeg',
        ],
        imageAlt: 'Regulatory lockout signage and safety certification tag on industrial panel',
      },
      {
        id: 'etude-environnementale',
        index: '05',
        category: 'ingenierie-technique',
        categoryLabel: 'Environmental Engineering',
        title: 'Environmental studies',
        summary: 'Control your industrial environmental footprint and ensure full compliance with DGEPN directives.',
        items: [
          'Environmental Impact Assessment (EIA)',
          'Environmental Audit',
          'Carbon Footprint Assessment',
          'Environmental Management',
        ],
        image: '/assets/aistudio/img1_f1e0c691.jpeg',
        imageAlt: 'CAHMAC engineering team performing field environmental measurements on site',
      },
      {
        id: 'inspection-industrielle',
        index: '06',
        category: 'ingenierie-technique',
        categoryLabel: 'Regulatory Control',
        title: 'Industrial inspection',
        summary: 'Critical technical inspections to prevent mechanical failure and secure lifting and site operations.',
        items: [
          'Lifting Equipment Inspection',
          'Construction Machinery Inspection',
          'Scaffolding Inspection',
          'Weld Inspection',
        ],
        image: '/assets/aistudio/img11_a94b7220.jpeg',
        images: [
          '/assets/aistudio/img11_a94b7220.jpeg',
          '/assets/aistudio/img12_ca761c0a.jpeg',
          '/assets/aistudio/img10_0feaee5c.jpeg',
        ],
        imageAlt: 'CAHMAC inspector verifying heavy lifting shackles and slings on crane site',
      },
      {
        id: 'formations-specialisees',
        index: '07',
        category: 'formations',
        categoryLabel: 'Training',
        title: 'Specialized training',
        summary: 'Advanced programs tailored for HSE supervisors, project leads, and logistics coordinators.',
        items: [
          'HSE Supervisor',
          'Project Management',
          'Logistics',
          'Advanced QHSE Management',
        ],
        image: '/assets/aistudio/img4_fa4232ae.jpeg',
        images: [
          '/assets/aistudio/img4_fa4232ae.jpeg',
          '/assets/aistudio/img9_55bd4234.jpeg',
        ],
        imageAlt: 'Technical team during specialized operational supervision training on site',
      },
      {
        id: 'formations-securite',
        index: '08',
        category: 'formations',
        categoryLabel: 'Training',
        title: 'Safety training',
        summary: 'Practical emergency response drills, workplace first aid, firefighting, and explosive atmosphere safety.',
        items: [
          'Workplace First Aid (SST)',
          'Firefighting & Prevention',
          'Industrial Risk Management',
          'ATEX Certification',
        ],
        image: '/assets/aistudio/img1_formation_SST__GPM-POG_d951b822.jpg',
        images: [
          '/assets/aistudio/img1_formation_SST__GPM-POG_d951b822.jpg',
          '/assets/aistudio/img_extinction_incendie_c21d837a.webp',
        ],
        imageAlt: 'Hands-on Workplace First Aid (SST) and live firefighting training',
      },
      {
        id: 'formations-techniques',
        index: '09',
        category: 'formations',
        categoryLabel: 'Training',
        title: 'Technical training',
        summary: 'Operational qualification for technicians in lifting, industrial maintenance, and regulatory clearances.',
        items: [
          'Lifting & Rigging',
          'Industrial Maintenance',
          'Industrial Safety',
          'Electrical & Technical Clearances',
        ],
        image: '/assets/aistudio/img3_2acf9773.jpeg',
        images: [
          '/assets/aistudio/img3_2acf9773.jpeg',
          '/assets/aistudio/img5_f413a859.jpeg',
          '/assets/aistudio/img11_a94b7220.jpeg',
        ],
        imageAlt: 'Hands-on electrical lockout, technical clearance, and heavy lifting training',
      },
    ],
    individualTraining: {
      id: 'formation-initiale-qhse',
      kicker: 'Dedicated Track for Individuals',
      title: 'Initial QHSE Training',
      summary:
        'A comprehensive foundational course tailored for individual applicants, graduates, and career switchers looking to master Quality, Health, Safety, and Environment fundamentals.',
      badge: 'INDIVIDUALS',
      image: '/assets/aistudio/img7_02e4ecdb.jpeg',
      imageAlt: 'Practical QHSE briefing and safety training session on site',
      highlights: [
        'Quality, Health, Safety & Environment fundamentals',
        'Workplace risk prevention & operational safety culture',
        'Introduction to ISO 9001, ISO 45001 & ISO 14001 standards',
        'Official initial training certificate issued by CAHMAC',
      ],
      ctaSelect: 'Add Initial QHSE Training',
      ctaSelected: 'Initial QHSE Training added',
    },
    isoKicker: 'International Certification & Compliance',
    isoTitle: 'ISO standards delivered from gap audit through certification',
    isoAction: 'Schedule an ISO audit',
    isoBadge: 'CERTIFIED',
    isoStandards: [
      {
        code: 'ISO 9001',
        title: 'Quality Management',
        scope: 'Process structuring, customer satisfaction, and continuous operational improvement.',
        colorHex: '#0284C7',
      },
      {
        code: 'ISO 45001',
        title: 'Occupational Health & Safety',
        scope: 'Workplace accident prevention, hazard control, and proactive safety culture.',
        colorHex: '#D97706',
      },
      {
        code: 'ISO 14001',
        title: 'Environmental Management',
        scope: 'Ecological footprint reduction, waste management, and environmental compliance.',
        colorHex: '#10B981',
      },
      {
        code: 'ISO 50001',
        title: 'Energy Management',
        scope: 'Energy efficiency optimization, facility sobriety, and cost control.',
        colorHex: '#64748B',
      },
    ],
  },
  sectors: {
    kicker: 'Sectors of Intervention',
    headline: 'Multisector expertise embedded in Gabon’s flagship industries.',
    subtitle:
      'CAHMAC deploys certified teams across oil & gas, mining, port terminals, logistics, energy, and civil construction nationwide.',
    sectorTag: 'SECTOR',
    requestAction: 'Request intervention',
    playLabel: 'Resume sequence',
    pauseLabel: 'Pause sequence',
    items: [
      {
        id: 'petroliere',
        index: '01',
        name: 'Oil & Gas Industry',
        description:
          'Offshore/onshore HSE supervision, ATEX & firefighting training, and pressure/lifting equipment inspections.',
        focus: 'Offshore & Onshore · ATEX · HSE Supervision',
        image: '/assets/aistudio/img6_9df63afa.jpeg',
      },
      {
        id: 'miniere',
        index: '02',
        name: 'Mining Industry',
        description:
          'Heavy machinery inspections, environmental impact assessments, quarry safety, and workforce health monitoring.',
        focus: 'Mining Fleet · EIA Studies · Haut-Ogooué',
        image: '/assets/aistudio/img1_f1e0c691.jpeg',
      },
      {
        id: 'transport',
        index: '03',
        name: 'Transport & Logistics',
        description:
          'DGTT-accredited road & rail safety training, hazardous goods handling, and fleet logistics audits.',
        focus: 'DGTT Accredited · Fleet & Rail · Logistics',
        image: '/assets/aistudio/img2_bc6a821a.jpeg',
      },
      {
        id: 'btp',
        index: '04',
        name: 'Construction & Civil Works',
        description:
          'Scaffolding and crane inspections, on-site HSE supervision, working-at-height clearances, and SST first aid.',
        focus: 'Site Supervision · Scaffolding · Lifting',
        image: '/assets/aistudio/img12_ca761c0a.jpeg',
      },
      {
        id: 'energie',
        index: '05',
        name: 'Energy & Utilities',
        description:
          'ISO 50001 implementation, electrical clearances, carbon audits, and safe preventive maintenance.',
        focus: 'ISO 50001 · Clearances · Carbon Footprint',
        image: '/assets/aistudio/img3_2acf9773.jpeg',
      },
      {
        id: 'portuaire',
        index: '06',
        name: 'Maritime & Port Industry',
        description:
          'Maritime terminal safety, gantry crane and heavy lifting inspections, and port QHSE risk control.',
        focus: 'Maritime Terminals · Heavy Lifting · QHSE',
        image: '/assets/aistudio/img9_55bd4234.jpeg',
      },
    ],
  },
  methodology: {
    kicker: 'Our 5-Step Methodology',
    headline: 'A rigorous protocol from diagnosis to continuous improvement.',
    subtitle:
      'Every training program, audit, or inspection follows a structured cycle designed to deliver measurable, lasting outcomes.',
    deliverablePrefix: 'Deliverable',
    steps: [
      {
        step: '01',
        title: 'Needs Analysis',
        description:
          'Initial alignment with your technical and HR leadership to scope operational constraints, headcount, and regulatory deadlines.',
        deliverable: 'Operational scoping brief',
      },
      {
        step: '02',
        title: 'Diagnostic Assessment',
        description:
          'On-site factual evaluation of QHSE gaps, equipment integrity, and workforce competencies against applicable standards.',
        deliverable: 'Audit report & risk mapping',
      },
      {
        step: '03',
        title: 'Technical Proposal',
        description:
          'Tailored program design detailing training curricula, inspection protocols, or ISO certification roadmaps.',
        deliverable: 'Technical offer & intervention schedule',
      },
      {
        step: '04',
        title: 'Field Execution',
        description:
          'Hands-on deployment by our certified trainers, auditors, and inspectors under strict safety procedures.',
        deliverable: 'Practical sessions, inspections, or deployed system',
      },
      {
        step: '05',
        title: 'Monitoring & Improvement',
        description:
          'Post-intervention verification, issuance of official certificates, and ongoing advisory to sustain performance.',
        deliverable: 'Certificates, compliance KPIs & action plan',
      },
    ],
    commitmentsKicker: 'Our Commitment',
    commitments: [
      { index: '01', label: 'Safety', detail: 'Zero compromise on human integrity and hazard prevention.' },
      { index: '02', label: 'Quality', detail: 'Audited deliverables compliant with international benchmarks.' },
      { index: '03', label: 'Performance', detail: 'Measurable impact on plant reliability and productivity.' },
      { index: '04', label: 'Client Satisfaction', detail: 'Rapid execution and dedicated end-to-end support.' },
    ],
  },
  agenciesTrust: {
    kicker: 'National Footprint · Gabon',
    headline: 'One headquarters in Libreville and three regional offices anchored in Gabon’s industrial hubs.',
    tabAria: 'Select a CAHMAC location',
    headquartersPrefix: 'Headquarters in',
    agencyPrefix: 'Agency in',
    zonePriorities: 'Key regional services',
    ctaHeadquartersPrefix: 'Request a quote from HQ in',
    ctaPrefix: 'Request a quote from',
    playLabel: 'Resume agency sequence',
    pauseLabel: 'Pause agency sequence',
    agencies: [
      {
        ...AGENCIES[0],
        role: 'Headquarters · Management & Institutions',
        summary:
          'CAHMAC headquarters serving corporate leadership, public institutions, construction, transport, and utilities. Leads ISO certification programs and environmental impact assessments.',
        servicesHighlight: ['ISO 9001/45001/14001 Certification', 'DGEPN Environmental Studies', 'Management & SST Training'],
      },
      {
        ...AGENCIES[1],
        role: 'Regional Office · Oil & Port Hub',
        summary:
          'Strategic branch at the heart of Gabon’s oil & gas and maritime operations. Coordination center for offshore/onshore supervision, safety training (ATEX, firefighting), and port inspections.',
        servicesHighlight: ['ATEX & Fire Safety Training', 'Lifting & Port Inspections', 'Offshore HSE Supervision'],
      },
      {
        ...AGENCIES[2],
        role: 'Regional Office · Haut-Ogooué & Industry Hub',
        summary:
          'Regional branch dedicated to major civil infrastructure projects, rail logistics, and industrial operators across southeastern Gabon.',
        servicesHighlight: ['Professional & BTP Training', 'Multi-site QHSE Audits', 'Technical Clearances'],
      },
      {
        ...AGENCIES[3],
        role: 'Regional Office · Mining & Heavy Fleet Hub',
        summary:
          'On-the-ground branch in Gabon’s mining basin for heavy machinery inspections, safe industrial maintenance, and environmental monitoring.',
        servicesHighlight: ['Mining Fleet Inspection', 'Industrial Safety & Lifting', 'Environmental Monitoring'],
      },
    ],
    accreditationsKicker: 'Official Accreditations',
    accreditationsTitle: 'Technical accreditations granted by Gabonese regulatory authorities',
    accreditations: [
      {
        ...ACCREDITATIONS[0],
        acronym: 'DGEPN',
        fullName: 'Directorate General for Environment and Nature Protection',
        scope: 'Accredited for environmental impact assessments and environmental audits.',
      },
      {
        ...ACCREDITATIONS[1],
        acronym: 'DGTT',
        fullName: 'Directorate General for Land Transport',
        scope: 'Accredited for road safety and transport operator training.',
      },
      {
        ...ACCREDITATIONS[2],
        acronym: 'MENICFP',
        fullName: 'Ministry of National Education, Civic Instruction & Vocational Training',
        scope: 'Official recognition for professional and vocational training programs.',
      },
      {
        ...ACCREDITATIONS[3],
        acronym: 'AGANOR',
        fullName: 'Gabonese Standardization Agency',
        scope: 'Alignment with national normative standards and certification.',
      },
    ],
    clientsKicker: 'Selected Clients',
    clientsTitle: 'Trusted across critical industrial operations',
    clients: [
      { ...CLIENTS[0], sector: 'Africa Global Logistics' },
      { ...CLIENTS[1], sector: 'Mining Industry' },
      { ...CLIENTS[2], sector: 'Petroleum Refining' },
      { ...CLIENTS[3], sector: 'Beverage Manufacturing' },
      { ...CLIENTS[4], sector: 'Construction & Logistics' },
      { ...CLIENTS[5], sector: 'Transgabonais Railway' },
      { ...CLIENTS[6], sector: 'Transport & Logistics' },
      { ...CLIENTS[7], sector: 'Energy Distribution' },
      { ...CLIENTS[8], sector: 'ALM International Group' },
      { ...CLIENTS[9], sector: 'Global Logistics' },
      { ...CLIENTS[10], sector: 'Cement Manufacturing' },
      { ...CLIENTS[11], sector: 'Water & Electricity' },
      { ...CLIENTS[12], sector: 'Gabon Port Management SA' },
      { ...CLIENTS[13], sector: 'Industry & Services' },
      { ...CLIENTS[14], sector: 'Industry & Equipment' },
    ],
    partnersKicker: 'Key Partners',
    partnersTitle: 'International technical alliance network',
    partners: [
      { ...PARTNERS[0], country: 'Gabon', specialty: 'Training & Pedagogical Engineering' },
      { ...PARTNERS[1], country: 'Gabon', specialty: 'Ecological Engineering' },
      { ...PARTNERS[2], country: 'Gabon', specialty: 'Global Forest Environment Consulting' },
      { ...PARTNERS[3], country: 'Tunisia', specialty: 'Technical Expertise & Consulting' },
      { ...PARTNERS[4], country: 'Morocco', specialty: 'Management & Performance' },
      { ...PARTNERS[5], country: 'Tunisia', specialty: 'Industrial Solutions' },
      { ...PARTNERS[6], country: 'Gabon', specialty: 'Environmental Compliance' },
    ],
  },
  quote: {
    kicker: 'Quick Quote Request',
    headline: 'Get your QHSE proposal in 2 simple steps.',
    subtitle:
      'Pick your service and nearest office, then share your contact details. Our team prepares your brief with no obligation.',
    step1Title: 'Your request',
    step1Subtitle: 'Profile, office, and desired services',
    step2Title: 'Contact details',
    step2Subtitle: 'So we can send your tailored quote',
    stepLabel: 'Step',
    clientTypeLabel: 'You are',
    clientTypes: {
      company: 'Company / Organization',
      companyHint: 'Team training, audits, ISO, inspections',
      individual: 'Individual',
      individualHint: 'Initial QHSE Training',
    },
    stepAgency: 'Nearest office',
    headquartersBadge: 'HQ',
    directLine: 'Need an immediate answer?',
    directLineHint: 'Call or email our commercial team directly.',
    stepDomains: 'What do you need?',
    individualFocusHint:
      'Initial QHSE Training is pre-selected for individuals and recent graduates.',
    showOtherDomains: 'Add another training or service',
    hideOtherDomains: 'Hide other services',
    customNeedOption: 'Other need / Request guidance',
    selectedCountSuffix: 'selected',
    nextStepCta: 'Continue to contact details',
    backStepCta: 'Back',
    editSelection: 'Edit',
    optionalTag: 'Optional',
    companyLabel: 'Company name *',
    companyPlaceholder: 'e.g. COMILOG, SOGARA, SME...',
    nameLabel: 'Full name *',
    namePlaceholder: 'e.g. John Doe — QHSE Manager',
    individualNameLabel: 'Full name *',
    individualNamePlaceholder: 'e.g. Marc Ondo',
    emailLabel: 'Email *',
    emailPlaceholder: 'name@company.ga',
    phoneLabel: 'Phone number *',
    phonePlaceholder: 'e.g. +241 077 20 32 80',
    sectorLabel: 'Industry sector',
    otherSector: 'Other industrial or institutional sector',
    volumeLabel: 'Team size / Scope',
    volumes: [
      '1 to 10 participants',
      '11 to 30 participants',
      'Over 30 participants',
      'Full site audit / inspection',
    ],
    individualVolumeLabel: 'Individual — Initial QHSE Training',
    detailsLabel: 'Additional details',
    detailsPlaceholder:
      'e.g. First Aid training for 15 technicians in Port-Gentil, target dates, or ISO scope...',
    individualDetailsPlaceholder:
      'e.g. Preferred dates, city, or questions about the program...',
    submitPrefix: 'Prepare request for',
    errors: {
      company: 'Please enter your company or organization name.',
      contactName: 'Please enter your full name.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a valid phone number (e.g. 077203280).',
      services:
        'Select at least one service or choose “Other need / Request guidance”.',
    },
    confirmation: {
      badgePrefix: 'DOSSIER READY',
      titlePrefix: 'Your request for',
      titleSuffix: 'is ready.',
      description:
        'Send this structured summary to CAHMAC via email in one click or copy it for your internal records.',
      sendEmail: 'Send via Email to CAHMAC',
      copySummary: 'Copy Summary',
      copied: 'Summary Copied',
      editRequest: 'Edit Request',
      customNeed: 'Custom request / Advisory',
      summaryLabels: {
        ref: 'Reference',
        profile: 'Profile',
        agency: 'Target office',
        company: 'Company',
        contact: 'Contact',
        email: 'Email',
        phone: 'Phone',
        sector: 'Sector',
        volume: 'Headcount / Scope',
        domains: 'Requested services',
        details: 'Additional details',
      },
    },
  },
  footer: {
    description:
      'Supporting you in bringing your industrial projects to life. Serving industrial safety, quality, and environmental compliance across Gabon since 2012.',
    navTitle: 'Navigation',
    contactTitle: 'Headquarters & Contact',
    locationsLabel: 'Offices',
    rights: 'All rights reserved.',
    accreditationLine: 'Accreditations: DGEPN · DGTT · MENICFP · AGANOR',
  },
};

export function getLocalizedContent(lang: Language): LocalizedContent {
  return lang === 'en' ? EN_CONTENT : FR_CONTENT;
}
