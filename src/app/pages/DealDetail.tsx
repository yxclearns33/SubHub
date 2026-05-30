import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, Star, MapPin, Clock, Heart, Share2, CheckCircle, Users, Calendar } from "lucide-react";
import { DUMMY_DEALS } from "../data/deals";
import { useAuth } from "../utils/AuthContext";

export function DealDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const [hearted, setHearted] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  const deal = DUMMY_DEALS.find(d => d.id === id);

  if (!deal) return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <p style={{ fontSize: 40, marginBottom: 16 }}>😕</p>
      <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", marginBottom: 16 }}>Deal not found</p>
      <button onClick={() => navigate("/explore")}
        style={{ padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", border: "none", cursor: "pointer", fontSize: 13 }}>
        Browse deals
      </button>
    </div>
  );

  const savings = deal.originalPrice - deal.price;
  const savePct = Math.round((savings / deal.originalPrice) * 100);

  const handleSubscribe = () => {
    if (!isLoggedIn) { navigate("/login"); return; }
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      navigate(`/checkout/${deal.id}`);
    }, 600);
  };

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* Hero image */}
      <div style={{ position: "relative" }}>
        <img src={deal.image} alt={deal.title}
          style={{ width: "100%", height: 260, objectFit: "cover", display: "block" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, transparent 50%)" }} />

        <button onClick={() => navigate(-1)}
          style={{ position: "absolute", top: 16, left: 16, width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={16} color="#09090B" />
        </button>

        <div style={{ position: "absolute", top: 16, right: 16, display: "flex", gap: 8 }}>
          <button onClick={() => setHearted(!hearted)}
            style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Heart size={16} fill={hearted ? "#EF4444" : "none"} color={hearted ? "#EF4444" : "#09090B"} />
          </button>
          <button style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.9)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Share2 size={16} color="#09090B" />
          </button>
        </div>

        <div style={{ position: "absolute", bottom: 16, left: 16, padding: "4px 10px", borderRadius: 6, background: "#EF4444", fontSize: 11, fontWeight: 500, color: "#fff" }}>
          Save {savePct}%
        </div>
      </div>

      {/* Info */}
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: 16 }}>
        <p style={{ fontSize: 11, color: "#6366F1", fontWeight: 500, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" }}>{deal.category}</p>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: "#09090B", lineHeight: 1.2, marginBottom: 8, letterSpacing: "-0.01em" }}>{deal.title}</h1>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{deal.business}</p>
          <span style={{ color: "#E5E7EB" }}>·</span>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            <MapPin size={12} color="#9CA3AF" />
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>{deal.location}</span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 3 }}>
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={13} fill={i <= Math.floor(deal.rating) ? "#F59E0B" : "#E5E7EB"} color={i <= Math.floor(deal.rating) ? "#F59E0B" : "#E5E7EB"} />
            ))}
          </div>
          <span style={{ fontSize: 13, fontWeight: 500, color: "#09090B" }}>{deal.rating}</span>
          <span style={{ fontSize: 12, color: "#9CA3AF" }}>({deal.reviews} reviews)</span>
        </div>

        {/* Price card */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, padding: 14, borderRadius: 12, background: "#F9FAFB", border: "1px solid #F0F0F0" }}>
          <div>
            <p style={{ fontSize: 28, fontWeight: 600, color: "#09090B", margin: 0, letterSpacing: "-0.02em" }}>
              £{deal.price}<span style={{ fontSize: 14, fontWeight: 400, color: "#9CA3AF" }}>/mo</span>
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: 13, color: "#9CA3AF", textDecoration: "line-through" }}>£{deal.originalPrice}</span>
              <span style={{ fontSize: 12, color: "#fff", background: "#16A34A", padding: "2px 8px", borderRadius: 4, fontWeight: 500 }}>Save £{savings}/mo</span>
            </div>
          </div>
          <div style={{ marginLeft: "auto", textAlign: "right" }}>
            <p style={{ fontSize: 12, color: "#9CA3AF", margin: 0 }}>Monthly value</p>
            <p style={{ fontSize: 16, fontWeight: 600, color: "#6366F1", margin: 0 }}>£{deal.originalPrice * deal.cap}</p>
          </div>
        </div>
      </div>

      {/* What you get */}
      <div style={{ background: "#fff", padding: 16, borderBottom: "1px solid #F0F0F0", marginTop: 8 }}>
        <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", marginBottom: 12 }}>What's included</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            <CheckCircle size={16} color="#16A34A" style={{ flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 13, color: "#374151", lineHeight: 1.5, margin: 0 }}>{deal.whatYouGet}</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Calendar size={16} color="#6366F1" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>Up to <strong>{deal.cap}x</strong> per month</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Users size={16} color="#6366F1" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>Cancel anytime, no commitment</p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Clock size={16} color="#6366F1" style={{ flexShrink: 0 }} />
            <p style={{ fontSize: 13, color: "#374151", margin: 0 }}>Renews monthly, book via the app</p>
          </div>
        </div>
      </div>

      {/* Description */}
      <div style={{ background: "#fff", padding: 16, borderBottom: "1px solid #F0F0F0", marginTop: 8 }}>
        <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>About this deal</p>
        <p style={{ fontSize: 13, color: "#374151", lineHeight: 1.6, margin: 0 }}>{deal.description}</p>
      </div>

      {/* Business info */}
      <div style={{ background: "#fff", padding: 16, marginTop: 8 }}>
        <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", marginBottom: 12 }}>About {deal.business}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, background: "linear-gradient(135deg,#6366F1,#8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <span style={{ fontSize: 20 }}>🏢</span>
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0 }}>{deal.business}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
              <MapPin size={11} color="#9CA3AF" />
              <span style={{ fontSize: 12, color: "#9CA3AF" }}>{deal.location}, {deal.city}</span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { label: "Rating", val: `⭐ ${deal.rating}` },
            { label: "Reviews", val: `${deal.reviews}` },
            { label: "Category", val: deal.category },
          ].map(({ label, val }) => (
            <div key={label} style={{ flex: 1, textAlign: "center", padding: 10, background: "#F9FAFB", borderRadius: 10 }}>
              <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{val}</p>
              <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0 }}>{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom spacer for fixed CTA */}
      <div style={{ height: 100 }} />

      {/* Fixed CTA */}
      <div style={{ position: "fixed", bottom: 64, left: 0, right: 0, background: "#fff", borderTop: "1px solid #F0F0F0", padding: "12px 16px", zIndex: 30 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
          <div>
            <span style={{ fontSize: 20, fontWeight: 600, color: "#09090B" }}>£{deal.price}</span>
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>/month</span>
          </div>
          <span style={{ fontSize: 12, color: "#16A34A", fontWeight: 500 }}>Save £{savings} per month</span>
        </div>
        <button onClick={handleSubscribe} disabled={subscribing}
          style={{ width: "100%", padding: "13px", borderRadius: 14, background: subscribing ? "#C7D2FE" : "#6366F1", color: "#fff", fontSize: 15, fontWeight: 600, border: "none", cursor: subscribing ? "not-allowed" : "pointer", boxShadow: "0 4px 14px rgba(99,102,241,0.4)", transition: "all 0.2s" }}>
          {subscribing ? "Processing..." : isLoggedIn ? `Subscribe — £${deal.price}/mo` : "Sign in to Subscribe"}
        </button>
      </div>
    </div>
  );
}