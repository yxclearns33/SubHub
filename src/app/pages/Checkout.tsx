import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { ArrowLeft, CheckCircle, CreditCard, Lock } from "lucide-react";
import { DUMMY_DEALS } from "../data/deals";
import { useAuth } from "../utils/AuthContext";
import { supabase } from "../utils/supabase";
import { toast } from "sonner";

export function CheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const deal = DUMMY_DEALS.find(d => d.id === id);

  if (!deal) return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <p style={{ fontSize: 16, color: "#09090B" }}>Deal not found</p>
      <button onClick={() => navigate("/explore")} style={{ marginTop: 16, padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", border: "none", cursor: "pointer", fontSize: 13 }}>Browse deals</button>
    </div>
  );

  const handleSubscribe = async () => {
    if (!user) return;
    setProcessing(true);
    try {
      // Save subscription to Supabase
      await supabase.from("subscriptions").insert({
        user_id: user.id,
        deal_id: deal.id,
        business_name: deal.business,
        deal_title: deal.title,
        price: deal.price,
        status: "active",
        started_at: new Date().toISOString(),
      });
      setDone(true);
    } catch (e: any) {
      toast.error("Could not process subscription. Try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (done) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "#F7F7F7" }}>
      <div style={{ textAlign: "center", maxWidth: 360 }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#F0FDF4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <CheckCircle size={36} color="#16A34A" />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>You're subscribed! 🎉</h1>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 8 }}>
          Welcome to <strong style={{ color: "#09090B" }}>{deal.title}</strong>
        </p>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 28 }}>
          Your first month starts today. Show your app when you visit <strong style={{ color: "#09090B" }}>{deal.business}</strong>.
        </p>
        <div style={{ background: "#fff", borderRadius: 14, padding: 14, border: "1px solid #F0F0F0", marginBottom: 20, textAlign: "left" as any }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>Monthly price</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#09090B" }}>£{deal.price}/mo</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>Visit cap</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#09090B" }}>{deal.cap}x per month</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: "#9CA3AF" }}>Next payment</span>
            <span style={{ fontSize: 12, fontWeight: 500, color: "#09090B" }}>
              {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}
            </span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button onClick={() => navigate("/subscriptions")}
            style={{ padding: "12px", borderRadius: 12, background: "#6366F1", color: "#fff", fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer" }}>
            View my subscriptions
          </button>
          <button onClick={() => navigate("/")}
            style={{ padding: "12px", borderRadius: 12, background: "#F5F5F5", color: "#374151", fontSize: 14, border: "none", cursor: "pointer" }}>
            Back to home
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: "12px 16px", display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => navigate(-1)}
          style={{ width: 32, height: 32, borderRadius: 8, background: "#F5F5F5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowLeft size={16} color="#374151" />
        </button>
        <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", margin: 0 }}>Checkout</p>
        <Lock size={14} color="#9CA3AF" style={{ marginLeft: "auto" }} />
        <span style={{ fontSize: 11, color: "#9CA3AF" }}>Secure</span>
      </div>

      <div style={{ padding: 16, maxWidth: 480, margin: "0 auto" }}>

        {/* Deal summary */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden", marginBottom: 14 }}>
          <img src={deal.image} alt={deal.title} style={{ width: "100%", height: 140, objectFit: "cover" }} />
          <div style={{ padding: 14 }}>
            <p style={{ fontSize: 11, color: "#6366F1", fontWeight: 500, marginBottom: 4 }}>{deal.category}</p>
            <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", marginBottom: 4 }}>{deal.title}</p>
            <p style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 12 }}>{deal.business} · {deal.location}</p>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #F0F0F0" }}>
              <span style={{ fontSize: 13, color: "#374151" }}>Monthly subscription</span>
              <span style={{ fontSize: 14, fontWeight: 600, color: "#09090B" }}>£{deal.price}/mo</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
              <span style={{ fontSize: 13, color: "#374151" }}>You save</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: "#16A34A" }}>£{deal.originalPrice - deal.price}/mo</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderTop: "1px solid #F0F0F0", marginTop: 4 }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#09090B" }}>Total today</span>
              <span style={{ fontSize: 16, fontWeight: 700, color: "#09090B" }}>£{deal.price}</span>
            </div>
          </div>
        </div>

        {/* Payment placeholder */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", padding: 16, marginBottom: 14 }}>
          <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", marginBottom: 14 }}>Payment</p>
          <div style={{ padding: 14, borderRadius: 10, background: "#F9FAFB", border: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 10 }}>
            <CreditCard size={18} color="#9CA3AF" />
            <span style={{ fontSize: 13, color: "#9CA3AF" }}>Stripe payment coming soon</span>
          </div>
          <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 10, lineHeight: 1.5 }}>
            For now, subscriptions are confirmed instantly. Payment processing with Stripe will be added shortly.
          </p>
        </div>

        {/* Terms */}
        <div style={{ padding: 14, borderRadius: 12, background: "#EEF2FF", border: "1px solid #C7D2FE", marginBottom: 20 }}>
          <p style={{ fontSize: 11, color: "#4F46E5", lineHeight: 1.6, margin: 0 }}>
            By subscribing you agree to our terms. Cancel anytime from your subscriptions page. Renews monthly automatically.
          </p>
        </div>

        <button onClick={handleSubscribe} disabled={processing}
          style={{ width: "100%", padding: "14px", borderRadius: 14, background: processing ? "#C7D2FE" : "#6366F1", color: "#fff", fontSize: 15, fontWeight: 600, border: "none", cursor: processing ? "not-allowed" : "pointer", boxShadow: "0 4px 14px rgba(99,102,241,0.4)" }}>
          {processing ? "Processing..." : `Subscribe — £${deal.price}/mo`}
        </button>
      </div>
    </div>
  );
}