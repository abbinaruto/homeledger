// HomeLedger demo data — the Rivera household, November 2026.
// A family of four (Maya & Daniel, kids Leo 9 and Sofia 6, dog Biscuit) in
// Austin, Texas. Take-home pay $6,400/month: Maya $3,900 (school nurse),
// Daniel $2,500 (part-time IT support + weekend shifts). All figures in USD.
// November is the month the site opens on; October is kept for comparison.

export const HOUSEHOLD = {
  name: "The Rivera household",
  members: "Maya & Daniel, Leo (9), Sofia (6), Biscuit the dog",
  city: "Austin, Texas",
  incomeMonthly: 6400,
  incomes: [
    { source: "Maya — school nurse, take-home", amount: 3900 },
    { source: "Daniel — IT support + weekend shifts", amount: 2500 },
  ],
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#1f5c46", budget: 1850 },
  { id: "groceries", label: "Groceries", color: "#e8a13a", budget: 720 },
  { id: "transport", label: "Transport", color: "#2f6f8f", budget: 410 },
  { id: "utilities", label: "Utilities", color: "#7a5ea3", budget: 260 },
  { id: "dining", label: "Dining out", color: "#b3402e", budget: 320 },
  { id: "fun", label: "Fun & outings", color: "#c97b4a", budget: 240 },
  { id: "health", label: "Health", color: "#4a9b7f", budget: 180 },
  { id: "kids", label: "Kids", color: "#d1609b", budget: 300 },
  { id: "subs", label: "Subscriptions", color: "#8a8f98", budget: 86 },
  { id: "other", label: "Everything else", color: "#a89f8d", budget: 150 },
];

export const MONTHS = [
  { id: "2026-10", label: "October 2026" },
  { id: "2026-11", label: "November 2026" },
];

// Every transaction of November 2026 so far (Nov 1–26) plus October's totals
// for the comparison chart. Amounts are what the household actually spent.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", merchant: "Rent — Maple Grove Apartments", category: "housing", amount: 1850, note: "Monthly rent, 2-bed" },
  { id: "t02", date: "2026-11-01", merchant: "HEB Grocery", category: "groceries", amount: 142.18, note: "Weekly shop" },
  { id: "t03", date: "2026-11-02", merchant: "Shell — gas", category: "transport", amount: 48.60, note: "Maya's car" },
  { id: "t04", date: "2026-11-03", merchant: "Austin Energy", category: "utilities", amount: 118.40, note: "Electricity, October usage" },
  { id: "t05", date: "2026-11-04", merchant: "Netflix", category: "subs", amount: 15.49, note: "" },
  { id: "t06", date: "2026-11-05", merchant: "Chick-fil-A", category: "dining", amount: 34.75, note: "Kids' dinner after practice" },
  { id: "t07", date: "2026-11-06", merchant: "HEB Grocery", category: "groceries", amount: 96.44, note: "Mid-week top-up" },
  { id: "t08", date: "2026-11-07", merchant: "AMC Theatres", category: "fun", amount: 52.00, note: "Family movie night" },
  { id: "t09", date: "2026-11-08", merchant: "CVS Pharmacy", category: "health", amount: 28.90, note: "Sofia's allergy meds" },
  { id: "t10", date: "2026-11-09", merchant: "Spotify", category: "subs", amount: 11.99, note: "" },
  { id: "t11", date: "2026-11-10", merchant: "HEB Grocery", category: "groceries", amount: 158.32, note: "Weekly shop + Thanksgiving prep" },
  { id: "t12", date: "2026-11-11", merchant: "Shell — gas", category: "transport", amount: 44.15, note: "Daniel's car" },
  { id: "t13", date: "2026-11-12", merchant: "Target", category: "kids", amount: 67.20, note: "Leo's soccer cleats" },
  { id: "t14", date: "2026-11-13", merchant: "Torchy's Tacos", category: "dining", amount: 41.60, note: "Friday tacos" },
  { id: "t15", date: "2026-11-14", merchant: "Petco", category: "other", amount: 38.45, note: "Biscuit's food + treats" },
  { id: "t16", date: "2026-11-15", merchant: "City of Austin Water", category: "utilities", amount: 64.30, note: "Water + trash" },
  { id: "t17", date: "2026-11-16", merchant: "HEB Grocery", category: "groceries", amount: 121.07, note: "Weekly shop" },
  { id: "t18", date: "2026-11-17", merchant: "Amazon", category: "kids", amount: 43.99, note: "Sofia's birthday gift" },
  { id: "t19", date: "2026-11-18", merchant: "Uber", category: "transport", amount: 22.40, note: "Airport run for Daniel's dad" },
  { id: "t20", date: "2026-11-19", merchant: "Planet Fitness", category: "health", amount: 25.00, note: "Monthly membership" },
  { id: "t21", date: "2026-11-20", merchant: "HEB Grocery", category: "groceries", amount: 133.86, note: "Thanksgiving week shop" },
  { id: "t22", date: "2026-11-21", merchant: "Alamo Drafthouse", category: "fun", amount: 46.50, note: "Date night" },
  { id: "t23", date: "2026-11-22", merchant: "Shell — gas", category: "transport", amount: 39.80, note: "Maya's car" },
  { id: "t24", date: "2026-11-23", merchant: "Whole Foods", category: "groceries", amount: 58.91, note: "Thanksgiving extras" },
  { id: "t25", date: "2026-11-24", merchant: "Disney+", category: "subs", amount: 13.99, note: "" },
  { id: "t26", date: "2026-11-25", merchant: "Kroger", category: "groceries", amount: 87.63, note: "Thanksgiving day supplies" },
  { id: "t27", date: "2026-11-26", merchant: "Chipotle", category: "dining", amount: 29.40, note: "Quick lunch" },
];

// October 2026, closed month, for the month-to-month comparison chart.
export const OCTOBER_TOTALS = {
  income: 6400,
  spent: 4812.55,
  byCategory: {
    housing: 1850, groceries: 694.20, transport: 388.10, utilities: 242.75,
    dining: 296.40, fun: 212.00, health: 149.90, kids: 268.45, subs: 86.47, other: 624.28,
  },
};

export const BILLS = [
  { id: "b01", name: "Rent — Maple Grove Apartments", amount: 1850, due: "1st", autopay: true, paid: true },
  { id: "b02", name: "Austin Energy (electric)", amount: 118.40, due: "3rd", autopay: true, paid: true },
  { id: "b03", name: "City of Austin Water", amount: 64.30, due: "15th", autopay: false, paid: true },
  { id: "b04", name: "Internet — Spectrum 500 Mbps", amount: 79.99, due: "18th", autopay: true, paid: false },
  { id: "b05", name: "Car insurance — Geico", amount: 132.00, due: "21st", autopay: true, paid: false },
  { id: "b06", name: "Phone — T-Mobile (2 lines)", amount: 110.00, due: "24th", autopay: true, paid: false },
  { id: "b07", name: "Planet Fitness", amount: 25.00, due: "19th", autopay: true, paid: true },
  { id: "b08", name: "Netflix + Spotify + Disney+", amount: 41.47, due: "4th–25th", autopay: true, paid: false },
];

export const GOALS = [
  { id: "g01", emoji: "🛟", name: "Emergency fund", target: 10000, saved: 6350, note: "$250 a month until it hits $10,000 — covers about 2 months of spending." },
  { id: "g02", emoji: "🏖️", name: "Summer road trip", target: 2400, saved: 980, note: "Gulf Coast in June: gas, a cabin for 4 nights, food." },
  { id: "g03", emoji: "🚗", name: "Next car down payment", target: 5000, saved: 1420, note: "Daniel's 2012 Civic is on its last legs." },
  { id: "g04", emoji: "🎓", name: "Kids' college jar", target: 3000, saved: 640, note: "$75 a month, split Leo / Sofia." },
];

// The 50/30/20 rule, explained in the household's own words, with the
// classic reference figures the planner starts from.
export const PLAN_RULE = {
  needs: 50, wants: 30, savings: 20,
  blurb: "The 50/30/20 rule: about half of take-home pay for needs, about 30% for wants, about 20% for savings and extra debt payments. The Riveras run a little leaner on wants so the emergency fund finishes sooner.",
};

export const fmt = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmt0 = (n) => "$" + Math.round(n).toLocaleString("en-US");
