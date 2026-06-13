import { PageSpec, SectionSpec, seoSection } from "./fields";

// ---------------------------------------------------------------------------
// Fixed-page editor descriptors + default content.
//
// The DEFAULTS objects below ARE the current site content. They are used to:
//   1. seed the database (prisma/seed.ts), and
//   2. serve as the runtime fallback when no CMS row exists (lib/cms/content.ts),
// guaranteeing the public site always renders, even with an empty database.
// ---------------------------------------------------------------------------

const buttonFields = [
  { kind: "text" as const, name: "label", label: "Knoptekst" },
  { kind: "url" as const, name: "url", label: "Knop-URL" },
];

// ----------------------------- HOME ----------------------------------------

export const HOME_SPEC: PageSpec = {
  key: "home",
  label: "Homepage",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "title", label: "Titel" },
        { kind: "text", name: "subtitle", label: "Subtitel" },
        { kind: "textarea", name: "intro", label: "Introtekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
        { kind: "group", name: "secondaryButton", label: "Secundaire knop", fields: buttonFields },
        { kind: "text", name: "tagline", label: "Positioneringsregel" },
        { kind: "text", name: "compassCaption", label: "Kompas-onderschrift" },
        {
          kind: "repeater",
          name: "compassChips",
          label: "Kompas-thema's",
          itemLabel: "Thema",
          fields: [
            { kind: "text", name: "label", label: "Label" },
            { kind: "text", name: "left", label: "Positie links (%)" },
            { kind: "text", name: "top", label: "Positie boven (%)" },
          ],
        },
      ],
    },
    {
      name: "kernpunten",
      label: "Kernpunten",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "lead", label: "Inleiding" },
        {
          kind: "repeater",
          name: "cards",
          label: "Kaarten",
          itemLabel: "Kaart",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
            { kind: "text", name: "icon", label: "Icoon (sleutel)" },
            { kind: "url", name: "link", label: "Link", optional: true },
          ],
        },
      ],
    },
    {
      name: "statement",
      label: "Statement",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "text", name: "titleAccent", label: "Accentwoord", optional: true },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "textarea", name: "quote", label: "Uitgelichte quote", optional: true },
      ],
    },
    {
      name: "teasers",
      label: "Ontdek TPN",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        {
          kind: "repeater",
          name: "cards",
          label: "Kaarten",
          itemLabel: "Kaart",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
            { kind: "url", name: "url", label: "URL" },
          ],
        },
      ],
    },
    {
      name: "cta",
      label: "Afsluitende CTA",
      toggleable: true,
      fields: [
        { kind: "text", name: "headline", label: "Headline" },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
        { kind: "group", name: "secondaryButton", label: "Secundaire knop", fields: buttonFields },
      ],
    },
  ],
};

export const HOME_DEFAULT = {
  seo: {
    metaTitle: "Home — TPN | Toekomst Plan Nederland",
    metaDescription:
      "TPN | Toekomst Plan Nederland — een realistisch plan voor een veiliger, eerlijker en sterker Nederland.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    title: "Toekomst Plan Nederland",
    subtitle: "Een realistisch plan voor een veiliger, eerlijker en sterker Nederland.",
    intro:
      "TPN is een nieuwe Nederlandse beweging voor mensen die vinden dat politiek weer moet draaien om oplossingen. Niet om partijbelang, symbooldiscussies of loze beloftes, maar om duidelijke keuzes voor veiligheid, zorg, werk, onderwijs en de toekomst van Nederland.",
    primaryButton: { label: "Bekijk onze standpunten", url: "/standpunten" },
    secondaryButton: { label: "Waarom TPN?", url: "/waarom-tpn" },
    tagline: "Niet links. Niet rechts. Logisch beleid dat werkt.",
    compassCaption: "Eén koers, vijf prioriteiten.",
    compassChips: [
      { label: "Toekomst", left: "50%", top: "0%" },
      { label: "Veiligheid", left: "8%", top: "34%" },
      { label: "Zorg", left: "92%", top: "34%" },
      { label: "Werk", left: "14%", top: "88%" },
      { label: "Onderwijs", left: "86%", top: "88%" },
    ],
  },
  kernpunten: {
    visible: true,
    kicker: "De koers",
    title: "Onze kernpunten",
    lead: "Zes richtingen waarop TPN duidelijke keuzes wil maken. Geen complete verkiezingsprogramma's, wel een heldere koers.",
    cards: [
      {
        title: "Veiligheid eerst",
        body: "Zonder veiligheid is vrijheid kwetsbaar. TPN wil geweld, intimidatie, overlast en georganiseerde criminaliteit harder en consequenter aanpakken.",
        icon: "shield-check",
        link: "/standpunten#veiligheid",
      },
      {
        title: "Zorg die betaalbaar blijft",
        body: "TPN wil een zorgstelsel waarin betaalbaarheid, preventie en verantwoordelijkheid centraal staan. Gezondheid begint niet pas in het ziekenhuis.",
        icon: "heart-pulse",
        link: "/standpunten#zorg",
      },
      {
        title: "Werk moet lonen",
        body: "Wie werkt, onderneemt of bijdraagt, moet vooruit kunnen komen. TPN wil dat gewone werkenden niet telkens de rekening betalen.",
        icon: "briefcase",
        link: "/standpunten#economie",
      },
      {
        title: "Grip op migratie",
        body: "TPN kiest voor streng maar eerlijk migratiebeleid. Bescherming waar nodig, maar wel met controle, integratie en duidelijke grenzen.",
        icon: "migration",
        link: "/standpunten#migratie",
      },
      {
        title: "Sterk onderwijs",
        body: "Rust, structuur en kwaliteit moeten terug in het onderwijs. Kleinere klassen, betere begeleiding en meer focus op basisvaardigheden.",
        icon: "book",
        link: "/standpunten#onderwijs",
      },
      {
        title: "Toekomstbestendige energie",
        body: "TPN kiest voor realistische verduurzaming: kernenergie, wind op zee, minder afhankelijkheid en een betaalbare energierekening.",
        icon: "bolt",
        link: "/standpunten#energie",
      },
    ],
  },
  statement: {
    visible: true,
    kicker: "Onze koers",
    title: "Niet links. Niet rechts.",
    titleAccent: "Logisch.",
    text: "TPN past niet netjes in één politiek hokje. Op zorg kiezen we voor solidariteit én verantwoordelijkheid. Op veiligheid kiezen we voor streng en consequent optreden. Op economie kiezen we voor werkenden én ondernemers. Op migratie kiezen we voor grip én menselijkheid.",
    quote:
      "Een goed idee wordt niet slechter omdat het van links of rechts komt. TPN kiest wat werkt.",
  },
  teasers: {
    visible: true,
    kicker: "Verder lezen",
    title: "Ontdek TPN",
    cards: [
      {
        title: "Waarom TPN",
        body: "Waarom Nederland een nieuwe beweging nodig heeft — en wat TPN anders wil doen.",
        url: "/waarom-tpn",
      },
      {
        title: "Onze koers",
        body: "Drie principes en een werkwijze die draait om wat aantoonbaar werkt.",
        url: "/onze-koers",
      },
      {
        title: "Doe mee",
        body: "TPN begint als beweging: denk mee, volg ons en deel het plan.",
        url: "/doe-mee",
      },
    ],
  },
  cta: {
    visible: true,
    headline:
      "Nederland heeft geen behoefte aan meer loze beloftes. Nederland heeft een plan nodig.",
    text: "TPN staat voor politiek met gezond verstand, duidelijke keuzes en verantwoordelijkheid voor de toekomst.",
    primaryButton: { label: "Bekijk de standpunten", url: "/standpunten" },
    secondaryButton: { label: "Doe mee", url: "/doe-mee" },
  },
};

// --------------------------- WAAROM TPN ------------------------------------

export const WAAROM_SPEC: PageSpec = {
  key: "waarom-tpn",
  label: "Waarom TPN",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "intro1", label: "Alinea 1" },
        { kind: "textarea", name: "intro2", label: "Alinea 2" },
      ],
    },
    {
      name: "breuken",
      label: "Drie breuken",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        {
          kind: "repeater",
          name: "cards",
          label: "Kaarten",
          itemLabel: "Kaart",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
            { kind: "text", name: "icon", label: "Icoon (sleutel)" },
          ],
        },
      ],
    },
    {
      name: "voorwie",
      label: "Voor wie is TPN?",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "lead", label: "Inleiding" },
        {
          kind: "repeater",
          name: "chips",
          label: "Doelgroepen",
          itemLabel: "Doelgroep",
          fields: [{ kind: "text", name: "label", label: "Label" }],
        },
      ],
    },
    {
      name: "cta",
      label: "Afsluitende CTA",
      toggleable: true,
      fields: [
        { kind: "text", name: "headline", label: "Headline" },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
      ],
    },
  ],
};

export const WAAROM_DEFAULT = {
  seo: {
    metaTitle: "Waarom TPN — TPN | Toekomst Plan Nederland",
    metaDescription:
      "Waarom TPN bestaat: een nuchtere beweging voor Nederlanders die politiek weer over oplossingen willen laten gaan.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    kicker: "De beweging",
    title: "Waarom TPN bestaat",
    intro1:
      "Veel Nederlanders herkennen hetzelfde probleem: politiek voelt te vaak traag, verdeeld en los van de werkelijkheid. Grote problemen worden vooruitgeschoven, terwijl gewone mensen de gevolgen merken in hun portemonnee, hun wijk, hun werk en hun toekomst.",
    intro2:
      "TPN wil terug naar politiek met verantwoordelijkheid. Heldere keuzes, eerlijke uitleg en plannen die uitvoerbaar zijn. Geen makkelijke slogans, maar een nuchtere koers voor een land dat weer vooruit durft te kijken.",
  },
  breuken: {
    visible: true,
    kicker: "Wat TPN anders doet",
    title: "Drie breuken met de oude politiek",
    cards: [
      {
        title: "Minder theater",
        body: "Politiek moet minder draaien om beeldvorming en meer om resultaat.",
        icon: "send",
      },
      {
        title: "Meer verantwoordelijkheid",
        body: "Wie keuzes maakt, moet ook eerlijk uitleggen wat die kosten en opleveren.",
        icon: "scales",
      },
      {
        title: "Langere termijn",
        body: "Nederland heeft beleid nodig dat verder kijkt dan de volgende peiling.",
        icon: "trending-up",
      },
    ],
  },
  voorwie: {
    visible: true,
    kicker: "De mensen",
    title: "Voor wie is TPN?",
    lead: "TPN is er voor Nederlanders die klaar zijn met stilstand, maar ook geen behoefte hebben aan extreme oplossingen. Voor mensen die willen dat werken loont, zorg betaalbaar blijft, scholen rustiger worden, wijken veiliger zijn en Nederland weer vooruitdenkt.",
    chips: [
      { label: "Werkenden" },
      { label: "Jongeren" },
      { label: "Gezinnen" },
      { label: "Ondernemers" },
      { label: "Studenten" },
      { label: "Ouderen" },
      { label: "Mensen die vooruit willen" },
    ],
  },
  cta: {
    visible: true,
    headline: "Benieuwd waar TPN voor staat?",
    text: "Bekijk per thema het probleem, onze richting en onze voorstellen — van zorg tot veiligheid en van onderwijs tot energie.",
    primaryButton: { label: "Bekijk de standpunten", url: "/standpunten" },
  },
};

// --------------------------- ONZE KOERS ------------------------------------

export const KOERS_SPEC: PageSpec = {
  key: "onze-koers",
  label: "Onze koers",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "intro", label: "Introtekst" },
      ],
    },
    {
      name: "principes",
      label: "Drie principes",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        {
          kind: "repeater",
          name: "items",
          label: "Principes",
          itemLabel: "Principe",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
          ],
        },
      ],
    },
    {
      name: "werkwijze",
      label: "Werkwijze",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        {
          kind: "repeater",
          name: "cards",
          label: "Kaarten",
          itemLabel: "Kaart",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
            { kind: "text", name: "icon", label: "Icoon (sleutel)" },
          ],
        },
      ],
    },
    {
      name: "quote",
      label: "Uitgelichte quote",
      toggleable: true,
      fields: [{ kind: "textarea", name: "text", label: "Quote" }],
    },
    {
      name: "cta",
      label: "Afsluitende CTA",
      toggleable: true,
      fields: [
        { kind: "text", name: "headline", label: "Headline" },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
      ],
    },
  ],
};

export const KOERS_DEFAULT = {
  seo: {
    metaTitle: "Onze koers — TPN | Toekomst Plan Nederland",
    metaDescription:
      "De koers van TPN: drie principes en een werkwijze die kiest voor wat aantoonbaar werkt, met de lange termijn als uitgangspunt.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    kicker: "Fundament",
    title: "Onze koers",
    intro:
      "TPN kiest niet voor ideologie, maar voor wat aantoonbaar werkt. Onze koers begint bij de lange termijn: problemen oplossen voordat ze onhoudbaar worden. Dat vraagt om eerlijke keuzes, duidelijke uitleg en plannen die uitvoerbaar zijn. Niet de waan van de dag bepaalt de richting, maar de toekomst van Nederland.",
  },
  principes: {
    visible: true,
    kicker: "Drie principes",
    title: "Waar onze keuzes op rusten",
    items: [
      {
        title: "Veiligheid is de basis van vrijheid",
        body: "Vrijheid bestaat alleen als mensen zich veilig voelen in hun straat, op school, in het OV en online.",
      },
      {
        title: "Gezondheid begint vóór het ziekenhuis",
        body: "Een toekomstbestendig zorgstelsel investeert in preventie, leefstijl, sport, voeding en mentale gezondheid.",
      },
      {
        title: "Werkenden mogen niet telkens de rekening betalen",
        body: "Nederland draait op mensen die elke dag bijdragen. Beleid moet hen sterker maken, niet verder belasten.",
      },
    ],
  },
  werkwijze: {
    visible: true,
    kicker: "Werkwijze",
    title: "Zo werkt TPN",
    cards: [
      {
        title: "Eerlijk over kosten",
        body: "Elke keuze kost iets. TPN legt eerlijk uit wat plannen kosten en wat ze opleveren — ook als dat ongemakkelijk is.",
        icon: "clock",
      },
      {
        title: "Toetsen op uitvoerbaarheid",
        body: "Een plan dat niet uitvoerbaar is, is geen plan. TPN toetst voorstellen op haalbaarheid voordat er iets wordt beloofd.",
        icon: "clipboard-check",
      },
      {
        title: "Verder dan de peiling",
        body: "Goed beleid kijkt verder dan de volgende peiling of verkiezing. TPN kiest voor de lange termijn, ook als dat geduld vraagt.",
        icon: "eye",
      },
    ],
  },
  quote: {
    visible: true,
    text: "Een goed idee wordt niet slechter omdat het van links of rechts komt. TPN kiest wat werkt.",
  },
  cta: {
    visible: true,
    headline: "Van koers naar keuzes",
    text: "Zie hoe deze principes per thema vertaald zijn naar concrete richtingen en voorstellen.",
    primaryButton: { label: "Bekijk de standpunten", url: "/standpunten" },
  },
};

// ----------------------------- DOE MEE -------------------------------------

export const DOEMEE_SPEC: PageSpec = {
  key: "doe-mee",
  label: "Doe mee",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "intro", label: "Introtekst" },
      ],
    },
    {
      name: "acties",
      label: "Zo doe je mee",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "text", name: "instagramHandle", label: "Instagram-handle" },
        {
          kind: "repeater",
          name: "cards",
          label: "Kaarten",
          itemLabel: "Kaart",
          fields: [
            { kind: "text", name: "title", label: "Titel" },
            { kind: "textarea", name: "body", label: "Tekst" },
            { kind: "text", name: "icon", label: "Icoon (sleutel)" },
            { kind: "text", name: "linkLabel", label: "Linktekst", optional: true },
            { kind: "url", name: "linkUrl", label: "Link-URL", optional: true },
            { kind: "boolean", name: "isShare", label: "Is 'deel'-knop" },
          ],
        },
      ],
    },
    {
      name: "waarom",
      label: "Waarom meedoen?",
      toggleable: true,
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "lead", label: "Inleiding" },
      ],
    },
    {
      name: "cta",
      label: "Afsluitende CTA",
      toggleable: true,
      fields: [
        { kind: "text", name: "headline", label: "Headline" },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
        { kind: "group", name: "secondaryButton", label: "Secundaire knop", fields: buttonFields },
      ],
    },
  ],
};

export const DOEMEE_DEFAULT = {
  seo: {
    metaTitle: "Doe mee — TPN | Toekomst Plan Nederland",
    metaDescription:
      "Doe mee met TPN: volg de beweging, denk mee en deel het plan voor een veiliger, eerlijker en sterker Nederland.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    kicker: "Beweging",
    title: "Doe mee met TPN",
    intro:
      "TPN begint als beweging. Door ideeën te delen, mensen te bereiken en samen een serieus plan voor Nederland te bouwen. Wil je meedenken, volgen of helpen groeien? Sluit je aan.",
  },
  acties: {
    visible: true,
    kicker: "Drie manieren",
    title: "Zo doe je mee",
    instagramHandle: "@toekomstplannederland",
    cards: [
      {
        title: "Volg TPN op Instagram",
        body: "Volg @toekomstplannederland en blijf op de hoogte van nieuwe standpunten en de groei van de beweging.",
        icon: "instagram",
        linkLabel: "Naar Instagram",
        linkUrl: "https://www.instagram.com/toekomstplannederland",
        isShare: false,
      },
      {
        title: "Denk mee",
        body: "Heb je een idee, vraag of scherpe kritiek? Juist dat maakt het plan beter. Laat het ons weten.",
        icon: "chat",
        linkLabel: "Naar contact",
        linkUrl: "/contact",
        isShare: false,
      },
      {
        title: "Deel het plan",
        body: "Hoe meer mensen het plan kennen, hoe sterker de beweging. Deel deze site met wie vooruit wil.",
        icon: "share",
        linkLabel: "Deel het plan",
        linkUrl: "",
        isShare: true,
      },
    ],
  },
  waarom: {
    visible: true,
    kicker: "Waarom meedoen?",
    title: "Een beweging begint met mensen, niet met zetels",
    lead: "Elk serieus plan begint klein: met mensen die meedenken, vragen stellen en het verder vertellen. Hoe meer Nederlanders meebouwen, hoe sterker en realistischer het plan wordt.",
  },
  cta: {
    visible: true,
    headline:
      "Nederland heeft geen behoefte aan meer loze beloftes. Nederland heeft een plan nodig.",
    text: "TPN staat voor politiek met gezond verstand, duidelijke keuzes en verantwoordelijkheid voor de toekomst.",
    primaryButton: { label: "Bekijk de standpunten", url: "/standpunten" },
    secondaryButton: { label: "Denk mee", url: "/contact" },
  },
};

// ----------------------------- CONTACT -------------------------------------

export const CONTACT_SPEC: PageSpec = {
  key: "contact",
  label: "Contact",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "intro", label: "Introtekst" },
      ],
    },
    {
      name: "form",
      label: "Formulier",
      fields: [
        { kind: "text", name: "title", label: "Titel boven formulier" },
        { kind: "text", name: "submitLabel", label: "Knoptekst verzenden" },
      ],
    },
    {
      name: "aside",
      label: "Direct contact",
      toggleable: true,
      fields: [
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "note", label: "Toelichting" },
      ],
    },
  ],
};

export const CONTACT_DEFAULT = {
  seo: {
    metaTitle: "Contact — TPN | Toekomst Plan Nederland",
    metaDescription:
      "Neem contact op met TPN voor vragen, ideeën of om mee te denken over het plan voor Nederland.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    kicker: "Contact",
    title: "Contact",
    intro:
      "Heb je een vraag, een idee of wil je meedenken met TPN? We horen het graag — elk serieus bericht wordt gelezen.",
  },
  form: {
    title: "Stuur een bericht",
    submitLabel: "Verstuur bericht",
  },
  aside: {
    visible: true,
    title: "Direct contact",
    note: "Berichten via dit formulier worden veilig opgeslagen en door TPN gelezen.",
  },
};

// --------------------------- STANDPUNTEN -----------------------------------
// The themes themselves are relational (PolicyTheme/PolicyProposal); this page
// content holds only the hero and closing CTA.

export const STANDPUNTEN_SPEC: PageSpec = {
  key: "standpunten",
  label: "Standpunten",
  sections: [
    seoSection,
    {
      name: "hero",
      label: "Hero",
      fields: [
        { kind: "text", name: "kicker", label: "Kicker" },
        { kind: "text", name: "title", label: "Titel" },
        { kind: "textarea", name: "intro", label: "Introtekst" },
      ],
    },
    {
      name: "cta",
      label: "Afsluitende CTA",
      toggleable: true,
      fields: [
        { kind: "text", name: "headline", label: "Headline" },
        { kind: "textarea", name: "text", label: "Tekst" },
        { kind: "group", name: "primaryButton", label: "Primaire knop", fields: buttonFields },
      ],
    },
  ],
};

export const STANDPUNTEN_DEFAULT = {
  seo: {
    metaTitle: "Standpunten — TPN | Toekomst Plan Nederland",
    metaDescription:
      "De standpunten van TPN per thema: het probleem, onze richting en concrete voorstellen voor korte en lange termijn.",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
  },
  hero: {
    kicker: "Per thema",
    title: "Waar TPN voor staat",
    intro:
      "Per thema beschrijven we het probleem, onze richting en onze voorstellen. Dit zijn richtingen en voorstellen die we verder uitwerken — geen definitief verkiezingsprogramma. Kies een thema via het kompas of zoek direct in alle voorstellen.",
  },
  cta: {
    visible: true,
    headline: "Eens met de richting? Bouw mee.",
    text: "TPN begint als beweging. Denk mee, volg ons en deel het plan met wie vooruit wil.",
    primaryButton: { label: "Doe mee met TPN", url: "/doe-mee" },
  },
};

// ----------------------------- Registry ------------------------------------

export const PAGE_SPECS: Record<string, PageSpec> = {
  home: HOME_SPEC,
  "waarom-tpn": WAAROM_SPEC,
  "onze-koers": KOERS_SPEC,
  "doe-mee": DOEMEE_SPEC,
  contact: CONTACT_SPEC,
  standpunten: STANDPUNTEN_SPEC,
};

export const PAGE_DEFAULTS: Record<string, unknown> = {
  home: HOME_DEFAULT,
  "waarom-tpn": WAAROM_DEFAULT,
  "onze-koers": KOERS_DEFAULT,
  "doe-mee": DOEMEE_DEFAULT,
  contact: CONTACT_DEFAULT,
  standpunten: STANDPUNTEN_DEFAULT,
};

export const PAGE_KEYS = Object.keys(PAGE_SPECS);

// Public route for each fixed page (used for preview links and revalidation).
export const PAGE_PUBLIC_PATH: Record<string, string> = {
  home: "/",
  "waarom-tpn": "/waarom-tpn",
  "onze-koers": "/onze-koers",
  "doe-mee": "/doe-mee",
  contact: "/contact",
  standpunten: "/standpunten",
};

export type HomeData = typeof HOME_DEFAULT;
export type WaaromData = typeof WAAROM_DEFAULT;
export type KoersData = typeof KOERS_DEFAULT;
export type DoeMeeData = typeof DOEMEE_DEFAULT;
export type ContactData = typeof CONTACT_DEFAULT;
export type StandpuntenData = typeof STANDPUNTEN_DEFAULT;
