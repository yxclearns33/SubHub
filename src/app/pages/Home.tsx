import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, MapPin, ChevronRight, Gift, ArrowUpRight } from "lucide-react";
import { DealCard } from "../components/DealCard";
import { LiquidHero } from "../components/LiquidHero";
import { useAuth } from "../utils/AuthContext";

const DEALS = [
  { id: "1", title: "5 chicken wing portions per month", business: "Wing House", location: "Shoreditch", category: "Food & Drink", price: 29, originalPrice: 48, rating: 4.8, reviews: 142, distance: "0.8mi", image: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=400&q=80", badge: "Save 40%", badgeColor: "hot" },
  { id: "2", title: "8 fitness classes per month", business: "FitLife Studio", location: "Camden", category: "Fitness", price: 45, originalPrice: 69, rating: 4.7, reviews: 89, distance: "1.2mi", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&q=80", badge: "New", badgeColor: "new" },
  { id: "3", title: "Monthly wash, cut & blowdry", business: "Glow Studio", location: "Brixton", category: "Beauty", price: 35, originalPrice: 57, rating: 5.0, reviews: 203, distance: "0.5mi", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&q=80", badge: "Best rated", badgeColor: "beauty" },
  { id: "4", title: "Daily coffee all month long", business: "Brew Lab", location: "Soho", category: "Food & Drink", price: 19, originalPrice: 31, rating: 4.5, reviews: 67, distance: "1.5mi", image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&q=80", badge: "Hot deal", badgeColor: "hot" },
  { id: "5", title: "Unlimited yoga sessions", business: "Zen Space", location: "Greenwich", category: "Fitness", price: 39, originalPrice: 56, rating: 4.6, reviews: 54, distance: "2.1mi", image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80", badge: "Save 30%", badgeColor: "default" },
  { id: "6", title: "6 boxing sessions per month", business: "BoxFit", location: "Hackney", category: "Fitness", price: 55, originalPrice: 100, rating: 4.9, reviews: 118, distance: "0.9mi", image: "https://images.unsplash.com/photo-1590487988256-9ed24133863e?w=400&q=80", badge: "Save 45%", badgeColor: "hot" },
  { id: "7", title: "2 luxury massages per month", business: "Luxe Spa", location: "Kensington", category: "Beauty", price: 79, originalPrice: 130, rating: 5.0, reviews: 91, distance: "1.8mi", image: "https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=400&q=80", badge: "Luxury", badgeColor: "luxury" },
  { id: "8", title: "Monthly haircut & style pass", business: "Trim & Style", location: "Islington", category: "Beauty", price: 30, originalPrice: 45, rating: 4.4, reviews: 76, distance: "1.1mi", image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&q=80", badge: "Save 33%", badgeColor: "default" },
  { id: "9", title: "Weekly pizza night for two", business: "Slice Society", location: "Soho", category: "Food & Drink", price: 35, originalPrice: 60, rating: 4.9, reviews: 211, distance: "0.4mi", image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&q=80", badge: "Hot", badgeColor: "hot" },
  { id: "10", title: "Personal training x4 per month", business: "Peak Performance", location: "Chelsea", category: "Fitness", price: 99, originalPrice: 160, rating: 4.8, reviews: 44, distance: "2.5mi", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&q=80", badge: "Save 38%", badgeColor: "default" },
];

const CATEGORIES = [
  { label: "All deals", emoji: "" },
  { label: "Food", emoji: "🍽️" },
  { label: "Fitness", emoji: "💪" },
  { label: "Beauty", emoji: "💅" },
  { label: "Events", emoji: "🎭" },
  { label: "Auto", emoji: "🚗" },
  { label: "Luxury", emoji: "💎" },
];

const CATEGORY_MAP: Record<string, string> = {
  Food: "Food & Drink", Fitness: "Fitness", Beauty: "Beauty",
  Events: "Events", Auto: "Automotive", Luxury: "Luxury",
};

const px = 16; // page horizontal padding

function SectionHead({ title, sub, onSeeAll }: { title: string; sub?: string; onSeeAll?: () => void }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: `0 ${px}px`, marginBottom: 12 }}>
      <div>
        <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", letterSpacing: "-0.01em", margin: 0 }}>{title}</p>
        {sub && <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{sub}</p>}
      </div>
      {onSeeAll && (
        <button onClick={onSeeAll} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 12, color: "#6366F1", fontWeight: 500, background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}>
          See all <ChevronRight size={13} />
        </button>
      )}
    </div>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [activeCategory, setActiveCategory] = useState("All deals");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = activeCategory === "All deals"
    ? DEALS
    : DEALS.filter(d => d.category === CATEGORY_MAP[activeCategory]);

  const foodDeals = DEALS.filter(d => d.category === "Food & Drink");
  const fitnessDeals = DEALS.filter(d => d.category === "Fitness");
  const beautyDeals = DEALS.filter(d => d.category === "Beauty");
  const nearbyDeals = DEALS.slice(0, 3);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/explore");
    }
  };

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* ── Hero ── */}
      <div style={{ position: "relative", overflow: "hidden", height: 480 }}>
        <LiquidHero />
        <div style={{ position: "absolute", inset: 0, zIndex: 5, display: "flex", flexDirection: "column", justifyContent: "center", padding: `0 ${px}px` }}>
          <div style={{ maxWidth: 580 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 16, padding: "5px 14px", borderRadius: 99, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#818CF8", display: "inline-block" }} />
              <span style={{ fontSize: 12, color: "#A5B4FC" }}>500+ deals live across London</span>
            </div>
            <h1 style={{ fontSize: "clamp(30px, 6vw, 52px)", fontWeight: 500, color: "#fff", lineHeight: 1.08, letterSpacing: "-0.03em", marginBottom: 14 }}>
              Your lifestyle,<br />
              <span style={{ background: "linear-gradient(90deg,#818CF8,#C084FC,#F472B6,#818CF8)", backgroundSize: "200% auto", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
                on subscription.
              </span>
            </h1>
            <p style={{ fontSize: "clamp(13px, 2vw, 17px)", color: "rgba(255,255,255,0.55)", marginBottom: 28, lineHeight: 1.5 }}>
              From wings to yachts — one monthly fee unlocks unlimited access to the best local businesses.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button onClick={() => navigate("/explore")}
                style={{ padding: "11px 24px", borderRadius: 99, background: "#6366F1", color: "#fff", fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer", boxShadow: "0 0 28px rgba(99,102,241,0.4)" }}>
                Explore deals
              </button>
              <button onClick={() => navigate("/business/onboarding")}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "11px 20px", borderRadius: 99, background: "transparent", color: "rgba(255,255,255,0.7)", fontSize: 14, border: "1px solid rgba(255,255,255,0.15)", cursor: "pointer" }}>
                For businesses <ArrowUpRight size={13} />
              </button>
            </div>
            <div style={{ display: "flex", gap: "clamp(16px, 5vw, 32px)", marginTop: 32, paddingTop: 24, borderTop: "1px solid rgba(255,255,255,0.08)", flexWrap: "wrap" }}>
              {[["500+", "Active deals"], ["10K+", "Members"], ["£2M+", "Saved"], ["£5", "Per referral"]].map(([val, lbl]) => (
                <div key={lbl}>
                  <p style={{ fontSize: 20, fontWeight: 500, color: "#fff", margin: 0 }}>{val}</p>
                  <p style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 3 }}>{lbl}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 80, background: "linear-gradient(transparent, #F7F7F7)", zIndex: 6, pointerEvents: "none" }} />
      </div>

      {/* ── Promo bar ── */}
      <div style={{ background: "#1a1a2e", padding: "8px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <p style={{ fontSize: 12, color: "#A5B4FC", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          Save up to <span style={{ color: "#fff", fontWeight: 500 }}>50% every month</span>
        </p>
        <button onClick={() => navigate("/explore")}
          style={{ padding: "4px 14px", borderRadius: 99, background: "#6366F1", color: "#fff", fontSize: 11, fontWeight: 500, border: "none", cursor: "pointer", flexShrink: 0 }}>
          Browse
        </button>
      </div>

      {/* ── Search bar ── */}
      <div style={{ background: "#fff", padding: `10px ${px}px`, borderBottom: "1px solid #F0F0F0" }}>
        <form onSubmit={handleSearch}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F5F5F5", borderRadius: 24, padding: "9px 14px", border: "1.5px solid #6366F1" }}>
            <Search size={14} color="#9CA3AF" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search deals near you..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#09090B", minWidth: 0 }}
            />
            <button type="button" onClick={() => navigate("/explore")}
              style={{ display: "flex", alignItems: "center", gap: 4, paddingLeft: 10, borderLeft: "1px solid #E5E7EB", background: "none", border: "none", cursor: "pointer", flexShrink: 0 }}>
              <MapPin size={11} color="#6366F1" />
              <span style={{ fontSize: 11, color: "#6366F1", fontWeight: 500 }}>London</span>
            </button>
          </div>
        </form>
      </div>

      {/* ── Category pills ── */}
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0" }}>
        <div style={{ display: "flex", gap: 8, padding: `10px ${px}px`, overflowX: "auto", scrollbarWidth: "none" as any }}>
          {CATEGORIES.map(({ label, emoji }) => (
            <button key={label} onClick={() => setActiveCategory(label)}
              style={{
                display: "flex", alignItems: "center", gap: 5, padding: "6px 14px",
                borderRadius: 99, flexShrink: 0, cursor: "pointer",
                background: activeCategory === label ? "#EEF2FF" : "#fff",
                border: activeCategory === label ? "1px solid #C7D2FE" : "1px solid #E5E7EB",
                color: activeCategory === label ? "#4F46E5" : "#374151",
                fontSize: 12, fontWeight: activeCategory === label ? 500 : 400,
                transition: "all 0.15s", whiteSpace: "nowrap" as any,
              }}>
              {emoji && <span style={{ fontSize: 14 }}>{emoji}</span>}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ height: 12 }} />

      {/* ── Filtered view ── */}
      {activeCategory !== "All deals" && (
        <div style={{ paddingBottom: 16 }}>
          <SectionHead title={`${activeCategory} deals`} sub={`${filtered.length} subscriptions near you`} onSeeAll={() => navigate("/explore")} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, padding: `0 ${px}px` }}>
            {filtered.map(deal => <DealCard key={deal.id} deal={deal} />)}
          </div>
          {filtered.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "#9CA3AF", fontSize: 13 }}>No deals in this category yet</div>}
        </div>
      )}

      {/* ── Default home view ── */}
      {activeCategory === "All deals" && (
        <>
          <div style={{ paddingBottom: 8 }}>
            <SectionHead title="Discover local deals" sub="500+ subscriptions near you" onSeeAll={() => navigate("/explore")} />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12, padding: `0 ${px}px` }}>
              {DEALS.slice(0, 6).map(deal => <DealCard key={deal.id} deal={deal} />)}
            </div>
          </div>

          <div style={{ height: 8, background: "#F0F0F0", margin: "12px 0" }} />

          <div style={{ paddingBottom: 8 }}>
            <SectionHead title="Food & drink" sub={`${foodDeals.length} deals`} onSeeAll={() => navigate("/explore")} />
            <div style={{ display: "flex", gap: 10, padding: `0 ${px}px`, overflowX: "auto", scrollbarWidth: "none" as any }}>
              {foodDeals.map(deal => (
                <div key={deal.id} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0 }}>
                  <DealCard deal={deal} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 8, background: "#F0F0F0", margin: "12px 0" }} />

          <div style={{ paddingBottom: 8 }}>
            <SectionHead title="Fitness & wellness" sub={`${fitnessDeals.length} deals`} onSeeAll={() => navigate("/explore")} />
            <div style={{ display: "flex", gap: 10, padding: `0 ${px}px`, overflowX: "auto", scrollbarWidth: "none" as any }}>
              {fitnessDeals.map(deal => (
                <div key={deal.id} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0 }}>
                  <DealCard deal={deal} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 8, background: "#F0F0F0", margin: "12px 0" }} />

          <div style={{ paddingBottom: 8 }}>
            <SectionHead title="Closest to you" sub="Within 2 miles" onSeeAll={() => navigate("/explore")} />
            <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: `0 ${px}px` }}>
              {nearbyDeals.map(deal => <DealCard key={deal.id} deal={deal} variant="wide" />)}
            </div>
          </div>

          <div style={{ height: 8, background: "#F0F0F0", margin: "12px 0" }} />

          <div style={{ paddingBottom: 8 }}>
            <SectionHead title="Beauty & grooming" sub={`${beautyDeals.length} deals`} onSeeAll={() => navigate("/explore")} />
            <div style={{ display: "flex", gap: 10, padding: `0 ${px}px`, overflowX: "auto", scrollbarWidth: "none" as any }}>
              {beautyDeals.map(deal => (
                <div key={deal.id} style={{ minWidth: 160, maxWidth: 160, flexShrink: 0 }}>
                  <DealCard deal={deal} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 8, background: "#F0F0F0", margin: "12px 0" }} />

          {/* Referral banner */}
          <div style={{ padding: `0 ${px}px 24px` }}>
            <div style={{ borderRadius: 12, background: "linear-gradient(135deg,#EEF2FF,#F5F3FF)", border: "1px solid #C7D2FE", padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
              <Gift size={28} color="#6366F1" style={{ flexShrink: 0 }} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "#3730A3", marginBottom: 3 }}>Refer a friend, earn £5</p>
                <p style={{ fontSize: 11, color: "#6366F1", lineHeight: 1.4 }}>Share your link — earn every time someone subscribes</p>
              </div>
              <button onClick={() => navigate("/earnings")}
                style={{ padding: "7px 14px", borderRadius: 99, background: "#6366F1", color: "#fff", fontSize: 11, fontWeight: 500, border: "none", cursor: "pointer", flexShrink: 0 }}>
                Share
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}