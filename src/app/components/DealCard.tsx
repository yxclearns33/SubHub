import { useState } from "react";
import { Link } from "react-router";
import { Heart, Star, MapPin } from "lucide-react";

interface Deal {
  id: string; title: string; business: string; location?: string;
  category: string; price: number; originalPrice?: number;
  rating?: number; reviews?: number; distance?: string;
  image?: string; badge?: string; badgeColor?: string;
}

interface Props {
  deal: Deal;
  variant?: "grid" | "wide";
}

const BADGE_COLORS: Record<string, string> = {
  hot: "#EF4444", new: "#6366F1", luxury: "#7C3AED",
  beauty: "#DB2777", popular: "rgba(0,0,0,0.55)", default: "#EF4444",
};

export function DealCard({ deal, variant = "grid" }: Props) {
  const [hearted, setHearted] = useState(false);
  const saveAmount = deal.originalPrice ? deal.originalPrice - deal.price : null;
  const savePct = deal.originalPrice ? Math.round(((deal.originalPrice - deal.price) / deal.originalPrice) * 100) : null;
  const badgeColor = deal.badgeColor ? BADGE_COLORS[deal.badgeColor] ?? BADGE_COLORS.default : BADGE_COLORS.default;

  // ── Wide variant ────────────────────────────────────────────────────────────
  if (variant === "wide") {
    return (
      <Link to={`/deal/${deal.id}`} style={{ textDecoration: "none" }}>
        <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #F0F0F0", display: "flex", overflow: "hidden", cursor: "pointer", transition: "border-color 0.2s" }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "#C7D2FE"}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "#F0F0F0"}>
          <div style={{ width: 110, flexShrink: 0, overflow: "hidden" }}>
            {deal.image
              ? <img src={deal.image} alt={deal.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              : <div style={{ width: "100%", height: "100%", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, minHeight: 100 }}>🏪</div>}
          </div>
          <div style={{ padding: "10px 12px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              {deal.badge && (
                <span style={{ display: "inline-block", fontSize: 9, color: "#4F46E5", background: "#EEF2FF", padding: "2px 7px", borderRadius: 3, fontWeight: 500, marginBottom: 4 }}>
                  {deal.category}
                </span>
              )}
              <p style={{ fontSize: 12, fontWeight: 500, color: "#09090B", lineHeight: 1.3, marginBottom: 3 }}>{deal.title}</p>
              <p style={{ fontSize: 10, color: "#9CA3AF" }}>{deal.business}{deal.distance ? ` · ${deal.distance}` : ""}</p>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
                <span style={{ fontSize: 14, fontWeight: 500, color: "#09090B" }}>£{deal.price}</span>
                <span style={{ fontSize: 10, color: "#9CA3AF" }}>/mo</span>
                {saveAmount && <span style={{ fontSize: 9, color: "#fff", background: "#16A34A", padding: "1px 6px", borderRadius: 3, fontWeight: 500 }}>Save £{saveAmount}</span>}
              </div>
              <button onClick={e => e.preventDefault()}
                style={{ padding: "5px 12px", borderRadius: 99, background: "#6366F1", color: "#fff", fontSize: 10, fontWeight: 500, border: "none", cursor: "pointer" }}>
                Subscribe
              </button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // ── Grid variant ────────────────────────────────────────────────────────────
  return (
    <Link to={`/deal/${deal.id}`} style={{ textDecoration: "none" }}>
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #F0F0F0", overflow: "hidden", cursor: "pointer", transition: "border-color 0.2s" }}
        onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "#C7D2FE"}
        onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "#F0F0F0"}>

        {/* Image */}
        <div style={{ position: "relative" }}>
          {deal.image
            ? <img src={deal.image} alt={deal.title} style={{ width: "100%", height: 140, objectFit: "cover", display: "block" }} />
            : <div style={{ width: "100%", height: 140, background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🏪</div>}

          {/* Save badge */}
          {savePct && (
            <div style={{ position: "absolute", top: 8, left: 8, padding: "3px 8px", borderRadius: 4, background: badgeColor, fontSize: 9, fontWeight: 500, color: "#fff" }}>
              {deal.badge ?? `Save ${savePct}%`}
            </div>
          )}

          {/* Heart */}
          <button onClick={e => { e.preventDefault(); setHearted(!hearted); }}
            style={{ position: "absolute", top: 8, right: 8, width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center", border: "none", cursor: "pointer" }}>
            <Heart size={13} fill={hearted ? "#EF4444" : "none"} color={hearted ? "#EF4444" : "#374151"} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "10px 10px 12px" }}>
          <p style={{ fontSize: 10, color: "#9CA3AF", marginBottom: 3 }}>
            {deal.business}{deal.location ? ` · ${deal.location}` : ""}
          </p>
          <p style={{ fontSize: 12, fontWeight: 500, color: "#09090B", lineHeight: 1.35, marginBottom: 7, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" } as any}>
            {deal.title}
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginBottom: 6 }}>
            <span style={{ fontSize: 15, fontWeight: 500, color: "#09090B" }}>£{deal.price}</span>
            <span style={{ fontSize: 10, color: "#9CA3AF" }}>/mo</span>
            {deal.originalPrice && <span style={{ fontSize: 11, color: "#9CA3AF", textDecoration: "line-through" }}>£{deal.originalPrice}</span>}
            {saveAmount && <span style={{ fontSize: 9, color: "#fff", background: "#16A34A", padding: "1px 5px", borderRadius: 3, fontWeight: 500 }}>-£{saveAmount}</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            {deal.rating && (
              <>
                <Star size={10} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontSize: 10, color: "#374151" }}>{deal.rating}</span>
                {deal.reviews && <span style={{ fontSize: 10, color: "#9CA3AF" }}>({deal.reviews})</span>}
              </>
            )}
            {deal.distance && (
              <span style={{ fontSize: 10, color: "#9CA3AF", marginLeft: "auto", display: "flex", alignItems: "center", gap: 2 }}>
                <MapPin size={9} /> {deal.distance}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}