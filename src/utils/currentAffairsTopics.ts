export interface CurrentAffairTopicDef {
  id: string;
  name: string;
  hindiName: string;
  shortDesc: string;
  iconKey:
    | 'sports'
    | 'persons'
    | 'appointments'
    | 'awards'
    | 'summits'
    | 'obituaries'
    | 'days'
    | 'culture'
    | 'environment'
    | 'science'
    | 'economy'
    | 'international'
    | 'national'
    | 'schemes'
    | 'books';
  iconBg: string;
  iconColor: string;
  ringColor: string;
  defaultBanner: string;
}

export const CURRENT_AFFAIRS_TOPICS: CurrentAffairTopicDef[] = [
  {
    id: 'sports',
    name: 'Sports',
    hindiName: 'खेल-कूद',
    shortDesc: 'Tournaments, medals, records & championships',
    iconKey: 'sports',
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    ringColor: 'border-blue-100',
    defaultBanner: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'persons-in-news',
    name: 'Persons in News',
    hindiName: 'चर्चित व्यक्ति',
    shortDesc: 'Key personalities, leaders & achievers in news',
    iconKey: 'persons',
    iconBg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    ringColor: 'border-purple-100',
    defaultBanner: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'appointments-resignations',
    name: 'Appointments & Resignations',
    hindiName: 'नियुक्तियाँ एवं त्यागपत्र',
    shortDesc: 'Constitutional heads, CEOs, judges & officials',
    iconKey: 'appointments',
    iconBg: 'bg-cyan-50',
    iconColor: 'text-cyan-700',
    ringColor: 'border-cyan-100',
    defaultBanner: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'awards-honours',
    name: 'Awards & Honours',
    hindiName: 'पुरस्कार एवं सम्मान',
    shortDesc: 'Padma, Nobel, Sahitya, sports & global honours',
    iconKey: 'awards',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    ringColor: 'border-amber-100',
    defaultBanner: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'summits-conferences-committees',
    name: 'Summits, Conferences & Committees',
    hindiName: 'शिखर सम्मेलन एवं समितियाँ',
    shortDesc: 'G20, BRICS, COP, national panels & task forces',
    iconKey: 'summits',
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    ringColor: 'border-emerald-100',
    defaultBanner: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'obituaries',
    name: 'Obituaries',
    hindiName: 'निधन / श्रद्धांजलि',
    shortDesc: 'Notable personalities & their legacy',
    iconKey: 'obituaries',
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-600',
    ringColor: 'border-slate-200',
    defaultBanner: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'important-days-themes',
    name: 'Important Days & Themes',
    hindiName: 'महत्वपूर्ण दिवस एवं थीम',
    shortDesc: 'National & international observances with themes',
    iconKey: 'days',
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    ringColor: 'border-rose-100',
    defaultBanner: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'art-culture-heritage',
    name: 'Art, Culture & Heritage',
    hindiName: 'कला, संस्कृति एवं विरासत',
    shortDesc: 'UNESCO sites, GI tags, festivals & monuments',
    iconKey: 'culture',
    iconBg: 'bg-orange-50',
    iconColor: 'text-amber-700',
    ringColor: 'border-orange-100',
    defaultBanner: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'environment-ecology',
    name: 'Environment & Ecology',
    hindiName: 'पर्यावरण एवं पारिस्थितिकी',
    shortDesc: 'Biodiversity, climate policy, parks & Ramsar sites',
    iconKey: 'environment',
    iconBg: 'bg-green-50',
    iconColor: 'text-green-600',
    ringColor: 'border-green-100',
    defaultBanner: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'science-technology-defence',
    name: 'Science, Technology & Defence',
    hindiName: 'विज्ञान, प्रौद्योगिकी एवं रक्षा',
    shortDesc: 'ISRO, DRDO, AI, missiles & military exercises',
    iconKey: 'science',
    iconBg: 'bg-sky-50',
    iconColor: 'text-blue-600',
    ringColor: 'border-sky-100',
    defaultBanner: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'economy-banking-finance',
    name: 'Economy, Banking & Finance',
    hindiName: 'अर्थव्यवस्था, बैंकिंग एवं वित्त',
    shortDesc: 'RBI policy, budget, GDP, SEBI & financial reports',
    iconKey: 'economy',
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-700',
    ringColor: 'border-teal-100',
    defaultBanner: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'international-affairs',
    name: 'International Affairs',
    hindiName: 'अंतर्राष्ट्रीय घटनाक्रम',
    shortDesc: 'Bilateral ties, UN bodies, treaties & geopolitics',
    iconKey: 'international',
    iconBg: 'bg-violet-50',
    iconColor: 'text-violet-600',
    ringColor: 'border-violet-100',
    defaultBanner: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'national-polity-affairs',
    name: 'National & Polity Affairs',
    hindiName: 'राष्ट्रीय एवं राजव्यवस्था',
    shortDesc: 'Parliament, Supreme Court, Constitution & states',
    iconKey: 'national',
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-700',
    ringColor: 'border-amber-200/70',
    defaultBanner: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'schemes',
    name: 'Schemes',
    hindiName: 'सरकारी योजनाएँ',
    shortDesc: 'Central & state flagship welfare missions',
    iconKey: 'schemes',
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-600',
    ringColor: 'border-orange-100',
    defaultBanner: 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=80'
  },
  {
    id: 'books-and-authors',
    name: 'Books And Authors',
    hindiName: 'पुस्तकें एवं लेखक',
    shortDesc: 'New literary releases, biographies & award works',
    iconKey: 'books',
    iconBg: 'bg-red-50',
    iconColor: 'text-red-600',
    ringColor: 'border-red-100',
    defaultBanner: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=80'
  }
];

export const CURRENT_AFFAIRS_TOPIC_NAMES: string[] = CURRENT_AFFAIRS_TOPICS.map(t => t.name);

const LEGACY_TOPIC_MAP: Record<string, string> = {
  'polity & constitution': 'National & Polity Affairs',
  'polity': 'National & Polity Affairs',
  'national': 'National & Polity Affairs',
  'national affairs': 'National & Polity Affairs',
  'national & polity affairs': 'National & Polity Affairs',
  'state special': 'National & Polity Affairs',
  'rajasthan': 'National & Polity Affairs',
  'economy & banking': 'Economy, Banking & Finance',
  'economy': 'Economy, Banking & Finance',
  'banking': 'Economy, Banking & Finance',
  'economy, banking & finance': 'Economy, Banking & Finance',
  'science & technology': 'Science, Technology & Defence',
  'science & tech': 'Science, Technology & Defence',
  'defense & security': 'Science, Technology & Defence',
  'defence & security': 'Science, Technology & Defence',
  'science, technology & defence': 'Science, Technology & Defence',
  'environment': 'Environment & Ecology',
  'environment & ecology': 'Environment & Ecology',
  'international relations': 'International Affairs',
  'international': 'International Affairs',
  'international affairs': 'International Affairs',
  'sports': 'Sports',
  'persons in news': 'Persons in News',
  'appointments & resignations': 'Appointments & Resignations',
  'appointments': 'Appointments & Resignations',
  'awards & honours': 'Awards & Honours',
  'awards': 'Awards & Honours',
  'summits, conferences & committees': 'Summits, Conferences & Committees',
  'summits': 'Summits, Conferences & Committees',
  'obituaries': 'Obituaries',
  'important days & themes': 'Important Days & Themes',
  'important days': 'Important Days & Themes',
  'art, culture & heritage': 'Art, Culture & Heritage',
  'art & culture': 'Art, Culture & Heritage',
  'schemes': 'Schemes',
  'government schemes': 'Schemes',
  'books and authors': 'Books And Authors',
  'books & authors': 'Books And Authors'
};

/**
 * Normalizes both new and legacy Current Affairs category labels to one of the
 * 15 canonical topic names so existing Supabase/Firestore articles never disappear.
 */
export function normalizeCurrentAffairCategory(rawCategory?: string): string {
  const trimmed = (rawCategory || '').trim();
  if (!trimmed) return 'National & Polity Affairs';

  const exact = CURRENT_AFFAIRS_TOPICS.find(
    t => t.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (exact) return exact.name;

  const mapped = LEGACY_TOPIC_MAP[trimmed.toLowerCase()];
  if (mapped) return mapped;

  const lower = trimmed.toLowerCase();
  if (lower.includes('sport') || lower.includes('olymp') || lower.includes('cricket')) return 'Sports';
  if (lower.includes('person')) return 'Persons in News';
  if (lower.includes('appoint') || lower.includes('resign')) return 'Appointments & Resignations';
  if (lower.includes('award') || lower.includes('honour') || lower.includes('nobel')) return 'Awards & Honours';
  if (lower.includes('summit') || lower.includes('conferen') || lower.includes('committ')) return 'Summits, Conferences & Committees';
  if (lower.includes('obituar')) return 'Obituaries';
  if (lower.includes('day') || lower.includes('theme')) return 'Important Days & Themes';
  if (lower.includes('art') || lower.includes('cultur') || lower.includes('heritag')) return 'Art, Culture & Heritage';
  if (lower.includes('envir') || lower.includes('ecolog') || lower.includes('climat')) return 'Environment & Ecology';
  if (lower.includes('sci') || lower.includes('tech') || lower.includes('defen') || lower.includes('space')) return 'Science, Technology & Defence';
  if (lower.includes('econ') || lower.includes('bank') || lower.includes('finan')) return 'Economy, Banking & Finance';
  if (lower.includes('internat') || lower.includes('world') || lower.includes('foreign')) return 'International Affairs';
  if (lower.includes('scheme') || lower.includes('yojana')) return 'Schemes';
  if (lower.includes('book') || lower.includes('author')) return 'Books And Authors';

  return 'National & Polity Affairs';
}

export function getTopicDefinition(category?: string): CurrentAffairTopicDef {
  const canonical = normalizeCurrentAffairCategory(category);
  return (
    CURRENT_AFFAIRS_TOPICS.find(t => t.name === canonical) ||
    CURRENT_AFFAIRS_TOPICS[12]
  );
}
