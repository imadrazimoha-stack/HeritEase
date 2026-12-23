import { Monument } from '../types/monument';

export const MONUMENTS: Monument[] = [
  {
    id: 'taj-mahal',
    name: 'Taj Mahal',
    alternateNames: ['Crown of the Palace', 'Rauza-i-Munawwara'],
    city: 'Agra',
    state: 'Uttar Pradesh',
    country: 'India',
    regionLabel: 'North India',
    latitude: 27.1751,
    longitude: 78.0421,
    commissionedBy: 'Mughal Emperor Shah Jahan',
    mainArchitect: 'Ustad Ahmad Lahori',
    tagline: 'Ivory-white marble mausoleum on the southern bank of the Yamuna.',
    image: '/images/taj-mahal-hero.jpg',
    supportingImage: '/images/red-fort.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '17th Century (1632–1653)',
      architecturalStyle: 'Mughal Architecture',
      dimension: '73 m',
      recognition: 'UNESCO World Heritage Site',
    },
    locationInfo: {
      address: 'Dharmapuri, Forest Colony, Tajganj, Agra, Uttar Pradesh',
      coordinates: '27.1751° N, 78.0421° E',
      heritageZone: 'Yamuna Riverfront Monument Precinct',
    },
    overview:
      'The Taj Mahal is an ivory-white marble mausoleum on the right bank of the river Yamuna in Agra. Commissioned in 1632 by Mughal Emperor Shah Jahan, it stands as one of the finest masterpieces of Mughal architecture.',
    history:
      'Built between 1632 and 1653 to house the tomb of Mumtaz Mahal, the Taj Mahal brought together artisans, calligraphers, and architects from across the Mughal Empire, Persia, and Central Asia under chief architect Ustad Ahmad Lahori.',
    architecture:
      'Combining Persian, Islamic, and Indian architectural traditions, the complex is renowned for its symmetrical charbagh gardens, lotus-topped onion dome, four slender minarets, and intricate pietra dura floral inlays of semi-precious stones.',
    culturalSignificance:
      'Recognized as a UNESCO World Heritage Site in 1983 and celebrated as one of the New Seven Wonders of the World, the Taj Mahal endures as a timeless emblem of India’s artistic refinement and cultural synthesis.',
    audioSummary:
      'The Taj Mahal in Agra, Uttar Pradesh, was commissioned in 1632 by Emperor Shah Jahan. Crafted from luminous Makrana marble along the Yamuna River, its symmetrical gardens, towering central dome, and delicate gemstone inlays make it an icon of Mughal heritage.',
    timeline: [
      {
        year: '1632',
        title: 'Construction Begins',
        description: 'Emperor Shah Jahan initiates the imperial mausoleum along the Yamuna.',
      },
      {
        year: '1648',
        title: 'Mausoleum Completed',
        description: 'The main white marble tomb and central dome structure are finished.',
      },
      {
        year: '1983',
        title: 'UNESCO Inscription',
        description: 'Designated a UNESCO World Heritage Site for universal architectural value.',
      },
    ],
    sources: [
      {
        title: 'Taj Mahal – World Heritage List',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/252/',
        note: 'Official World Heritage dossier and historical criteria.',
      },
      {
        title: 'Agra Circle – Taj Mahal Conservation',
        publisher: 'Archaeological Survey of India',
        url: 'https://asi.nic.in/',
        note: 'Architectural survey and preservation records.',
      },
    ],
  },
  {
    id: 'qutub-minar',
    name: 'Qutub Minar',
    alternateNames: ['Qutb Minar', 'Qutab Minar'],
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    regionLabel: 'North India',
    latitude: 28.5245,
    longitude: 77.1855,
    commissionedBy: 'Qutb-ud-din Aibak (completed by Iltutmish)',
    mainArchitect: null,
    tagline: 'Soaring five-storey red sandstone and marble minaret in Mehrauli.',
    image: '/images/qutub-minar.jpg',
    supportingImage: '/images/red-fort.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '12th–14th Century (1193–1220)',
      architecturalStyle: 'Indo-Islamic Architecture',
      dimension: '72.5 m',
      recognition: 'UNESCO World Heritage Site',
    },
    locationInfo: {
      address: 'Seth Sarai, Mehrauli, New Delhi, Delhi',
      coordinates: '28.5245° N, 77.1855° E',
      heritageZone: 'Qutub Archaeological Complex',
    },
    overview:
      'The Qutub Minar is a magnificent tower built in red sandstone and marble. It stands as a symbol of the Delhi Sultanate and showcases exquisite Indo-Islamic architecture.',
    history:
      'Construction began around 1193–1199 under Qutb-ud-din Aibak and was completed in 1220 by his successor Iltutmish. Later rulers including Firoz Shah Tughlaq restored the upper storeys with white marble in the 14th century after lightning damage.',
    architecture:
      'Tapering from a 14.3-metre base to 2.75 metres at the summit, the five-storey minaret features alternating angular and rounded flutes, projecting stalactite muqarnas balconies, and bands of intricate Kufic calligraphy carved directly into sandstone.',
    culturalSignificance:
      'Surrounded by the Quwwat-ul-Islam Mosque, the 4th-century rust-resistant Iron Pillar, and Alai Darwaza, the Qutub Complex marks a pivotal chapter in North Indian medieval history and urban heritage.',
    audioSummary:
      'Rising 72.5 metres above Mehrauli in New Delhi, Qutub Minar is the tallest brick minaret in the world. Begun in the late twelfth century and completed in 1220, its fluted red sandstone storeys and carved balconies showcase early Indo-Islamic craftsmanship.',
    timeline: [
      {
        year: '1193',
        title: 'Construction Begins',
        description: 'Foundation laid by Qutb-ud-din Aibak at the Qutub Complex.',
      },
      {
        year: '1220',
        title: 'Completed',
        description: 'Successor Iltutmish adds three upper sandstone storeys.',
      },
      {
        year: '14th C.',
        title: 'Renovations',
        description: 'Firoz Shah Tughlaq repairs and adds marble upper tiers.',
      },
    ],
    sources: [
      {
        title: 'Qutb Minar and its Monuments, Delhi',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/233/',
        note: 'Primary heritage classification and architectural overview.',
      },
      {
        title: 'Delhi Circle Monument Inventory',
        publisher: 'Archaeological Survey of India',
        url: 'https://asi.nic.in/',
        note: 'Structural measurements and restoration chronology.',
      },
    ],
  },
  {
    id: 'hampi',
    name: 'Hampi',
    alternateNames: ['Group of Monuments at Hampi', 'Vijayanagara'],
    city: 'Hampi',
    state: 'Karnataka',
    country: 'India',
    regionLabel: 'South India',
    latitude: 15.335,
    longitude: 76.46,
    commissionedBy: 'Vijayanagara Rulers (notably Krishnadevaraya)',
    mainArchitect: null,
    tagline: 'Carved granite Stone Chariot and temples of the Vijayanagara Empire.',
    image: '/images/hampi-ruins.jpg',
    supportingImage: '/images/khajuraho-temple.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '14th–16th Century',
      architecturalStyle: 'Vijayanagara Dravidian',
      dimension: '4,187 ha',
      recognition: 'UNESCO World Heritage Site',
    },
    locationInfo: {
      address: 'Vittala Temple Complex, Hampi, Vijayanagara District, Karnataka',
      coordinates: '15.3350° N, 76.4600° E',
      heritageZone: 'Hampi Sacred & Royal Enclosures',
    },
    overview:
      'Set amidst surreal boulder-strewn hills along the Tungabhadra River, Hampi preserves the capital of the prosperous Vijayanagara Empire, celebrated for its Dravidian temples, monolithic sculptures, and iconic Stone Chariot.',
    history:
      'Flourishing between the 14th and 16th centuries under Sangama and Tuluva rulers—most notably Krishnadevaraya—Hampi grew into one of the largest and wealthiest cities of medieval Asia before its decline in 1565.',
    architecture:
      'Vijayanagara builders masterfully carved local granite into grand gopurams, colonnaded bazaars, musical pillars inside the Vittala Temple, stepped pushkarani water tanks, and the Indo-Islamic-influenced Lotus Mahal.',
    culturalSignificance:
      'Hampi’s living Virupaksha Temple and vast archaeological landscape reflect centuries of religious continuity, South Indian classical music traditions, and urban engineering.',
    audioSummary:
      'Hampi in Karnataka preserves the splendid 14th-century capital of the Vijayanagara Empire. Famous for the Vittala Temple Stone Chariot, musical granite pillars, and boulder landscapes, Hampi is one of South India’s most evocative UNESCO World Heritage Sites.',
    timeline: [
      {
        year: '1336',
        title: 'Empire Founded',
        description: 'Harihara I and Bukka Raya I establish Vijayanagara.',
      },
      {
        year: '1509',
        title: 'Golden Era',
        description: 'Krishnadevaraya expands Vittala Temple and royal complexes.',
      },
      {
        year: '1986',
        title: 'UNESCO Site',
        description: 'Group of Monuments at Hampi inscribed for global heritage.',
      },
    ],
    sources: [
      {
        title: 'Group of Monuments at Hampi',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/241/',
        note: 'Boundary description and architectural documentation.',
      },
      {
        title: 'Hampi Archaeological Museum Records',
        publisher: 'Archaeological Survey of India',
        url: 'https://asi.nic.in/',
        note: 'Epigraphic inscriptions and site conservation notes.',
      },
    ],
  },
  {
    id: 'mysore-palace',
    name: 'Mysore Palace',
    alternateNames: ['Amba Vilas Palace'],
    city: 'Mysuru',
    state: 'Karnataka',
    country: 'India',
    regionLabel: 'South India',
    latitude: 12.3052,
    longitude: 76.6552,
    commissionedBy: 'Maharaja Krishnaraja Wadiyar IV & Maharani Kempananjammanni',
    mainArchitect: 'Henry Irwin',
    tagline: 'Royal Indo-Saracenic residence of the historic Wadiyar dynasty.',
    image: '/images/mysore-palace.jpg',
    supportingImage: '/images/hawa-mahal.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: 'Early 20th Century (1897–1912)',
      architecturalStyle: 'Indo-Saracenic Revival',
      dimension: '72 Acres',
      recognition: 'Protected State Heritage Monument',
    },
    locationInfo: {
      address: 'Sayyaji Rao Road, Agrahara, Chamrajpura, Mysuru, Karnataka',
      coordinates: '12.3052° N, 76.6552° E',
      heritageZone: 'Mysuru Royal Palace Precinct',
    },
    overview:
      'Mysore Palace, officially known as Amba Vilas Palace, is a breathtaking royal residence in the heart of Mysuru. Renowned for its Indo-Saracenic grandeur, ornate durbar halls, and evening illuminations, it remains one of India’s most visited landmarks.',
    history:
      'After fire damaged the earlier wooden palace in 1897, Maharani Kempananjammanni Vanivilasa Sannidhana and Maharaja Krishnaraja Wadiyar IV commissioned British architect Henry Irwin to rebuild it between 1897 and 1912.',
    architecture:
      'The three-storey granite palace blends Hindu, Mughal, Rajput, and Gothic motifs—crowned by deep pink marble domes, stained-glass Belgian ceilings, carved rosewood doors, and sweeping ceremonial courtyards.',
    culturalSignificance:
      'Each autumn, Mysore Palace forms the luminous centerpiece of the historic Mysuru Dasara festival, preserving centuries of royal patronage of classical arts, music, and craft.',
    audioSummary:
      'Completed in 1912 in Mysuru, Karnataka, Mysore Palace is a jewel of Indo-Saracenic architecture. Commissioned by the Wadiyar dynasty, its pink marble domes, stained-glass halls, and grand Dasara celebrations embody South India’s royal heritage.',
    timeline: [
      {
        year: '1897',
        title: 'Rebuilding Begins',
        description: 'Commissioned following fire at the earlier wooden palace.',
      },
      {
        year: '1912',
        title: 'Palace Completed',
        description: 'Henry Irwin completes the current granite and marble structure.',
      },
      {
        year: '1940s',
        title: 'Durbar Extensions',
        description: 'Public wings and ceremonial halls expanded.',
      },
    ],
    sources: [
      {
        title: 'Mysore Palace Heritage Archive',
        publisher: 'Mysore Palace Board, Government of Karnataka',
        url: 'https://mysorepalace.karnataka.gov.in/',
        note: 'Official palace history and architectural features.',
      },
    ],
  },
  {
    id: 'red-fort',
    name: 'Red Fort',
    alternateNames: ['Lal Qila'],
    city: 'New Delhi',
    state: 'Delhi',
    country: 'India',
    regionLabel: 'North India',
    latitude: 28.6562,
    longitude: 77.241,
    commissionedBy: 'Mughal Emperor Shah Jahan',
    mainArchitect: 'Ustad Ahmad Lahori',
    tagline: 'Monumental 17th-century red sandstone citadel of Shahjahanabad.',
    image: '/images/red-fort.jpg',
    supportingImage: '/images/taj-mahal-hero.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '17th Century (1639–1648)',
      architecturalStyle: 'Mughal Imperial Citadel',
      dimension: '2.4 km Perimeter',
      recognition: 'UNESCO World Heritage Site',
    },
    locationInfo: {
      address: 'Netaji Subhash Marg, Lal Qila, Chandni Chowk, New Delhi, Delhi',
      coordinates: '28.6562° N, 77.2410° E',
      heritageZone: 'Historic Walled City of Shahjahanabad',
    },
    overview:
      'Known locally as Lal Qila, the Red Fort was constructed as the imperial palace fortress of Shahjahanabad—the seventh historic city of Delhi—and served as the political center of the Mughal Empire for nearly two centuries.',
    history:
      'Commissioned in 1639 by Emperor Shah Jahan when he shifted the Mughal capital from Agra to Delhi, the fort was designed by Ustad Ahmad Lahori and inaugurated in 1648 through the imposing Lahori Gate.',
    architecture:
      'Enclosed by massive red sandstone ramparts up to 33 metres high, the complex houses white marble pavilions including the Diwan-i-Aam, Diwan-i-Khas, Rang Mahal, and Moti Masjid connected by the flowing Nahr-i-Bihisht water channel.',
    culturalSignificance:
      'Inscribed by UNESCO in 2007, the Red Fort holds profound national significance as the historic venue where India’s Prime Minister raises the national flag each Independence Day.',
    audioSummary:
      'Built between 1639 and 1648 by Emperor Shah Jahan, the Red Fort in Delhi is a monumental red sandstone citadel. Its Lahori Gate, marble audience halls, and riverfront pavilions symbolize both Mughal craftsmanship and India’s modern independence.',
    timeline: [
      {
        year: '1639',
        title: 'Foundation Laid',
        description: 'Shah Jahan orders construction of the imperial Shahjahanabad citadel.',
      },
      {
        year: '1648',
        title: 'Citadel Inaugurated',
        description: 'Imperial court moves into the completed palace complex.',
      },
      {
        year: '2007',
        title: 'UNESCO Inscription',
        description: 'Designated a UNESCO World Heritage Site for imperial Mughal design.',
      },
    ],
    sources: [
      {
        title: 'Red Fort Complex – World Heritage List',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/231/',
        note: 'Official World Heritage statement of universal value.',
      },
      {
        title: 'Red Fort Museum & Conservation',
        publisher: 'Archaeological Survey of India',
        url: 'https://asi.nic.in/',
        note: 'Architectural layout and pavilion records.',
      },
    ],
  },
  {
    id: 'konark-sun-temple',
    name: 'Konark Sun Temple',
    alternateNames: ['Surya Deula', 'Black Pagoda'],
    city: 'Konark',
    state: 'Odisha',
    country: 'India',
    regionLabel: 'East India',
    latitude: 19.8876,
    longitude: 86.0945,
    commissionedBy: 'King Narasimhadeva I (Eastern Ganga Dynasty)',
    mainArchitect: 'Bisu Maharana',
    tagline: 'Colossal 13th-century stone chariot temple dedicated to Surya.',
    image: '/images/khajuraho-temple.jpg',
    supportingImage: '/images/hampi-ruins.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '13th Century (c. 1250 CE)',
      architecturalStyle: 'Kalinga Architecture',
      dimension: '24 Stone Wheels',
      recognition: 'UNESCO World Heritage Site',
    },
    locationInfo: {
      address: 'Konark, Puri District, Odisha',
      coordinates: '19.8876° N, 86.0945° E',
      heritageZone: 'Golden Triangle Coastal Heritage Belt',
    },
    overview:
      'Positioned near the Bay of Bengal coast in Odisha, the Konark Sun Temple is conceived as a colossal stone chariot of the Sun God Surya, complete with twenty-four intricately carved sundial wheels and seven stone horses.',
    history:
      'Constructed around 1250 CE during the reign of King Narasimhadeva I of the Eastern Ganga dynasty, the temple served both as an astronomical marvel and a coastal landmark known to maritime traders as the Black Pagoda.',
    architecture:
      'Built in Kalinga architectural style from khondalite stone, every surface—from the stepped jagamohana roof to the chariot wheels—is adorned with reliefs depicting celestial musicians, flora, fauna, and daily life.',
    culturalSignificance:
      'Konark represents the zenith of Kalinga temple sculpture and astronomical precision, inspiring classical Odissi dance festivals and contemporary Indian architectural design.',
    audioSummary:
      'Built around 1250 CE on the coast of Odisha, the Konark Sun Temple is sculpted as a colossal stone chariot with twenty-four sundial wheels. Its Kalinga stonework stands among East India’s greatest artistic triumphs.',
    timeline: [
      {
        year: '1250',
        title: 'Temple Built',
        description: 'King Narasimhadeva I constructs the Surya chariot temple.',
      },
      {
        year: '1903',
        title: 'Preservation',
        description: 'Major structural stabilization carried out to protect the hall.',
      },
      {
        year: '1984',
        title: 'UNESCO Site',
        description: 'Inscribed as a UNESCO World Heritage monument.',
      },
    ],
    sources: [
      {
        title: 'Sun Temple, Konârak',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/246/',
        note: 'Official World Heritage listing and Kalinga heritage profile.',
      },
    ],
  },
  {
    id: 'hawa-mahal',
    name: 'Hawa Mahal',
    alternateNames: ['Palace of Winds', 'Palace of the Breeze'],
    city: 'Jaipur',
    state: 'Rajasthan',
    country: 'India',
    regionLabel: 'West India',
    latitude: 26.9239,
    longitude: 75.8267,
    commissionedBy: 'Maharaja Sawai Pratap Singh',
    mainArchitect: 'Lal Chand Ustad',
    tagline: 'Pink sandstone Palace of Winds with 953 sculpted jharokhas.',
    image: '/images/hawa-mahal.jpg',
    supportingImage: '/images/mysore-palace.jpg',
    confidence: null,
    verificationStatus: 'curated',
    quickFacts: {
      era: '18th Century (1799 CE)',
      architecturalStyle: 'Rajputana Architecture',
      dimension: '953 Windows',
      recognition: 'Jaipur UNESCO Walled City',
    },
    locationInfo: {
      address: 'Hawa Mahal Road, Badi Choupad, J.D.A. Market, Jaipur, Rajasthan',
      coordinates: '26.9239° N, 75.8267° E',
      heritageZone: 'Pink City Walled Precinct',
    },
    overview:
      'Rising five storeys above Jaipur’s historic Old City, Hawa Mahal is an iconic pink-and-red sandstone facade resembling the crown of Lord Krishna, engineered to channel cool breezes through hundreds of lattice windows.',
    history:
      'Built in 1799 by Maharaja Sawai Pratap Singh and designed by architect Lal Chand Ustad, the structure allowed royal women to observe street processions and city festivals while remaining unseen.',
    architecture:
      'Constructed without deep foundations using a curved pyramidal honeycomb structure, its 953 carved jharokhas employ the Venturi effect to naturally cool the interior chambers during Rajasthan’s arid summers.',
    culturalSignificance:
      'As the defining emblem of Jaipur’s Pink City, Hawa Mahal exemplifies Rajput passive-cooling architecture and urban integration.',
    audioSummary:
      'Built in 1799 in Jaipur, Rajasthan, Hawa Mahal—the Palace of Winds—features 953 delicately latticed sandstone windows designed to draw cooling breezes through five ornate storeys.',
    timeline: [
      {
        year: '1799',
        title: 'Completed',
        description: 'Maharaja Sawai Pratap Singh inaugurates Lal Chand Ustad’s design.',
      },
      {
        year: '2006',
        title: 'Restoration',
        description: 'Extensive sandstone facade and courtyard conservation work.',
      },
      {
        year: '2019',
        title: 'Pink City UNESCO',
        description: 'Included within the UNESCO-listed Jaipur Walled City.',
      },
    ],
    sources: [
      {
        title: 'Jaipur City, Rajasthan – World Heritage',
        publisher: 'UNESCO World Heritage Centre',
        url: 'https://whc.unesco.org/en/list/1605/',
        note: 'Urban heritage context of the Jaipur Walled City.',
      },
    ],
  },
];

export const FEATURED_HERITAGE = MONUMENTS[0];

export function getMonumentById(id: string): Monument | undefined {
  return MONUMENTS.find((item) => item.id === id);
}

export function findCuratedImageByName(name: string): string | null {
  const lower = name.toLowerCase();
  const match = MONUMENTS.find(
    (item) =>
      lower.includes(item.name.toLowerCase()) ||
      item.alternateNames.some((alt) => lower.includes(alt.toLowerCase()))
  );
  return match?.image ?? null;
}
