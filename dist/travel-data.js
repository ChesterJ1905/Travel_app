export const VIBES = [
  ["beach", "Beach & coast"],
  ["outdoors", "Nature & hiking"],
  ["food", "Food & drink"],
  ["culture", "Art & culture"],
  ["nightlife", "Nightlife"],
  ["relax", "Rest & relaxation"],
];

export const DESTINATIONS = [
  {
    id: "lisbon", name: "Lisbon", country: "Portugal", budget: 1000,
    tags: ["culture", "food", "beach", "nightlife"],
    description: "Ride the historic trams, share a table at a neighborhood restaurant, and take a day trip to the coast.",
  },
  {
    id: "banff", name: "Banff", country: "Canada", budget: 1500,
    tags: ["outdoors", "relax"],
    description: "Explore the Canadian Rockies, take in the turquoise lakes, and unwind in the town of Banff.",
  },
  {
    id: "tulum", name: "Tulum", country: "Mexico", budget: 1000,
    tags: ["beach", "relax", "culture"],
    description: "Spend a morning at the ruins, cool off in a cenote, and finish the day by the Caribbean.",
  },
  {
    id: "new-orleans", name: "New Orleans", country: "United States", budget: 600,
    tags: ["food", "culture", "nightlife"],
    description: "Explore the French Quarter, make time for live music, and plan your days around great meals.",
  },
];

const examplePreferences = [
  { budget: 1500, vibes: ["culture", "food"] },
  { budget: 1500, vibes: ["outdoors", "beach", "relax"] },
  { budget: 2200, vibes: ["food", "beach", "culture", "relax"] },
  { budget: 2200, vibes: ["culture", "food", "beach", "outdoors", "nightlife"] },
];

export const SAMPLE_TRAVELER_COUNT = 6;
export const SAMPLE_RESPONSE_COUNT = examplePreferences.length;

export function rankDestinations(isDemo, ownResponse) {
  const responses = isDemo ? [...examplePreferences] : [];
  if (ownResponse) responses.push(ownResponse);
  if (!responses.length) return [];
  const budget = Math.min(...responses.map((response) => response.budget));
  return DESTINATIONS.filter((destination) => destination.budget <= budget)
    .map((destination) => {
      const score = responses.reduce((total, response) =>
        total + response.vibes.filter((vibe) => destination.tags.includes(vibe)).length / response.vibes.length, 0);
      return { ...destination, match: Math.round(score * 100 / responses.length) };
    })
    .sort((first, second) => second.match - first.match);
}
