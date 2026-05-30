import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Gift, Building2, CheckCircle, AlertTriangle, Copy, Share2, TrendingUp, Users, DollarSign, ArrowRight, Shield } from "lucide-react";
import { useAuth } from "../utils/AuthContext";
import { supabase } from "../utils/supabase";

function StatCard({ label, val, sub, color = "#09090B" }: { label: string; val: string; sub?: string; color?: string }) {
  return (
    <div style={{ background: "#F9FAFB", borderRadius: 12, padding: 14, textAlign: "center" }}>
      <p style={{ fontSize: 22, fontWeight: 600, color, margin: 0 }}>{val}</p>
      <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 3 }}>{label}</p>
      {sub && <p style={{ fontSize: 10, color: "#C3C3C3", marginTop: 1 }}>{sub}</p>}
    </div>
  );
}

function SectionCard({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden", marginBottom: 14 }}>
      {children}
    </div>
  );
}

function CardHeader({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <div style={{ padding: "14px 16px", borderBottom: "1px solid #F0F0F0", display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 38, height: 38, borderRadius: 10, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0 }}>{title}</p>
        <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{sub}</p>
      </div>
    </div>
  );
}

export function EarningsPage() {
  const navigate = useNavigate();
  const { user, profile, hasBusiness } = useAuth();
  const [business, setBusiness] = useState<any>(null);
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const load = async () => {
      if (hasBusiness) {
        const { data: biz } = await supabase
          .from("business_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        if (biz) {
          setBusiness(biz);
          const { data: dealData } = await supabase
            .from("sub_deals")
            .select("*")
            .eq("business_id", biz.id)
            .order("created_at", { ascending: false });
          setDeals(dealData ?? []);
        }
      }
      setLoading(false);
    };
    load();
  }, [user, hasBusiness]);

  const referralLink = `https://subhub.app/ref/${profile?.referral_code ?? "..."}`;
  const totalRevenue = deals.reduce((a, d) => a + d.price * d.current_subscribers, 0);
  const totalSubs = deals.reduce((a, d) => a + d.current_subscribers, 0);
  const activeDeals = deals.filter(d => d.status === "active").length;

  const handleCopy = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <div style={{ width: 28, height: 28, border: "3px solid #6366F1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: "16px 16px 0" }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: "#09090B", letterSpacing: "-0.01em", margin: 0 }}>Earnings</h1>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 3, paddingBottom: 16 }}>Your referral and business earnings</p>
      </div>

      <div style={{ padding: 16, maxWidth: 640, margin: "0 auto" }}>

        {/* ── REFERRAL SECTION — always shown ── */}
        <SectionCard>
          <CardHeader icon={<Gift size={18} color="#6366F1" />} title="Refer & earn" sub="Earn £5 for every friend who subscribes" />
          <div style={{ padding: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              <StatCard label="Total earned" val="£0" color="#16A34A" />
              <StatCard label="Referrals" val="0" />
            </div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 500, color: "#374151", marginBottom: 8 }}>Your referral link</label>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <div style={{ flex: 1, padding: "9px 12px", borderRadius: 8, background: "#F5F5F5", border: "1px solid #E5E7EB", fontSize: 11, color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {referralLink}
              </div>
              <button onClick={handleCopy}
                style={{ padding: "9px 14px", borderRadius: 8, background: copied ? "#16A34A" : "#6366F1", color: "#fff", fontSize: 11, fontWeight: 500, border: "none", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", gap: 5, transition: "background 0.2s" }}>
                {copied ? <><CheckCircle size={13} /> Copied!</> : <><Copy size={13} /> Copy</>}
              </button>
            </div>
            <button style={{ width: "100%", padding: "9px", borderRadius: 8, background: "#F5F5F5", color: "#374151", fontSize: 12, fontWeight: 500, border: "1px solid #E5E7EB", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Share2 size={14} /> Share link
            </button>
          </div>
        </SectionCard>

        {/* ── NO BUSINESS YET ── */}
        {!hasBusiness && (
          <SectionCard>
            <CardHeader icon={<Building2 size={18} color="#7C3AED" />} title="Business earnings" sub="Earn recurring revenue from subscribers" />
            <div style={{ padding: 16 }}>

              {/* Hero CTA */}
              <div style={{ borderRadius: 14, background: "linear-gradient(135deg,#EEF2FF,#F5F3FF)", border: "1px solid #C7D2FE", padding: 20, textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>🏢</div>
                <p style={{ fontSize: 16, fontWeight: 500, color: "#3730A3", marginBottom: 6 }}>Start earning from subscriptions</p>
                <p style={{ fontSize: 13, color: "#6366F1", lineHeight: 1.5, marginBottom: 18 }}>
                  List your business on Subhub and create subscription deals. Earn recurring monthly revenue from your subscribers.
                </p>
                <button onClick={() => navigate("/business/onboarding")}
                  style={{ width: "100%", padding: "12px", borderRadius: 12, background: "#6366F1", color: "#fff", fontSize: 14, fontWeight: 500, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, boxShadow: "0 0 20px rgba(99,102,241,0.3)" }}>
                  <Building2 size={16} /> Set up your business account <ArrowRight size={16} />
                </button>
              </div>

              {/* Verify CTA */}
              <div style={{ borderRadius: 12, background: "#FFFBEB", border: "1px solid #FDE68A", padding: 14, display: "flex", alignItems: "center", gap: 12 }}>
                <Shield size={20} color="#D97706" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "#92400E", margin: 0, marginBottom: 2 }}>Verify your business</p>
                  <p style={{ fontSize: 11, color: "#B45309", margin: 0 }}>Upload documents to unlock full earnings and get your ✅ badge</p>
                </div>
                <button onClick={() => navigate("/business/onboarding")}
                  style={{ padding: "7px 12px", borderRadius: 8, background: "#D97706", color: "#fff", fontSize: 11, fontWeight: 500, border: "none", cursor: "pointer", flexShrink: 0 }}>
                  Start
                </button>
              </div>

              {/* Benefits */}
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
                {[
                  { icon: "💰", title: "Recurring revenue", desc: "Earn every month from each subscriber" },
                  { icon: "📈", title: "Grow your base", desc: "Reach thousands of Subhub members" },
                  { icon: "✅", title: "You stay in control", desc: "Set your own pricing and visit caps" },
                ].map(({ icon, title, desc }) => (
                  <div key={title} style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, background: "#F9FAFB", borderRadius: 10 }}>
                    <span style={{ fontSize: 20, flexShrink: 0 }}>{icon}</span>
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{title}</p>
                      <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </SectionCard>
        )}

        {/* ── HAS BUSINESS ── */}
        {hasBusiness && business && (
          <SectionCard>
            <CardHeader
              icon={<Building2 size={18} color="#6366F1" />}
              title={business.name}
              sub={business.verified ? "✅ Verified" : "⚠️ Unverified — verify to start earning"} />

            {/* Unverified warning */}
            {!business.verified && (
              <div style={{ margin: "12px 16px 0", padding: 12, borderRadius: 10, background: "#FEF3C7", border: "1px solid #FDE68A", display: "flex", alignItems: "center", gap: 10 }}>
                <AlertTriangle size={16} color="#D97706" style={{ flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12, fontWeight: 500, color: "#92400E", margin: 0 }}>Verify to unlock earnings</p>
                  <p style={{ fontSize: 11, color: "#B45309", margin: 0 }}>Upload business documents to start earning from subscriptions</p>
                </div>
                <button onClick={() => navigate("/business")}
                  style={{ padding: "6px 10px", borderRadius: 8, background: "#D97706", color: "#fff", fontSize: 11, fontWeight: 500, border: "none", cursor: "pointer", flexShrink: 0 }}>
                  Verify
                </button>
              </div>
            )}

            <div style={{ padding: 16 }}>
              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 16 }}>
                <StatCard label="Revenue/mo" val={`£${Math.round(totalRevenue)}`} color="#16A34A" />
                <StatCard label="Subscribers" val={`${totalSubs}`} color="#6366F1" />
                <StatCard label="Active deals" val={`${activeDeals}`} color="#F59E0B" />
              </div>

              {/* Go to dashboard */}
              <button onClick={() => navigate("/business")}
                style={{ width: "100%", padding: "10px", borderRadius: 10, background: "#EEF2FF", color: "#4F46E5", fontSize: 13, fontWeight: 500, border: "1px solid #C7D2FE", cursor: "pointer", marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
                <TrendingUp size={14} /> View full dashboard
              </button>

              {/* Deal breakdown */}
              {deals.length > 0 ? (
                <div>
                  <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", marginBottom: 10 }}>Deal breakdown</p>
                  {deals.map(deal => (
                    <div key={deal.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #F0F0F0" }}>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{deal.title}</p>
                        <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0 }}>{deal.current_subscribers} subs · £{deal.price}/mo each</p>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <p style={{ fontSize: 14, fontWeight: 600, color: "#16A34A", margin: 0 }}>£{Math.round(deal.price * deal.current_subscribers)}</p>
                        <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0 }}>/month</p>
                      </div>
                    </div>
                  ))}
                  <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12 }}>
                    <span style={{ fontSize: 14, fontWeight: 500, color: "#09090B" }}>Total</span>
                    <span style={{ fontSize: 16, fontWeight: 700, color: "#16A34A" }}>£{Math.round(totalRevenue)}/mo</span>
                  </div>
                </div>
              ) : (
                <div style={{ textAlign: "center", padding: "20px 0" }}>
                  <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 12 }}>No deals yet — create one to start earning</p>
                  <button onClick={() => navigate("/business/create-deal")}
                    style={{ padding: "9px 20px", borderRadius: 20, background: "#6366F1", color: "#fff", fontSize: 12, fontWeight: 500, border: "none", cursor: "pointer" }}>
                    Create your first deal
                  </button>
                </div>
              )}
            </div>
          </SectionCard>
        )}
      </div>
    </div>
  );
}