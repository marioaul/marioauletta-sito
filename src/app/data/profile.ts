/**
 * Tutti i contenuti del profilo in un unico posto.
 * Per aggiornare il sito di solito basta modificare questo file.
 */

export const PROFILE = {
  name: 'Mario Auletta',
  classPath: 'Embedded developer, poi frontend developer, ora full stack developer',
  email: 'auletta20@gmail.com',
  lastSave: 'NOVEMBRE 2026',
  stats: [
    { label: 'Livello', value: '4, uno per ogni anno di esperienza' },
    { label: 'Base', value: 'Sarno (SA), Campania' },
    { label: 'Gilda', value: 'Laurea in Informatica (L-31)' },
    { label: 'Lingue', value: 'Italiano madrelingua, inglese B2, francese A2' },
    {
      label: 'Obiettivo finale',
      value:
        'Diventare un full stack developer completo, capace di progettare un prodotto dall’idea al rilascio',
    },
  ],
  specialSkills: [
    'Problem solving',
    'Pensiero critico',
    'Lavoro di squadra',
    'Soluzioni creative',
    'Adattabilità',
    'Multitasking',
    'Organizzazione',
    'Gestione del tempo',
    'Comunicazione',
  ],
  passions: [
    'Basket',
    'Tennis',
    'Calcio',
    'Padel',
    'Pallavolo',
    'Beach volley',
    'Videogiochi',
    'Game development',
    'Web design',
    'UI e UX',
  ],
  xp: { label: 'XP verso il livello 5', until: 'marzo 2027', percent: 67 },
};

export interface SubQuest {
  title: string;
  goals: string[];
}
export interface Quest {
  tag: string;
  title: string;
  giver?: string;
  text?: string;
  goals?: string[];
  subQuests?: SubQuest[];
  loot?: string;
  active?: boolean;
}

export const QUESTS: Quest[] = [
  {
    active: true,
    tag: 'In corso, da novembre 2026',
    title: 'Full stack developer',
    giver: 'NetworkGTC-Infotel, progetto Inforef',
    text: 'Piattaforma IoT per la sicurezza sul lavoro e in ambito sanitario: localizza in tempo reale persone e beni con tag BLE, UWB e GPS e genera allarmi su regole configurabili (aree, DPI, distanze, cadute, SOS, evacuazioni). Lavoro su tutti i livelli del sistema, coordinandomi con il responsabile di progetto.',
    subQuests: [
      {
        title: 'Backend (Java, Spring Boot, SQL Server)',
        goals: [
          'API REST e nuove funzionalità: gestione dei DPI e storico delle consegne, gruppi di tag, beni con posizione fissa',
          'Migrazioni del database con Flyway e integrazione con i dati importati da gestionali esterni',
        ],
      },
      {
        title: 'Edge server (Java)',
        goals: [
          'Motore delle regole d’allarme in tempo reale installato presso le sedi',
          'Nuove regole: bene con sé, distanza dai beni assegnati, tag virtuali',
          'Versionamento automatico delle build e test automatici',
        ],
      },
      {
        title: 'Frontend (React)',
        goals: [
          'Console operativa con dashboard, mappe 2D su planimetrie DXF e viste 3D con Three.js',
          'Replay degli allarmi ed editor guidato delle regole, con attenzione all’usabilità',
        ],
      },
      {
        title: 'App mobile (React Native)',
        goals: [
          'App per gli operatori con SOS, rilevamento cadute e posizione',
          'Build Android automatizzata con Gitea Actions e avvio della build iOS',
        ],
      },
      {
        title: 'DevOps e analisi',
        goals: [
          'Deploy con Docker su staging e production, aggiornamento delle istanze edge',
          'Ambiente locale completo per i collaudi con scenari simulati',
          'Dalle specifiche funzionali all’implementazione, verifica sui dati reali e documentazione tecnica per il team',
        ],
      },
    ],
    loot: 'Bottino: Java, Spring Boot, React, React Native, SQL Server, Flyway, Docker, Three.js, WebSocket, BLE/UWB/GPS',
  },
  {
    tag: 'Completata, set 2025 – lug 2026',
    title: 'Frontend developer',
    giver: 'Iriscube Reply, per Intesa Sanpaolo',
    text: 'Sviluppo frontend su progetti Angular enterprise dell’ecosistema ISY/Nebulosa di Intesa Sanpaolo, lavorando con metodologia SAFe.',
    subQuests: [
      {
        title: 'ISYBank, la banca digitale del gruppo',
        goals: [
          'Contributo attivo allo sviluppo della piattaforma di digital banking',
          'Componenti riutilizzabili allineati al design system NBP, anche con Angular Material',
          'Integrazione con API REST e servizi CMS',
          'Gestione dello stato dell’applicazione con NgRx e RxJS, versionamento con Git',
          'Collaborazione con i team backend, UX e prodotto, seguendo le linee guida di Intesa Sanpaolo',
        ],
      },
      {
        title: 'Ecosistema ISY/Nebulosa',
        goals: [
          'Sviluppo frontend sui progetti Angular enterprise dell’ecosistema',
          'Integrazione con API REST e contenuti gestiti da CMS',
          'Lavoro organizzato su Jira e documentazione su Confluence',
        ],
      },
    ],
    loot: 'Bottino: Angular, TypeScript, RxJS, NgRx, Angular Material, API REST, CMS, design system NBP, Git, Jira, Confluence, SAFe',
  },
  {
    tag: 'Completata, mar 2022 – ago 2025',
    title: 'Junior software engineer',
    giver: 'Da Vinci Italia, Sarno',
    text: 'Tre anni e mezzo nell’automotive, divisi in tre missioni.',
    subQuests: [
      {
        title: 'BMW ZIM-H, team di diagnostica',
        goals: [
          'Scrittura e revisione di requisiti software e test su DOORS',
          'Test manuali su CANoe e test automatici su SWATT',
          'Configurazione con Tresos e analisi dei collegamenti in AUTOSAR Builder',
          'Analisi dei moduli DCM e DEM, revisione delle PR, flussi su Jira e Git',
        ],
      },
      {
        title: 'Microcontrollori per Motherson (HKMC)',
        goals: [
          'Sviluppo su AURIX con winIDEA',
          'Lavoro con E-Sys',
          'Pipeline Jenkins e flusso Git',
        ],
      },
      {
        title: 'Progetto interno BRM',
        goals: [
          'Sito web in .NET sviluppato in team, con focus sul frontend',
          'Interfaccia moderna e reattiva con Blazor e MudBlazor',
          'Servizi cloud Azure per scalabilità e gestione sicura dei dati',
        ],
      },
    ],
    loot: 'Bottino: C, AUTOSAR, Tresos, DOORS, CANoe, SWATT, AURIX, Jenkins, Blazor, Azure',
  },
  { tag: 'Tutorial', title: 'Laurea in Informatica (L-31)' },
];

export type Rarity = 'epic' | 'rare' | 'unc' | 'com' | 'leg';
export interface Item {
  glyph: string;
  name: string;
  rarity: Rarity;
}

export const RARITIES: { id: Rarity; label: string }[] = [
  { id: 'epic', label: 'Frontend' },
  { id: 'rare', label: 'Embedded, automotive e IoT' },
  { id: 'unc', label: 'Backend, dati e cloud' },
  { id: 'com', label: 'Strumenti e metodo' },
  { id: 'leg', label: 'Design' },
];

const items = (rarity: Rarity, list: [string, string][]): Item[] =>
  list.map(([glyph, name]) => ({ glyph, name, rarity }));

export const INVENTORY: Item[] = [
  ...items('epic', [
    ['A', 'Angular'],
    ['TS', 'TypeScript'],
    ['JS', 'JavaScript'],
    ['Rx', 'RxJS'],
    ['N', 'NgRx'],
    ['H5', 'HTML5'],
    ['S', 'CSS e SCSS'],
    ['BS', 'Bootstrap'],
    ['AM', 'Angular Material'],
    ['MU', 'Material UI'],
    ['Re', 'React'],
    ['RN', 'React Native'],
    ['3D', 'Three.js'],
    ['WS', 'WebSocket'],
    ['jQ', 'jQuery'],
    ['{}', 'API REST e JSON'],
  ]),
  ...items('rare', [
    ['C', 'C'],
    ['C+', 'C++'],
    ['AR', 'AUTOSAR'],
    ['Tr', 'Tresos'],
    ['CN', 'CANoe'],
    ['SW', 'SWATT'],
    ['DR', 'DOORS'],
    ['AU', 'AURIX'],
    ['wI', 'winIDEA'],
    ['ES', 'E-Sys'],
    ['IoT', 'IoT: BLE, UWB, GPS'],
  ]),
  ...items('unc', [
    ['Jv', 'Java'],
    ['SB', 'Spring Boot'],
    ['C#', 'C# e .NET'],
    ['Bz', 'Blazor e MudBlazor'],
    ['Az', 'Azure'],
    ['Py', 'Python'],
    ['SQ', 'SQL Server e MySQL'],
    ['Fw', 'Flyway'],
    ['Mg', 'MongoDB'],
  ]),
  ...items('com', [
    ['G', 'Git, GitHub e Gitea'],
    ['Dk', 'Docker'],
    ['Jk', 'Jenkins'],
    ['Ji', 'Jira e Confluence'],
    ['Ag', 'Agile, Scrum, SAFe'],
    ['Lx', 'Linux'],
    ['VS', 'VS Code e Visual Studio'],
  ]),
  ...items('leg', [
    ['UX', 'UX design'],
    ['WD', 'Web design'],
    ['Fg', 'Figma'],
    ['Fr', 'Framer'],
    ['WP', 'WordPress ed Elementor'],
  ]),
];

export interface Trophy {
  icon: string;
  title: string;
  detail: string;
  url?: string;
}

export const TROPHIES: Trophy[] = [
  { icon: '★', title: 'Laureato in Informatica', detail: 'Laurea triennale, classe L-31' },
  {
    icon: 'A',
    title: 'Certified Junior Angular Developer',
    detail: 'certificates.dev, marzo 2026. Verifica il certificato',
    url: 'https://certificates.dev/angular/certificates/a14664cc-61d1-48df-afde-c92fc6be5a2f',
  },
  {
    icon: 'UX',
    title: 'Foundations of UX Design',
    detail: 'Coursera, febbraio 2026. Verifica il certificato',
    url: 'https://www.coursera.org/account/accomplishments/verify/W8XSGZFO1NNJ',
  },
];

export interface Contact {
  kind: string;
  label: string;
  note: string;
  url: string;
}

export const CONTACTS: Contact[] = [
  {
    kind: 'EMAIL',
    label: 'auletta20@gmail.com',
    note: 'Scrivimi per proposte di lavoro',
    url: 'mailto:auletta20@gmail.com',
  },
  {
    kind: 'LINKEDIN',
    label: 'mario-auletta',
    note: 'Profilo professionale',
    url: 'https://www.linkedin.com/in/mario-auletta-3219b0250',
  },
  {
    kind: 'GITHUB',
    label: 'marioaul',
    note: 'Codice e progetti',
    url: 'https://github.com/marioaul',
  },
  {
    kind: 'INSTAGRAM',
    label: '_marioauletta_',
    note: 'Fuori dal codice',
    url: 'https://www.instagram.com/_marioauletta_',
  },
];
