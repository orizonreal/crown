export const name = "Crown at Aquaview";
export const location = "Mahisbathan, off Sector V, Kolkata";
export const nav = {
  overview: "Overview",
  residences: "Residences",
  amenities: "Amenities",
  plans: "Floor Plans",
  gallery: "Gallery",
  location: "Location",
  contact: "Contact",
};
export const rera = "WBRERA/P/NOR/2025/002592";
export const registry =
  "https://rera.wb.gov.in/project_details.php?procode=16792000000025";
export const homes = [
  {
    tower: "T2",
    bhk: 3,
    baths: "2",
    area: "1,572–1,601",
    carpet: "981",
    balcony: "53",
    terrace: "50–60",
    parking: 1,
    price: "2.02",
    plan: 17,
  },
  {
    tower: "T2",
    bhk: 3,
    baths: "3",
    area: "1,815–1,843",
    carpet: "1,151",
    balcony: "53",
    terrace: "56",
    parking: 1,
    price: "2.35",
    plan: 18,
  },
  {
    tower: "T4",
    bhk: 4,
    baths: "3 or 4",
    area: "2,100–2,269",
    carpet: "1,325–1,411",
    balcony: "67–79",
    terrace: "50–65",
    parking: 2,
    price: "2.75",
    plan: 33,
  },
];
export const configNames = homes.map(
  (h) => h.tower + " · " + h.bhk + " BHK · " + h.baths + " toilets",
);
export const price = "₹" + homes[0].price + " Cr*";
export const intents = [
  "Enquire now",
  "Book a private site visit",
  "Request brochure",
  "Request price breakup",
  "Request floor plan",
] as const;
export type Intent = (typeof intents)[number];
export const tour = "https://crown.sugamhomes.com/vr_exterior/";
export const map =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3684.25437776092!2d88.4510268!3d22.569587400000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a02755d63f6c93b%3A0x24f5a4877ba20e5b!2sCrown%20at%20Aquaview!5e0!3m2!1sen!2sin!4v1746151991097!5m2!1sen!2sin";
export const directions =
  "https://www.google.com/maps/dir/?api=1&destination=Crown+at+Aquaview+Mahisbathan+Kolkata";
export const connections = {
  "Road & transport": {
    "College More": "2.5",
    "Chingrighata More": "6.4",
    "Biswa Bangla Sarani": "3.7",
    "Karunamoyee Metro": "5.0",
    "Central Park Metro": "5.1",
    "Sector V Metro, Salt Lake": "3.5",
    "Bidhannagar railway station": "8.7",
    "NSC Bose International Airport": "12.9",
  },
  "Schools & university": {
    "Salt Lake Shikha Niketan": "1.3",
    "Delhi Public School": "3.9",
    "New Town School": "4.0",
    "St. Xavier’s University": "6.7",
  },
  Healthcare: {
    "Manipal Hospital": "5.5",
    "Ohio Hospital": "3.6",
    "Tata Medical Centre": "4.0",
  },
  "Shopping & cinema": {
    "Axis Mall": "2.5",
    "City Centre 1": "6.2",
    "City Centre 2": "9.3",
    "Mani Square": "8.9",
    "RDB Cinemas": "3.0",
  },
};
export const specs = {
  "Structure & finishes":
    "RCC frame or formwork construction on pile foundations. Interior walls with POP, putty or gypsum plaster. Vitrified floors in bedrooms and living and dining areas.",
  "Kitchen & bathrooms":
    "Granite counter, stainless steel sink, ceramic backsplash and an exhaust point. Anti-skid ceramic or vitrified flooring and provision for hot and cold water in bathrooms.",
  "Doors, windows & utilities":
    "Polished flush entrance door, flush internal doors and aluminium or uPVC windows. Concealed copper wiring, modular switches and AC points in the bedrooms and living and dining areas.",
  "Common areas & services":
    "Lifts, illuminated paths and lobbies, intercom connections and surveillance infrastructure. Backup for selected common facilities, with in-home standby power at additional cost.",
  "Environmental features":
    "Solar panels, EV charging points, sewage treatment and an organic waste converter are included in the project specification.",
};
export const amenities = [
  {
    title: "Sky Club",
    photo: "pool",
    line: "Swim above the city, then follow the Sky Promenade along the roof. The skywalk connects four of Crown’s towers.",
    items: [
      "Infinity swimming pool",
      "Baby pool",
      "Pool deck",
      "Terrace garden",
      "Sky Promenade",
      "Viewing deck",
      "Skywalk",
      "Café with a view",
      "Lounge",
      "Guest room",
    ],
  },
  {
    title: "Wellness",
    photo: "yoga",
    line: "Start in the gym or yoga room. Outdoors, the garden paths lead to a water garden and spaces for exercise.",
    items: [
      "Gym",
      "Yoga room",
      "Salon & spa",
      "Meditation court with water garden",
      "Outdoor gym",
      "Senior fitness court",
      "Exercise plaza",
      "Cardio fitness court",
      "Strength fitness court",
    ],
  },
  {
    title: "Play & sport",
    photo: "pickleball",
    line: "A game of pickleball, a half-court practice or an afternoon at the play area. Younger children have a space of their own.",
    items: [
      "Pickleball court",
      "Half basketball court",
      "Volleyball court",
      "Games room",
      "Crèche & children’s play area",
      "Adventure play area (6–12 years)",
      "Small children’s play area (1–6 years)",
    ],
  },
  {
    title: "Gardens",
    photo: "walk",
    line: "The treetop walk takes you above the paths and planting, with quiet places to stop along the way.",
    items: [
      "Garden trail",
      "Sensory garden",
      "Senior citizens’ garden",
      "Treetop walk",
      "Central lawn",
      "Social lawn",
      "Viewing & resting pavilion",
      "Terraced seating",
      "Seating area",
    ],
  },
  {
    title: "Gatherings",
    photo: "banquet",
    line: "Read in the library, meet in the business centre or bring friends together for an evening outdoors.",
    items: [
      "Banquet hall",
      "Business centre",
      "Library",
      "Barbecue pavilion",
      "Family pavilion",
      "Social pocket & seating corner",
    ],
  },
  {
    title: "Arrival",
    photo: "arrival",
    line: "From the entrance court, the driveway leads to the drop-off area and the pedestrian routes through the grounds.",
    items: [
      "Arrival court",
      "Feature driveway",
      "Feature roundabout",
      "Drop-off plaza",
      "Pedestrian crossing",
      "Transit plaza",
      "EV charging points",
    ],
  },
];
export const gallery = {
  Architecture: {
    hero: "Twilight elevation",
    arrival: "Entrance court",
    dawn: "Crown across the water at dawn",
    elevation: "The connecting roofline",
    banner: "Towers at dusk",
  },
  Interiors: {
    living: "Living and dining room",
    kitchen: "Kitchen",
    lounge: "Business centre · lounge",
    cafe: "Café",
    banquet: "Banquet hall",
  },
  Rooftop: {
    pool: "Infinity pool",
    skywalk: "Rooftop pathway",
    terrace: "Terrace garden",
  },
  Amenities: {
    gym: "Gym",
    library: "Library and children’s play area",
    games: "Games room",
    yoga: "Yoga room",
    pickleball: "Pickleball court",
    volleyball: "Volleyball court",
    basketball: "Half basketball court",
    fitness: "Outdoor gym",
    exercise: "Exercise plaza",
    play: "Adventure play area",
    bbq: "Barbecue pavilion",
  },
  Landscape: {
    treetop: "Treetop walk from above",
    walk: "Elevated walkway",
    lawn: "Social lawn",
    seniors: "Senior citizens’ garden",
    kids: "Walkway beside the play area",
    garden: "Experience centre grounds",
  },
  Views: {
    wetlands: "East Kolkata Wetlands",
    panorama: "Crown and the Kolkata skyline",
  },
};
export const films = [
  ["Full project walkthrough", "yyZe_G0SMJY", "panorama"],
  ["Sky Club lifestyle", "SFItXwvpmkg", "pool"],
  ["Where wetlands meet work", "5js-bTrNZDk", "arrival"],
  ["Project teaser", "VtPhuH4cZbU", "banner"],
  ["Why this home felt right", "vwIefPNXdzk", "living"],
  ["A horizon of possibilities", "rlrXq6M9eEs", "elevation"],
  ["The location that sealed the deal", "9XabiRSvRr0", "cafe"],
];
export const updates = {
  "November 2026": ["Nov", 8],
  "August 2026": ["Aug", 2],
  "January 2026": ["Jan", 8],
  "December 2025": ["Dec", 8],
} as const;
export const faq = {
  "Who is developing Crown at Aquaview?":
    "Crown at Aquaview is developed by Sugam Homes, Diamond Group and Purti Homes. The registered promoter is Aarika Construction LLP.",
  "Where is Crown at Aquaview?":
    "Crown is in " +
    location +
    ", beside the East Kolkata Wetlands. The project lists Salt Lake Sector V Metro station at 3.5 km.",
  "Which towers and home sizes are on offer?":
    "The current offer covers T2 with three bedrooms and two or three toilets, and T4 with four bedrooms and three or four toilets. The development has five towers and 528 residences.",
  "What is the starting price?":
    "T2 starts at " +
    price +
    " for a 3 BHK with two toilets and ₹2.35 Cr* for a 3 BHK with three toilets. T4 starts at ₹2.75 Cr* for a 4 BHK. Prices and availability are subject to confirmation.",
  "What is the carpet area of the 3 BHK and 4 BHK homes?":
    "The T2 3 BHK with two toilets has a carpet area of about 981 sq. ft. (1,572–1,601 sq. ft. super built-up), and the T2 3 BHK with three toilets about 1,151 sq. ft. (1,815–1,843 sq. ft. super built-up). The T4 4 BHK has a carpet area of about 1,325–1,411 sq. ft. (2,100–2,269 sq. ft. super built-up). Final areas depend on the unit.",
  "How far is Crown at Aquaview from Sector V, New Town and the airport?":
    "Salt Lake Sector V Metro is about 3.5 km away, Axis Mall about 2.5 km, Central Park Metro about 5.1 km, Tata Medical Centre about 4 km and NSC Bose International Airport about 12.9 km.",
  "Are parking and taxes included?":
    "The quoted starting prices include GST, EDC and one parking space for T2 or two for T4. Ask for a unit-specific breakdown before booking.",
  "Is the terrace included in the carpet area?":
    "No. Balcony, terrace, carpet and super built-up areas are shown separately. Only select T2 residences have a terrace.",
  "What amenities are planned?":
    "The Sky Club includes an infinity pool, lounge and terrace garden. The grounds include play areas, a sensory garden and a treetop walk. Some amenities are shared with Ideal Aquaview.",
  "Where can I find floor plans?":
    "Choose Floor Plans, select a tower and open a unit or floor drawing. You can zoom, save the sheet or request help choosing a layout.",
  "Will every apartment overlook the wetlands?":
    "Views vary by tower, floor and orientation. Ask the partner to confirm the outlook for the specific residence you are considering.",
  "What is the RERA registration number?":
    "The project is registered as Crown under " +
    rera +
    ". The registered promoter is Aarika Construction LLP.",
  "How can I arrange a site visit?":
    "Use the private visit form to send your preferred configuration and mobile number to the authorised channel partner. The appointment is confirmed separately.",
};
