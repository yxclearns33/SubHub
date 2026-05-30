import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { MapPin, Phone, Clock, Star, ChevronRight, CheckCircle, ArrowLeft, Heart } from "lucide-react";
import { supabase } from "../utils/supabase";
import { DealCard } from "../components/DealCard";

const fmtHour = (h: number) => `${h > 12 ? h - 12 : h}:00${h >= 12 ? "pm" : "am"}`;

export function BusinessProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: biz } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (biz) {
        setBusiness(biz);
        const { data: dealData } = await supabase
          .from("sub_deals")
          .select("*")
          .eq("business_id", id)
          .eq("status", "active")
          .order("created_at", { ascending: false });
        setDeals(dealData ?? []);
      }
      setLoading(false);
    })();
  }, [id]);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <div style={{ width: 28, height: 28, border: "3px solid #6366F1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!business) return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <p style={{ fontSize: 16, color: "#09090B", fontWeight: 500 }}>Business not found</p>
      <button onClick={() => navigate("/explore")}
        style={{ marginTop: 16, padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", border: "none", cursor: "pointer", fontSize: 13 }}>
        Browse deals
      </button>
    </div>
  );

  const mappedDeals = deals.map(d => ({
    id: d.id, title: d.title, business: business.name,
    location: business.address?.split(",")[0] ?? "",
    category: d.category, price: d.price,
    originalPrice: Math.round(d.price * 1.4),
    rating: business.google_rating, reviews: business.google_total_ratings,
    distance: "", image: business.photo_url,
    badge: `£${d.price}/mo`, badgeColor: "new",
  }));

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* Cover */}
      <div style={{ position: "relative" }}>
        {business.photo_url
          ? <img src={business.photo_url} alt={business.name} style={{ width: "100%", height: 220, objectFit: "cover", display: "block" }} />
          : <div style={{ height: 220, background: "linear-gradient(135deg,#4F46E5,#7C3AED)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 64 }}>🏢</span>
            </div>}
        <button onClick={() => navigate(-1)}
          style={{ position: "absolute", top: 16, left: 16, width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={16} color="#09090B" />
        </button>
        <button onClick={() => setSaved(!saved)}
          style={{ position: "absolute", top: 16, right: 16, width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Heart size={16} fill={saved ? "#EF4444" : "none"} color={saved ? "#EF4444" : "#09090B"} />
        </button>
      </div>

      {/* Info */}
      <div style={{ background: "#fff", padding: 16, borderBottom: "1px solid #F0F0F0" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
              <h1 style={{ fontSize: 20, fontWeight: 500, color: "#09090B", margin: 0 }}>{business.name}</h1>
              {business.verified && (
                <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "#16A34A", background: "#F0FDF4", padding: "2px 8px", borderRadius: 99, border: "1px solid #BBF7D0" }}>
                  <CheckCircle size={10} /> Verified
                </span>
              )}
            </div>
            <p style={{ fontSize: 12, color: "#9CA3AF", margin: 0, textTransform: "capitalize" }}>{business.type}</p>
          </div>
          {business.google_rating && (
            <div style={{ textAlign: "center", padding: "8px 12px", background: "#FFFBEB", borderRadius: 10, border: "1px solid #FDE68A", flexShrink: 0, marginLeft: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontSize: 16, fontWeight: 600, color: "#09090B" }}>{business.google_rating}</span>
              </div>
              <p style={{ fontSize: 9, color: "#9CA3AF", margin: 0 }}>{business.google_total_ratings?.toLocaleString()} reviews</p>
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {business.address && <div style={{ display: "flex", alignItems: "center", gap: 8 }}><MapPin size={13} color="#9CA3AF" /><span style={{ fontSize: 13, color: "#374151" }}>{business.address}</span></div>}
          {business.phone && <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Phone size={13} color="#9CA3AF" /><span style={{ fontSize: 13, color: "#374151" }}>{business.phone}</span></div>}
          {business.open_days?.length > 0 && <div style={{ display: "flex", alignItems: "center", gap: 8 }}><Clock size={13} color="#9CA3AF" /><span style={{ fontSize: 13, color: "#374151" }}>{business.open_days.join(", ")} · {fmtHour(business.open_from)} – {fmtHour(business.open_to)}</span></div>}
        </div>
      </div>

      <div style={{ padding: 16 }}>

        {/* Deals */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", margin: 0 }}>Subscription deals</p>
              <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{deals.length} active deal{deals.length !== 1 ? "s" : ""}</p>
            </div>
          </div>
          {deals.length === 0
            ? <div style={{ textAlign: "center", padding: "32px 16px", background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0" }}>
                <p style={{ fontSize: 32, marginBottom: 10 }}>🎯</p>
                <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", marginBottom: 6 }}>No deals yet</p>
                <p style={{ fontSize: 12, color: "#9CA3AF" }}>This business hasn't created any subscription deals yet</p>
              </div>
            : <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
                {mappedDeals.map(deal => <DealCard key={deal.id} deal={deal} />)}
              </div>}
        </div>

        {/* Opening hours */}
        {business.open_days?.length > 0 && (
          <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0", padding: 16, marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", marginBottom: 12 }}>Opening hours</p>
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day => {
              const isOpen = business.open_days?.includes(day);
              return (
                <div key={day} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                  <span style={{ fontSize: 13, color: isOpen ? "#09090B" : "#9CA3AF" }}>{day}</span>
                  <span style={{ fontSize: 13, color: isOpen ? "#374151" : "#9CA3AF" }}>
                    {isOpen ? `${fmtHour(business.open_from)} – ${fmtHour(business.open_to)}` : "Closed"}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* Reviews */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0", padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0 }}>Subhub reviews</p>
            <ChevronRight size={16} color="#9CA3AF" />
          </div>
          <div style={{ textAlign: "center", padding: "16px 0", color: "#9CA3AF" }}>
            <p style={{ fontSize: 12, margin: 0 }}>No reviews yet — be the first to subscribe!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
