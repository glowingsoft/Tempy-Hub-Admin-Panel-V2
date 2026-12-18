/**
 * Centralized Landing Page Data
 * Single source of truth for all copy, metrics, features, specifications, and layout data across the Tempy Hub landing experience.
 */

export const LANDING_PAGE_DATA = {
  // ---------------------------------------------------------------------------
  // Global & Navigation
  // ---------------------------------------------------------------------------
  global: {
    brandName: 'TEMPY HUB',
    tagline: 'One platform. Every shift, every visit.',
    ticker: [
      'CQC READY',
      'GDPR COMPLIANT',
      'UK DATA HOSTED',
      '1,000,000+ SHIFTS SCHEDULED',
      'ISO 27001 CLOUD',
      'NHS DSPT ALIGNED',
    ],
    navLinks: [
      { label: 'Modules', href: '#platform' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Privacy', href: '#privacy' },
      { label: 'FAQ', href: '#faq' },
    ],
    navCta: { label: 'Register Interest', href: '#interest' },
    betaBar: {
      label: 'Beta',
      text: 'Tempy Hub is in beta testing and goes live in January 2027. Details and prices may change.',
    },
  },

  // ---------------------------------------------------------------------------
  // 01. Hero Section
  // ---------------------------------------------------------------------------
  hero: {
    kicker: 'Modular software for care homes',
    h1: 'Digital sign-in, rotas and family communication.',
    // Second part of the headline, shown in sky blue.
    h1Highlight: 'Choose only the modules you need.',
    body: 'Replace paper sign-in with private digital check-in. Add fire drills, rotas, staff compliance and a family portal when you need them. Pay only for the modules you use.',
    primaryCta: 'Register your interest',
    secondaryCta: 'See pricing',
    // Example figures only.
    register: {
      title: 'Who is in the building',
      counts: [
        { value: 28, label: 'Staff', icon: 'solar:users-group-rounded-bold' },
        { value: 5, label: 'Visitors', icon: 'solar:user-id-bold' },
        { value: 2, label: 'Professionals', icon: 'solar:stethoscope-bold' },
        { value: 36, label: 'Residents in', icon: 'solar:home-smile-bold' },
        { value: 2, label: 'Residents out', icon: 'solar:walking-bold', highlight: true },
      ],
      rows: [
        { label: 'Senior carer', tag: 'Checked in', type: 'in' },
        { label: 'District nurse', tag: 'Professional', type: 'visitor' },
        { label: 'Family visitor', tag: 'Visitor', type: 'visitor' },
        { label: 'Resident, out with family', tag: 'Out', type: 'out' },
      ],
    },
  },

  // ---------------------------------------------------------------------------
  // 02. How It Works
  // ---------------------------------------------------------------------------
  howItWorks: {
    kicker: 'How it works',
    title: 'Every module is optional',
    intro: 'Pick the modules you want. You are billed for those only.',
    steps: [
      {
        title: 'Pick your modules',
        desc: 'Choose from sign-in, fire drills, rostering, staff compliance and the family portal.',
        icon: 'solar:widget-add-bold',
      },
      {
        title: 'Pay for what you use',
        desc: 'Prices are per module, per resident or per staff member. Every module can be paid monthly by direct debit.',
        icon: 'solar:card-bold',
      },
      {
        title: 'Request shifts for free',
        desc: 'Requesting shifts through Tempy is free with any module.',
        icon: 'solar:gift-bold',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 03. Modules (also feeds the sticky module bar)
  // ---------------------------------------------------------------------------
  modules: {
    kicker: 'The modules',
    title: 'What each module does',
    items: [
      {
        id: 'signin',
        chip: 'Sign-in and kiosk',
        icon: 'solar:tablet-bold',
        title: 'Sign-in, kiosk, surveys and documents',
        price: { amount: '£300', unit: 'a year', offer: 'half price for the first year' },
        desc: 'Replace the paper sign-in book. Staff, visitors and professionals check in and out privately.',
        features: [
          { text: 'Check in and out by scanning a QR code', icon: 'solar:qr-code-bold' },
          { text: 'See who is in and out of the building, including residents', icon: 'solar:users-group-rounded-bold' },
          { text: 'Share documents when people sign in, or in your communications', icon: 'solar:document-text-bold' },
          {
            text: 'Create surveys and feedback questions for everyone or for chosen groups',
            icon: 'solar:chat-square-like-bold',
          },
          { text: 'Report on survey responses', icon: 'solar:chart-2-bold' },
          { text: 'Brand your kiosk with your logo, colour scheme and tiles', icon: 'solar:palette-bold' },
        ],
        tiles: [
          { label: 'QR code for care home reviews', icon: 'solar:star-bold' },
          { label: 'QR code generator for links and information', icon: 'solar:link-round-bold' },
          { label: 'Your logo', icon: 'solar:gallery-wide-bold' },
          { label: 'Your colour scheme', icon: 'solar:palette-bold' },
        ],
        media: {
          portrait: true,
          main: {
            key: 'kioskTabletReception',
            alt: 'Wall-mounted tablet at a care home reception showing a welcome screen with a QR code for check-in',
          },
          inset: { key: 'bento03Kiosk', alt: 'Hand entering a PIN on a wall-mounted check-in tablet' },
        },
      },
      {
        id: 'fire',
        chip: 'Fire drills and PEEPs',
        icon: 'solar:fire-bold',
        title: 'Fire drills and PEEPs',
        price: { amount: '£1', unit: 'per resident per month', offer: 'half price for the first 3 months' },
        desc: "Manage fire drills and record each resident's PEEP (Personal Emergency Evacuation Plan).",
        features: [
          { text: 'Manage fire drills and keep compliance records', icon: 'solar:clipboard-check-bold' },
          { text: 'Record a PEEP for every resident', icon: 'solar:shield-user-bold' },
          { text: 'Add red, amber or green pins to your floor plans', icon: 'solar:map-point-bold' },
          {
            text: 'Print fire drill and compliance records, PEEPs, PEEP summaries and floor plans',
            icon: 'solar:printer-bold',
          },
        ],
        legend: [
          { label: 'Green', color: '#22C55E' },
          { label: 'Amber', color: '#FFAB00' },
          { label: 'Red', color: '#FF4842' },
        ],
        media: {
          caption: 'Example floor plan with room pins',
          main: { key: 'heroCareHome3d', alt: 'Illustrated residential care home with gardens and car park' },
          inset: {
            key: 'cutawayFloorPlan',
            alt: 'Cutaway floor plan of a care home with red, amber and green pins marking resident rooms and an assembly point',
          },
          pins: [
            { label: '101', color: '#22C55E', left: '49%', top: '37%' },
            { label: '105', color: '#FFAB00', left: '71%', top: '42%' },
            { label: '112', color: '#22C55E', left: '67%', top: '75%' },
            { label: '118', color: '#FF4842', left: '31%', top: '66%' },
            { label: 'Assembly', color: '#22C55E', left: '49%', top: '93%' },
          ],
        },
      },
      {
        id: 'rota',
        chip: 'Rostering',
        icon: 'solar:calendar-bold',
        title: 'Staff rostering and reporting',
        price: { amount: '£1', unit: 'per staff member per month', offer: 'half price for the first 3 months' },
        desc: 'Plan the rota and create payroll reports.',
        features: [
          { text: 'Build the rota and create reports for payroll', icon: 'solar:wallet-money-bold' },
          { text: 'Staff claim available shifts', icon: 'solar:user-check-bold' },
          { text: 'Staff request leave and time off', icon: 'solar:calendar-mark-bold' },
          { text: 'Attendance reports', icon: 'solar:chart-2-bold' },
        ],
        media: { main: { key: 'bento01Rota', alt: 'Manager planning a colour-coded staff rota on a tablet' } },
      },
      {
        id: 'compliance',
        chip: 'Staff compliance',
        icon: 'solar:shield-check-bold',
        title: 'Staff compliance',
        price: { amount: '£1', unit: 'per staff member per month', offer: 'half price for the first 3 months' },
        desc: 'Keep staff records in one place, with oversight and reports for managers.',
        features: [
          { text: 'Training records', icon: 'solar:diploma-verified-bold' },
          { text: 'Appraisals', icon: 'solar:medal-ribbon-star-bold' },
          { text: 'Supervision records', icon: 'solar:user-speak-bold' },
          { text: 'Competency records', icon: 'solar:clipboard-check-bold' },
          { text: 'Compliance oversight for managers', icon: 'solar:eye-bold' },
          { text: 'Compliance reports across all records', icon: 'solar:chart-2-bold' },
        ],
        media: { main: { key: 'bento05Competency', alt: 'Manager and care assistant reviewing staff records on a laptop' } },
      },
      {
        id: 'families',
        chip: 'Family portal',
        icon: 'solar:heart-bold',
        title: 'Family portal, newsletter and family journal',
        price: { amount: '£1', unit: 'per resident per month', offer: 'half price for the first 3 months' },
        desc: 'Share photos and news with families, and print a journal for each resident.',
        features: [
          { text: 'Private photo page for families, in the style of Instagram', icon: 'solar:gallery-bold' },
          { text: 'Community wall for messages to families', icon: 'solar:chat-round-dots-bold' },
          { text: 'Newsletter with your company branding', icon: 'solar:letter-opened-bold' },
          {
            text: 'Family journal: families send in photos and stories, you approve them, then print the journal for the resident',
            icon: 'solar:notebook-bold',
          },
          {
            text: 'Password protection for residents who need limits on who can view their page',
            icon: 'solar:lock-password-bold',
          },
        ],
        media: {
          main: { key: 'bento06Family', alt: 'Resident and daughter looking at family photos together on a tablet' },
          inset: { key: 'gardenWalkCinematic', alt: 'Care assistant walking with a resident through a care home garden' },
        },
      },
      {
        id: 'shifts',
        chip: 'Request shifts',
        icon: 'solar:calendar-add-bold',
        title: 'Request shifts through Tempy',
        price: { amount: 'Free' },
        desc: 'Short on staff? Request shifts from Tempy partner agencies or staff.',
        features: [
          { text: 'Request shifts when the rota has gaps', icon: 'solar:bell-bing-bold' },
          { text: 'Fill them with Tempy partner agencies or staff', icon: 'solar:users-group-two-rounded-bold' },
        ],
        media: { main: { key: 'bento02Connect', alt: 'Care assistant using a phone in a care home corridor' } },
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 04. Pricing estimate. Keep the amounts in step with the module prices above and the FAQ below.
  // ---------------------------------------------------------------------------
  pricing: {
    kicker: 'Pricing',
    title: 'Build your Hub and see the cost',
    intro: 'Tick your modules and enter your numbers. The estimate includes the introductory offers.',
    defaultResidents: 30,
    defaultStaff: 40,
    defaultModules: ['signin', 'shifts'],
    // `price` is pounds a year when `per` is 'home', pounds a month each for 'resident' and 'staff'.
    options: [
      {
        id: 'signin',
        label: 'Sign-in, kiosk, surveys and documents',
        price: 300,
        per: 'home',
        priceText: '£300 a year',
      },
      {
        id: 'fire',
        label: 'Fire drills and PEEPs',
        price: 1,
        per: 'resident',
        priceText: '£1 per resident per month',
      },
      {
        id: 'rota',
        label: 'Staff rostering and reporting',
        price: 1,
        per: 'staff',
        priceText: '£1 per staff member per month',
      },
      {
        id: 'compliance',
        label: 'Staff compliance',
        price: 1,
        per: 'staff',
        priceText: '£1 per staff member per month',
      },
      {
        id: 'families',
        label: 'Family portal, newsletter and family journal',
        price: 1,
        per: 'resident',
        priceText: '£1 per resident per month',
      },
      {
        id: 'shifts',
        label: 'Request shifts through Tempy',
        price: 0,
        per: 'home',
        priceText: 'Free',
        // Always included, cannot be unticked.
        locked: true,
      },
    ],
    offers:
      'Sign-in, kiosk, surveys and documents is half price for the first year. All other paid modules are half price for the first 3 months. Every module can be paid monthly by direct debit.',
    summary: {
      title: 'Your estimate, first year',
      introMonths: 'Per month, months 1 to 3',
      laterMonths: 'Per month, months 4 to 12',
      note: 'Offers: sign-in, kiosk, surveys and documents is half price for the first year. All other paid modules are half price for the first 3 months. The kiosk module is shown as a monthly equivalent of its annual price. Final pricing is confirmed when you register.',
      cta: 'Register your interest',
    },
  },

  // ---------------------------------------------------------------------------
  // 05. Privacy
  // ---------------------------------------------------------------------------
  privacy: {
    kicker: 'Privacy',
    title: 'You decide who sees what',
    items: [
      {
        title: 'Private sign-in',
        desc: 'People check in digitally, not on a shared paper sheet.',
        icon: 'solar:shield-user-bold',
      },
      {
        title: 'Approved family content',
        desc: 'You approve every photo and story before it goes into the journal.',
        icon: 'solar:gallery-check-bold',
      },
      {
        title: 'Password protection',
        desc: "Limit who can view a resident's page.",
        icon: 'solar:lock-password-bold',
      },
    ],
    image: {
      key: 'gardenWalkCinematic',
      alt: 'Care assistant and resident walking together in a care home garden',
    },
  },

  // ---------------------------------------------------------------------------
  // 06. FAQ
  // ---------------------------------------------------------------------------
  faq: {
    kicker: 'Questions',
    title: 'Frequently asked questions',
    items: [
      {
        q: 'Do I have to use every module?',
        a: 'No. Every module is optional. You only pay for the ones you use.',
      },
      {
        q: 'How much does Tempy Hub cost?',
        a: 'Sign-in, kiosk, surveys and documents is £300 a year. Fire drills and PEEPs and the family portal are £1 per resident per month. Rostering and staff compliance are £1 per staff member per month. Requesting shifts is free.',
      },
      {
        q: 'Is there an introductory offer?',
        a: 'Yes. Sign-in, kiosk, surveys and documents is half price for the first year. All other paid modules are half price for the first 3 months.',
      },
      // Hidden for now.
      // {
      //   q: 'Can I pay by direct debit?',
      //   a: 'Yes. Every module can be paid monthly by direct debit.',
      // },
      {
        q: 'How does QR code sign-in work?',
        a: 'Staff, visitors and professionals scan a QR code to check in or out. You can see who is in the building at any time.',
      },
      {
        q: 'What is a PEEP?',
        a: 'A PEEP is a Personal Emergency Evacuation Plan. It records how a resident would leave the building safely. In Tempy Hub you can record PEEPs and add red, amber or green pins to your floor plans. PEEPs, summaries and floor plans can all be printed.',
      },
      {
        q: 'What can I put on my kiosk?',
        a: 'Your logo, colour scheme and tiles. Tiles include a QR code for care home reviews and a QR code generator for sharing links and information.',
      },
      {
        q: 'Can I report on surveys?',
        a: 'Yes. You can create surveys for everyone or for chosen groups, then report on the responses.',
      },
      {
        q: 'What is the family journal?',
        a: 'Families send in photos and stories. You approve them, then print the journal for the resident.',
      },
      {
        q: 'When is Tempy Hub available?',
        a: 'Tempy Hub is in beta testing and goes live in January 2027.',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 07. Register Interest
  // ---------------------------------------------------------------------------
  interest: {
    title: 'Register your interest',
    text: 'Tempy Hub goes live in January 2027. Tell us which modules you want and we will be in touch.',
    button: 'Register Interest',
    // TODO: add the address that should receive these emails. While it is empty, the visitor's
    // email opens with no recipient.
    email: '',
    subject: 'Tempy Hub interest',
    imageKey: 'statementResidentCarer',
  },

  // ---------------------------------------------------------------------------
  // Statement Section (not on the page at the moment)
  // ---------------------------------------------------------------------------
  statement: {
    lead: 'WE REPLACE THE CHAOS.',
    punch: 'YOU KEEP THE CARE.',
    sub: 'Designed alongside Registered Managers and Care Operations Directors to eliminate administrative friction.',
  },

  // ---------------------------------------------------------------------------
  // Journey Before & After Pairs (not on the page at the moment)
  // ---------------------------------------------------------------------------
  journeyPairs: [
    {
      before: 'Manual rota spreadsheets that break when someone calls in sick',
      after: 'Automated shift schedules with one-click internal bidding and agency fallback',
    },
    {
      before: 'Frantic morning calls to agencies, with rates agreed over the phone',
      after: 'Transparent agency spend, with fill rates visible on Tempy Connect',
    },
    {
      before: 'Paper fire drill clipboards with outdated mobility and room info',
      after: 'Evacuation roll call from the drill register, with PEEP pins on the floor plan',
    },
    {
      before: 'Worried families calling the front desk for daily resident status',
      after: 'Families connected via photo journals, digital gazettes and community walls',
    },
    {
      before: 'Stressed managers dreading inspections and hunting for compliance records',
      after: 'One-click audit reports ready for fire safety inspectors and CQC inspectors',
    },
  ],

  // ---------------------------------------------------------------------------
  // The Ecosystem (Platform Rail, not on the page at the moment)
  // ---------------------------------------------------------------------------
  ecosystem: {
    kicker: 'THE ECOSYSTEM',
    titleLine1: 'ONE PLATFORM.',
    titleLine2: 'EVERY PILLAR COVERED.',
    intro: 'Built specifically to replace disjointed single-purpose tools with an integrated operational spine.',
    pillars: [
      {
        idx: '01',
        title: 'ROTA & SHIFT MANAGEMENT',
        desc: 'Drag-and-drop rota, skills matching, shift claims, repeat templates, conflict detection including rest-period rules and overtime caps.',
        icon: 'solar:calendar-bold-duotone',
        badge: 'Core Scheduling',
        accent: '#74D4FF',
        colSpan: 7,
        imageKey: 'bento01Rota',
        features: [
          'Interactive 4-week drag-and-drop schedule planner',
          'Skills and training matching per care home floor',
          'Working Time Directive & rest-period validation',
          'Open shift broadcast with 1-click team bidding',
          'Direct payroll CSV export with overtime rules',
        ],
        metric: '98.4% Shifts filled internally',
      },
      {
        idx: '02',
        title: 'TEMPY CONNECT',
        desc: 'One-click broadcast to vetted agencies, live fill-rate tracking, central spend and consolidated invoicing, instant claim approval.',
        icon: 'solar:users-group-rounded-bold-duotone',
        badge: 'Agency Marketplace',
        accent: '#38BDF8',
        colSpan: 5,
        imageKey: 'bento02Connect',
        features: [
          'Instant multi-agency broadcast for emergency cover',
          'Guaranteed fill rate tracking in under 4 minutes',
          'Automated compliance checks (DBS, NMC, Right to Work)',
          'Consolidated weekly invoicing with zero hidden markups',
          'Real-time agency spend reduction analytics',
        ],
        metric: '4 Mins average fill time',
      },
      {
        idx: '03',
        title: 'KIOSK, TIME & ATTENDANCE',
        desc: 'ID / 4-digit PIN / QR verification, live on-site headcount, automated breaks and overtime calculation, GPS mobile clock-in, visitor passcodes.',
        icon: 'solar:tablet-bold-duotone',
        badge: 'Hardware & Attendance',
        accent: '#A78BFA',
        colSpan: 4,
        imageKey: 'bento03Kiosk',
        features: [
          'Dedicated wall-mounted reception kiosk hardware',
          'Fast 4-digit PIN & contactless QR sign-in',
          'Live on-site staff, visitor & contractor headcount',
          'Automatic break deductions & timesheet generation',
          'Geofenced mobile clock-in for visiting clinicians',
        ],
        metric: '100% Verified attendance',
      },
      {
        idx: '04',
        title: 'PEEP & FIRE DRILLS',
        desc: 'Interactive floor plans, resident mobility pins, muster roll call with Safe / Accounted For / Assistance Needed / Missing, drill PDF exports.',
        icon: 'solar:shield-warning-bold-duotone',
        badge: 'Emergency & Safety',
        accent: '#FF6B6B',
        colSpan: 8,
        featured: true,
        imageKey: 'bento04Peep',
        features: [
          'Interactive 3D isometric care home floor plans',
          'Colour-coded resident evacuation mobility pins (PEEP)',
          'Live muster roll call with instant headcounts',
          'Offline tablet sync during fire alarm activation',
          '1-Click CQC & fire inspection PDF audit reports',
        ],
        metric: '3m 42s drill evacuation speed',
      },
      {
        idx: '05',
        title: 'COMPETENCY & SUPERVISION',
        desc: 'Heatmap skill matrix, supervision cycles, appraisals, document vault and verified e-sign compliance tracking.',
        icon: 'solar:diploma-verified-bold-duotone',
        badge: 'Workforce Compliance',
        accent: '#2DD4BF',
        colSpan: 5,
        imageKey: 'bento05Competency',
        features: [
          'Visual skill matrix heatmap across all care staff',
          'Automated 30/60/90-day mandatory training expiry alerts',
          'Staff 1-to-1 supervision logs & appraisal records',
          'Encrypted policy document vault with e-signatures',
          'Single-click Care Quality Commission compliance exports',
        ],
        metric: '100% CQC audit readiness',
      },
      {
        idx: '06',
        title: 'FAMILY JOURNAL',
        desc: 'Digital gazette, moderated community wall, photo consent workflow, and secure family updates in real time.',
        icon: 'solar:heart-bold-duotone',
        badge: 'Family Engagement',
        accent: '#F472B6',
        colSpan: 7,
        imageKey: 'bento06Family',
        features: [
          'Moderated care home activity & community noticeboard',
          'GDPR-compliant resident photo consent controls',
          'Secure dedicated family portal & mobile notifications',
          'Daily digital newsletter and dining menu updates',
          'Direct family messaging with registered managers',
        ],
        metric: '96% Family satisfaction score',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // Evacuation and PEEP Section (not on the page at the moment)
  // ---------------------------------------------------------------------------
  evacuation: {
    kicker: 'EVACUATION AND PEEP',
    headline: 'When the alarm sounds, everyone is accounted for.',
    body: "Raise a smoke alarm or a real fire from the kiosk or your phone. Every user's app gets the alert, each manager sees their own team on the roll call, and the count keeps working if the connection drops.",
    checks: [
      {
        title: 'Two alert types.',
        desc: 'Smoke alarm for drills and precautions, real fire for emergencies.',
        icon: 'solar:fire-bold',
        color: '#FF4842',
      },
      {
        title: 'Resident PEEPs on file.',
        desc: 'Floor plans with room pins, reviewed on a cycle your home sets.',
        icon: 'solar:map-point-bold',
        color: '#74D4FF',
      },
      {
        title: 'Drill records ready for inspection.',
        desc: 'Drills, compartment drills and events, tracked against yearly targets.',
        icon: 'solar:clipboard-check-bold',
        color: '#22C55E',
      },
    ],
    floorPlanPins: [
      {
        id: 'p1',
        room: 'Rm 101',
        resident: 'Arthur Ward',
        status: 'Independent',
        color: '#22C55E',
        top: '28%',
        left: '26%',
        desc: 'Unassisted primary exit evacuation',
      },
      {
        id: 'p2',
        room: 'Rm 105',
        resident: 'Eleanor Kelly',
        status: 'Assisted 1-Person',
        color: '#FFAB00',
        top: '34%',
        left: '68%',
        desc: 'Requires 1-carer walking guide',
      },
      {
        id: 'p3',
        room: 'Rm 118',
        resident: 'Margaret Hall',
        status: 'Evac Chair / Bedbound',
        color: '#FF4842',
        top: '65%',
        left: '36%',
        desc: 'Evac Chair · 2 dedicated carers',
      },
      {
        id: 'p4',
        room: 'Rm 112',
        resident: 'David Evans',
        status: 'Independent',
        color: '#22C55E',
        top: '58%',
        left: '74%',
        desc: 'Unassisted primary exit evacuation',
      },
      {
        id: 'p5',
        room: 'Muster A',
        resident: 'Exit A Assembly',
        status: 'Primary Safe Zone',
        color: '#10B981',
        top: '78%',
        left: '56%',
        desc: 'Designated courtyard muster area',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // What the platform does (not on the page at the moment)
  // Feature statements only: a number goes here once it has a named home and a date behind it.
  // ---------------------------------------------------------------------------
  stats: [
    { label: 'Verified attendance on every shift' },
    { label: 'Live on-site headcount, all shift types' },
    { label: 'Guided setup with a UK support team' },
    { label: 'One click to your Tempy agency network' },
  ],

  // ---------------------------------------------------------------------------
  // Cinematic Banner (not on the page at the moment)
  // ---------------------------------------------------------------------------
  cinematic: {
    headline: 'CARE THAT WORKS AS HARD AS YOU DO.',
    points: ['ONE PLATFORM', 'ONE POINT OF CONTACT', 'FULL SITE VISIBILITY'],
  },

  // ---------------------------------------------------------------------------
  // Stakeholders ("Who We Stand With") (not on the page at the moment)
  // ---------------------------------------------------------------------------
  whoWeStandWith: [
    {
      idx: '01',
      role: 'OWNERS & EXECUTIVES',
      highlight: 'Multi-site labour control, retention, and inspection readiness',
      desc: 'Gain cross-group visibility into labour margins, agency reliance, and statutory training records. Protect your operating licence and care home brand reputation.',
    },
    {
      idx: '02',
      role: 'REGISTERED MANAGERS',
      highlight: 'Less time on rota admin, and no rota panic on a Friday',
      desc: 'Go home knowing the weekend shifts are covered without frantic phone calls. Walk into CQC inspections with instant digital audits and timestamped evidence.',
    },
    {
      idx: '03',
      role: 'CARERS & NURSES',
      highlight: 'Total schedule clarity on mobile with flexible shift claims',
      desc: 'View assigned shifts, claim premium shifts for extra income, request annual leave, and clock in with a single touch or PIN at the kiosk.',
    },
    {
      idx: '04',
      role: 'FAMILIES',
      highlight: 'Peace of mind with photo updates and gazettes',
      desc: 'Receive digital photo updates, activity milestones, and notices directly through the secure family portal with full GDPR consent safeguards.',
    },
    {
      idx: '05',
      role: 'RECEPTION & VISITORS',
      highlight: 'Fast, secure sign-in with automatic muster roll call',
      desc: 'Visitors and visiting healthcare professionals sign in at the kiosk with one-time passcodes, instantly appearing on the live evacuation register.',
    },
  ],

  // ---------------------------------------------------------------------------
  // Dedicated Kiosk Hardware Showcase (not on the page at the moment)
  // ---------------------------------------------------------------------------
  kioskHardware: {
    kicker: 'PHYSICAL HARDWARE · RECEPTION TABLET KIOSK',
    headline: 'HARDWARE DESIGNED FOR THE FRONT DESK.',
    intro: 'Commercial-grade, wall-mounted or desktop tablet stations designed for continuous 24/7 care home reception operation. Sealed anti-tamper enclosure with PoE or 24 V supply.',
    pills: {
      leftPhoto: 'ONLINE · 24 V POWERED',
      pinPhoto: 'SARAH J. · SENIOR CARER CLOCKED IN',
    },
    features: [
      {
        idx: '01',
        title: '4-DIGIT PIN & RFID VERIFICATION',
        desc: 'Fast clock-in for carers and nurses. Automatically computes shift handovers, breaks, and overtime rules.',
        icon: 'solar:key-minimalistic-square-bold',
        accent: '#22C55E',
      },
      {
        idx: '02',
        title: 'VISITOR & CONTRACTOR PASSCODES',
        desc: 'Family sign-in with digital health declarations, instant contractor time stamps, and agency badge checks.',
        icon: 'solar:shield-check-bold',
        accent: '#38BDF8',
      },
      {
        idx: '03',
        title: 'FIRE MUSTER ROLL CALL',
        desc: 'Every tap immediately synchronises on-site headcounts with the emergency evacuation map on any manager tablet.',
        icon: 'solar:fire-bold',
        accent: '#FF4842',
      },
    ],
    specStrip: {
      label: 'SPECIFICATION: INDUSTRIAL VESA WALL MOUNT · TAMPER RESISTANT · BACKUP BATTERY',
      chips: ['IPAD / IOS', 'ANDROID TABLET', 'TOUCH TERMINAL', '24V DC / POE'],
    },
  },

  // ---------------------------------------------------------------------------
  // ROI Calculator (not on the page at the moment)
  // ---------------------------------------------------------------------------
  calculator: {
    title: 'ESTIMATE YOUR OPERATIONAL ROI',
    subtitle: 'See how much your home or multi-site group saves each month with automated shift allocation and audit readiness.',
    defaultBeds: 45,
    defaultAgencyHours: 280,
  },

  // ---------------------------------------------------------------------------
  // Security & Trust (not on the page at the moment)
  // ---------------------------------------------------------------------------
  security: [
    {
      title: 'UK DATA RESIDENCY',
      desc: 'Hosted in UK data centres, with ISO 27001 alignment and NHS Data Security and Protection Toolkit (DSPT) alignment.',
      icon: 'solar:shield-check-bold',
    },
    {
      title: 'ROLE-BASED ACCESS',
      desc: 'Granular permissions ensure carers, nurses, managers, owners, and agency staff see strictly what is pertinent to their duty.',
      icon: 'solar:lock-keyhole-minimalistic-bold',
    },
    {
      title: 'PHOTO PRIVACY SAFEGUARD',
      desc: 'Multi-tiered moderation workflow with automated resident consent filtering before images reach family walls or gazettes.',
      icon: 'solar:camera-minimalistic-bold',
    },
    {
      title: 'CQC EVIDENCE EXPORTER',
      desc: 'Generate complete inspection packs for Safe, Effective, Caring, Responsive and Well-Led key lines of enquiry at a touch.',
      icon: 'solar:document-medicine-bold',
    },
  ],

  // ---------------------------------------------------------------------------
  // Sectors Marquee (not on the page at the moment)
  // ---------------------------------------------------------------------------
  sectorsMarquee: [
    'NURSING HOMES',
    'RESIDENTIAL CARE',
    'DEMENTIA SPECIALISTS',
    'MULTI-SITE CARE GROUPS',
    'EXTRA CARE HOUSING',
  ],

  // ---------------------------------------------------------------------------
  // 08. Footer
  // ---------------------------------------------------------------------------
  footer: {
    tagline: 'Modular software for care homes. Beta, live January 2027.',
    links: [
      { label: 'Tempy', href: 'https://tempy.co.uk' },
      { label: 'Privacy policy', href: 'https://tempy.co.uk/privacy-policy' },
    ],
  },
};

// Aliases for legacy imports
export const LANDING_CONTENT = {
  ...LANDING_PAGE_DATA,
  platformRail: LANDING_PAGE_DATA.ecosystem.pillars,
  navLinks: LANDING_PAGE_DATA.global.navLinks,
  ticker: LANDING_PAGE_DATA.global.ticker,
};
