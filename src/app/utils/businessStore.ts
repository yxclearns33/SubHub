export interface BusinessProfile {
  id: string;
  name: string;
  address: string;
  phone: string;
  photoUrl: string;
  lat: number | null;
  lng: number | null;
  googleRating: number | null;
  googleTotalRatings: number | null;
  type: string;
  subType: "usage" | "product";
  spend: number;
  costPerVisit: number;
  freq: number;
  expectedUsageRate: number;
  noShowRate: number;
  openDays: string[];
  openFrom: number;
  openTo: number;
  peakSlots: string[];
  daysOff: number;
  platformFee: number;
  createdAt: string;
}

export interface SubDeal {
  id: string;
  businessId: string;
  title: string;
  description: string;
  category: string;
  whatYouGet: string;
  price: number;
  cap: number;
  costPerVisit: number;
  expectedUsageRate: number;
  noShowRate: number;
  platformFee: number;
  maxSubscribers: number;
  currentSubscribers: number;
  status: "active" | "paused" | "draft";
  createdAt: string;
  profitPerUser: number;
  marginPct: number;
  risk: "low" | "medium" | "high";
}

export function saveBusinessProfile(profile: Omit<BusinessProfile, "id" | "createdAt">): BusinessProfile {
  const full: BusinessProfile = {
    ...profile,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem("subhub_business_profile", JSON.stringify(full));
  return full;
}

export function getBusinessProfile(): BusinessProfile | null {
  const raw = localStorage.getItem("subhub_business_profile");
  return raw ? JSON.parse(raw) : null;
}

export function clearBusinessProfile() {
  localStorage.removeItem("subhub_business_profile");
}

export function getDeals(): SubDeal[] {
  const raw = localStorage.getItem("subhub_deals");
  return raw ? JSON.parse(raw) : [];
}

export function saveDeal(deal: Omit<SubDeal, "id" | "createdAt" | "currentSubscribers">): SubDeal {
  const deals = getDeals();
  const full: SubDeal = {
    ...deal,
    id: crypto.randomUUID(),
    currentSubscribers: 0,
    createdAt: new Date().toISOString(),
  };
  deals.push(full);
  localStorage.setItem("subhub_deals", JSON.stringify(deals));
  return full;
}

export function updateDeal(id: string, updates: Partial<SubDeal>) {
  const deals = getDeals();
  const idx = deals.findIndex(d => d.id === id);
  if (idx !== -1) {
    deals[idx] = { ...deals[idx], ...updates };
    localStorage.setItem("subhub_deals", JSON.stringify(deals));
  }
}

export function deleteDeal(id: string) {
  const deals = getDeals().filter(d => d.id !== id);
  localStorage.setItem("subhub_deals", JSON.stringify(deals));
}

export function calcDealEconomics(deal: {
  price: number;
  cap: number;
  costPerVisit: number;
  expectedUsageRate: number;
  noShowRate: number;
  platformFee: number;
  maxSubscribers?: number;
}) {
  const expectedVisitsPerUser = deal.cap * deal.expectedUsageRate * (1 - deal.noShowRate);
  const grossRevenuePerUser = deal.price;
  const platformFeePerUser = grossRevenuePerUser * (deal.platformFee / 100);
  const netRevenuePerUser = grossRevenuePerUser - platformFeePerUser;
  const costPerUser = expectedVisitsPerUser * deal.costPerVisit;
  const profitPerUser = netRevenuePerUser - costPerUser;
  const marginPct = netRevenuePerUser > 0 ? (profitPerUser / netRevenuePerUser) * 100 : 0;

  const subs = deal.maxSubscribers ?? 50;
  const totalGrossRevenue = grossRevenuePerUser * subs;
  const totalPlatformFee = platformFeePerUser * subs;
  const totalNetRevenue = netRevenuePerUser * subs;
  const totalCost = costPerUser * subs;
  const totalProfit = profitPerUser * subs;

  let risk: "low" | "medium" | "high";
  if (profitPerUser < 0) risk = "high";
  else if (marginPct < 20) risk = "medium";
  else risk = "low";

  return {
    expectedVisitsPerUser,
    grossRevenuePerUser,
    platformFeePerUser,
    netRevenuePerUser,
    costPerUser,
    profitPerUser,
    marginPct,
    totalGrossRevenue,
    totalPlatformFee,
    totalNetRevenue,
    totalCost,
    totalProfit,
    risk,
  };
}