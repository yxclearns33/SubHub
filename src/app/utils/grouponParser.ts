export interface ParsedDeal {
  title: string;
  description: string;
  whatYouGet: string;
  category: string;
  originalPrice: number | null;
  grouponPrice: number | null;
  suggestedMonthlyPrice: number | null;
  suggestedCap: number;
  estimatedCostPerVisit: number | null;
}

const CATEGORY_RULES: { keywords: string[]; category: string }[] = [
  { keywords: ["hair", "cut", "blowdry", "blow dry", "colour", "color", "highlights", "salon", "barber", "trim", "style", "nail", "manicure", "pedicure", "lash", "brow", "wax", "facial", "massage", "spa", "treatment", "beauty", "skin"], category: "Beauty" },
  { keywords: ["gym", "fitness", "yoga", "pilates", "boxing", "kickboxing", "crossfit", "hiit", "class", "classes", "personal training", "pt session", "bootcamp", "spin", "cycling", "zumba", "dance", "swimming", "martial arts"], category: "Fitness" },
  { keywords: ["restaurant", "dining", "dinner", "lunch", "brunch", "breakfast", "food", "meal", "wings", "pizza", "burger", "sushi", "curry", "steak", "afternoon tea", "cafe", "coffee", "cocktail", "bar", "pub"], category: "Food & Drink" },
  { keywords: ["car", "valet", "mot", "tyre", "tire", "garage", "vehicle", "detailing", "mechanic"], category: "Automotive" },
  { keywords: ["escape", "bowling", "golf", "paintball", "laser", "cinema", "show", "theatre", "comedy", "concert", "event", "experience", "activity", "adventure", "axe", "pottery", "cooking"], category: "Events" },
  { keywords: ["luxury", "yacht", "hotel", "suite", "champagne", "vip", "private", "exclusive", "premium"], category: "Luxury" },
];

const CAP_KEYWORD_OVERRIDES: { keywords: string[]; cap: number }[] = [
  { keywords: ["coffee", "espresso", "flat white", "latte"], cap: 10 },
  { keywords: ["personal training", "pt session"], cap: 4 },
  { keywords: ["massage"], cap: 1 },
  { keywords: ["haircut", "cut", "trim", "barber"], cap: 1 },
  { keywords: ["yoga", "pilates", "spin"], cap: 8 },
  { keywords: ["boxing", "kickboxing", "martial arts"], cap: 6 },
  { keywords: ["afternoon tea", "brunch"], cap: 2 },
  { keywords: ["dinner", "restaurant", "dining"], cap: 2 },
];

const CAP_BY_CATEGORY: Record<string, number> = {
  "Beauty": 1, "Fitness": 4, "Food & Drink": 3,
  "Automotive": 1, "Events": 2, "Luxury": 1,
};

const COST_PCT: Record<string, number> = {
  "Beauty": 0.35, "Fitness": 0.25, "Food & Drink": 0.40,
  "Automotive": 0.45, "Events": 0.30, "Luxury": 0.40,
};

function extractPrices(text: string): { original: number | null; groupon: number | null } {
  const matches = [...text.matchAll(/£\s*(\d+(?:\.\d{1,2})?)/g)];
  const prices = matches.map(m => parseFloat(m[1])).filter(p => p > 0);
  if (prices.length === 0) return { original: null, groupon: null };
  if (prices.length === 1) return { original: null, groupon: prices[0] };
  const sorted = [...prices].sort((a, b) => a - b);
  return { original: sorted[sorted.length - 1], groupon: sorted[0] };
}

function detectCategory(text: string): string {
  const lower = text.toLowerCase();
  let best = { category: "Events", score: 0 };
  for (const rule of CATEGORY_RULES) {
    const score = rule.keywords.filter(kw => lower.includes(kw)).length;
    if (score > best.score) best = { category: rule.category, score };
  }
  return best.category;
}

function detectCap(text: string, category: string): number {
  const lower = text.toLowerCase();
  for (const o of CAP_KEYWORD_OVERRIDES) {
    if (o.keywords.some(kw => lower.includes(kw))) return o.cap;
  }
  const m = text.match(/(\d+)\s*(?:session|class|visit|treatment|lesson)s?/i);
  if (m) {
    const n = parseInt(m[1]);
    if (n >= 1 && n <= 20) return n;
  }
  return CAP_BY_CATEGORY[category] ?? 2;
}

function extractTitle(text: string): string {
  const lines = text.split("\n").map(l => l.trim()).filter(Boolean);
  for (const line of lines) {
    if (line.length > 5 && line.length < 100 && !line.match(/^£/) && !line.match(/^\d+%/)) {
      return line.replace(/^(deal:|offer:|featured:|popular gift:?)/i, "").trim();
    }
  }
  return lines[0] ?? "";
}

function extractWhatYouGet(text: string): string {
  const m = text.match(/(?:includes?|you(?:'ll)? (?:get|receive)|what you get)[:\s]+([^\n]+(?:\n[^\n]+){0,3})/i);
  if (m) return m[1].trim().slice(0, 200);
  const bullets = text.match(/(?:^|\n)\s*[•\-\*]\s*(.+)/gm);
  if (bullets?.length) return bullets.slice(0, 3).map(b => b.replace(/^\s*[•\-\*]\s*/, "").trim()).join(", ");
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 10 && !l.match(/^£/));
  return lines[1] ?? "";
}

function extractDescription(text: string, title: string): string {
  return text
    .replace(title, "")
    .replace(/£\s*\d+(?:\.\d{1,2})?/g, "")
    .replace(/\d+%\s*off/gi, "")
    .replace(/was:?/gi, "").replace(/now:?/gi, "").replace(/groupon/gi, "")
    .replace(/\n{3,}/g, "\n\n").trim().slice(0, 500);
}

export function parseGrouponText(rawText: string): ParsedDeal {
  const text = rawText.trim();
  const { original, groupon } = extractPrices(text);
  const category = detectCategory(text);
  const cap = detectCap(text, category);
  const title = extractTitle(text);
  const whatYouGet = extractWhatYouGet(text);
  const description = extractDescription(text, title);
  const raw = cap * (groupon ?? 0) * 0.75;
  const suggestedMonthlyPrice = groupon ? Math.max(9, Math.round(raw / 5) * 5) : null;
  const estimatedCostPerVisit = original ? Math.round(original * (COST_PCT[category] ?? 0.35) * 100) / 100 : null;

  return {
    title, description, whatYouGet, category,
    originalPrice: original, grouponPrice: groupon,
    suggestedMonthlyPrice, suggestedCap: cap, estimatedCostPerVisit,
  };
}
