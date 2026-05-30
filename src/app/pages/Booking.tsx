import { useParams, useNavigate } from "react-router";
import { ArrowLeft, CheckCircle, Calendar, MapPin } from "lucide-react";
import { DUMMY_DEALS } from "../data/deals";

export function BookingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const deal = DUMMY_DEALS.find(d => d.id === id);

  if (!deal) return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <p style={{ fontSize: 16, color: "#09090B", marginBottom: 16 }}>Booking not found</p>
      <button onClick={() => navigate("/")}
        style={{ padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", border: "none", cursor: "pointer", fontSize: 13 }}>
        Go home
      </button>
    </div>
  );

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => navigate(-1)}
          style={{ width: 32, height: 32, borderRadius: 8, background: "#F5F5F5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={16} color="#374151" />
        </button>
        <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", margin: 0 }}>Book a visit</p>
      </div>

      <div style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>

        {/* Deal summary */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden", marginBottom: 14 }}>
          <img src={deal.image} alt={deal.title} style={{ width: "100%", height: 140, objectFit: "cover" }} />
          <div style={{ padding: 14 }}>
            <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", marginBottom: 4 }}>{deal.title}</p>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <MapPin size={12} color="#9CA3AF" />
              <p style={{ fontSize: 12, color: "#9CA3AF", margin: 0 }}>{deal.business} · {deal.location}</p>
            </div>
          </div>
        </div>

        {/* Booking confirmation */}
        <div style={{ textAlign: "center", padding: "32px 16px", background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
            <Calendar size={24} color="#6366F1" />
          </div>
          <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>Booking coming soon</p>
          <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 20, lineHeight: 1.5 }}>
            In-app booking is being built. For now, show your subscription at {deal.business} to redeem your visit.
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: 14, borderRadius: 12, background: "#F0FDF4", border: "1px solid #BBF7D0", marginBottom: 16 }}>
            <CheckCircle size={16} color="#16A34A" />
            <p style={{ fontSize: 13, color: "#15803D", margin: 0, fontWeight: 500 }}>Your subscription is active</p>
          </div>
          <button onClick={() => navigate("/subscriptions")}
            style={{ width: "100%", padding: "12px", borderRadius: 12, background: "#6366F1", color: "#fff", fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer" }}>
            View my subscriptions
          </button>
        </div>
      </div>
    </div>
  );
}