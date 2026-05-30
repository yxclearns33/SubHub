import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { Search, MapPin, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { DealCard } from "../components/DealCard";
import { DUMMY_DEALS, CATEGORIES, UK_CITIES } from "../data/deals";

type SortOption = "relevance" | "price-low" | "price-high" | "rating" | "saves";

const px = 16;

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState("All");
  const [city, setCity] = useState("London");
  const [sort, setSort] = useState<SortOption>("relevance");
  const [showFilters, setShowFilters] = useState(false);
  const [showCityPicker, setShowCityPicker] = useState(false);
  const [locating, setLocating] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setQuery(q);
  }, []);

  const getLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      () => {
        setCity("Near me");
        setLocating(false);
      },
      () => {
        setLocating(false);
        alert("Could not get your location. Please select a city.");
      }
    );
  };

  const filtered = DUMMY_DEALS
    .filter(d => {
      const q = query.toLowerCase();
      const matchesQuery = !q || d.title.toLowerCase().includes(q) || d.business.toLowerCase().includes(q) || d.description.toLowerCase().includes(q);
      const matchesCategory = category === "All" || d.category === category;
      const matchesCity = city === "Near me" || city === "London" || d.city === city;
      return matchesQuery && matchesCategory && matchesCity;
    })
    .sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "saves") return (b.originalPrice - b.price) - (a.originalPrice - a.price);
      return 0;
    });

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* Search header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: `12px ${px}px`, position: "sticky", top: 52, zIndex: 20 }}>

        {/* Search bar */}
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 8, background: "#F5F5F5", borderRadius: 24, padding: "9px 14px", border: "1.5px solid #6366F1" }}>
            <Search size={14} color="#9CA3AF" style={{ flexShrink: 0 }} />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search deals near you..."
              style={{ flex: 1, border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#09090B", minWidth: 0 }}
            />
            {query && (
              <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, display: "flex", alignItems: "center" }}>
                <X size={14} color="#9CA3AF" />
              </button>
            )}
          </div>

          {/* Filter button */}
          <button onClick={() => setShowFilters(!showFilters)}
            style={{ width: 42, height: 42, borderRadius: 12, background: showFilters ? "#EEF2FF" : "#F5F5F5", border: showFilters ? "1px solid #C7D2FE" : "1px solid #E5E7EB", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
            <SlidersHorizontal size={16} color={showFilters ? "#6366F1" : "#374151"} />
          </button>
        </div>

        {/* Location + category row */}
        <div style={{ display: "flex", gap: 8, overflowX: "auto", scrollbarWidth: "none" as any }}>

          {/* Location picker */}
          <div style={{ position: "relative", flexShrink: 0 }}>
            <button onClick={() => setShowCityPicker(!showCityPicker)}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 20, background: "#EEF2FF", border: "1px solid #C7D2FE", fontSize: 12, color: "#4F46E5", fontWeight: 500, cursor: "pointer", whiteSpace: "nowrap" as any }}>
              <MapPin size={11} color="#6366F1" />
              {locating ? "Locating..." : city}
              <ChevronDown size={11} />
            </button>

            {showCityPicker && (
              <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, background: "#fff", borderRadius: 12, border: "1px solid #F0F0F0", boxShadow: "0 8px 24px rgba(0,0,0,0.1)", zIndex: 100, minWidth: 180, overflow: "hidden" }}>
                <button onClick={getLocation}
                  style={{ width: "100%", padding: "10px 14px", fontSize: 13, display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", cursor: "pointer", color: "#6366F1", fontWeight: 500, borderBottom: "1px solid #F0F0F0", textAlign: "left" as any }}>
                  <MapPin size={13} /> Use my location
                </button>
                {UK_CITIES.map(c => (
                  <button key={c} onClick={() => { setCity(c); setShowCityPicker(false); }}
                    style={{ width: "100%", padding: "9px 14px", fontSize: 13, background: c === city ? "#EEF2FF" : "none", border: "none", cursor: "pointer", color: c === city ? "#4F46E5" : "#09090B", textAlign: "left" as any, fontWeight: c === city ? 500 : 400 }}
                    onMouseEnter={e => { if (c !== city) (e.currentTarget as HTMLElement).style.background = "#F9FAFB"; }}
                    onMouseLeave={e => { if (c !== city) (e.currentTarget as HTMLElement).style.background = "none"; }}>
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Category pills */}
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 14px", borderRadius: 20, flexShrink: 0, cursor: "pointer", whiteSpace: "nowrap" as any, background: category === cat ? "#EEF2FF" : "#fff", border: category === cat ? "1px solid #C7D2FE" : "1px solid #E5E7EB", color: category === cat ? "#4F46E5" : "#374151", fontSize: 12, fontWeight: category === cat ? 500 : 400 }}>
              {cat}
            </button>
          ))}
        </div>

        {/* Sort/filter row */}
        {showFilters && (
          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" as any }}>
            <p style={{ fontSize: 12, color: "#374151", fontWeight: 500, width: "100%", marginBottom: 4 }}>Sort by</p>
            {[
              { val: "relevance", label: "Relevance" },
              { val: "price-low", label: "Lowest price" },
              { val: "price-high", label: "Highest price" },
              { val: "rating", label: "Top rated" },
              { val: "saves", label: "Best saving" },
            ].map(({ val, label }) => (
              <button key={val} onClick={() => setSort(val as SortOption)}
                style={{ padding: "5px 12px", borderRadius: 20, fontSize: 11, cursor: "pointer", background: sort === val ? "#6366F1" : "#fff", color: sort === val ? "#fff" : "#374151", border: sort === val ? "1px solid #6366F1" : "1px solid #E5E7EB", fontWeight: sort === val ? 500 : 400 }}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      <div style={{ padding: `16px ${px}px` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B" }}>
            {filtered.length} deal{filtered.length !== 1 ? "s" : ""}
            {query && <span style={{ color: "#9CA3AF", fontWeight: 400 }}> for "{query}"</span>}
            {category !== "All" && <span style={{ color: "#9CA3AF", fontWeight: 400 }}> in {category}</span>}
            <span style={{ color: "#9CA3AF", fontWeight: 400 }}> in {city}</span>
          </p>
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px" }}>
            <p style={{ fontSize: 40, marginBottom: 16 }}>🔍</p>
            <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>No deals found</p>
            <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 20 }}>Try a different search or location</p>
            <button onClick={() => { setQuery(""); setCategory("All"); }}
              style={{ padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer" }}>
              Clear filters
            </button>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
            {filtered.map(deal => (
              <DealCard key={deal.id} deal={deal as any} />
            ))}
          </div>
        )}
      </div>

      {/* Close city picker on outside click */}
      {showCityPicker && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99 }} onClick={() => setShowCityPicker(false)} />
      )}
    </div>
  );
}