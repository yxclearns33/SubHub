import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { Plus, Star, MapPin, Phone, Clock, CheckCircle, AlertTriangle, Upload, TrendingUp, Users, DollarSign, BarChart2 } from "lucide-react";
import { supabase } from "../utils/supabase";
import { useAuth } from "../utils/AuthContext";

const fmtHour = (h: number) => `${h > 12 ? h - 12 : h}:00${h >= 12 ? "pm" : "am"}`;
const fmt = (n: number) => n.toFixed(2);

export function BusinessDashboardPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [business, setBusiness] = useState<any>(null);
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "deals" | "verify">("overview");

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: biz } = await supabase.from("business_profiles").select("*").eq("user_id", user.id).single();
      if (biz) {
        setBusiness(biz);
        const { data: dealData } = await supabase.from("sub_deals").select("*").eq("business_id", biz.id).order("created_at", { ascending: false });
        setDeals(dealData ?? []);
      }
      setLoading(false);
    })();
  }, [user]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#6366F1", borderTopColor: "transparent" }} />
    </div>
  );

  if (!business) return (
    <div className="flex flex-col items-center justify-center min-h-96 px-4 text-center">
      <p className="text-base font-medium text-gray-900 mb-2">No business found</p>
      <p className="text-sm text-gray-400 mb-5">Set up your business to access the dashboard</p>
      <button onClick={() => navigate("/business/onboarding")} className="btn-primary">Set up your business</button>
    </div>
  );

  const totalSubs = deals.reduce((a, d) => a + d.current_subscribers, 0);
  const totalRevenue = deals.reduce((a, d) => a + d.price * d.current_subscribers, 0);
  const activeDeals = deals.filter(d => d.status === "active").length;

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "deals", label: `Deals (${deals.length})` },
    { key: "verify", label: business.verified ? "✅ Verified" : "⚠️ Verify" },
  ];

  return (
    <div className="min-h-screen" style={{ background: "#F7F7F7", paddingBottom: 80 }}>

      {/* Header card */}
      <div className="bg-white border-b" style={{ borderColor: "#F0F0F0" }}>

        {/* Cover */}
        {business.photo_url
          ? <div className="overflow-hidden" style={{ height: "clamp(120px, 25vw, 200px)" }}>
              <img src={business.photo_url} alt={business.name} className="w-full h-full object-cover" />
            </div>
          : <div className="flex items-center justify-center" style={{ height: "clamp(100px, 20vw, 160px)", background: "linear-gradient(135deg,#4F46E5,#7C3AED)" }}>
              <span style={{ fontSize: "clamp(32px,8vw,56px)" }}>🏢</span>
            </div>}

        <div className="px-4 pt-4 pb-0">
          {/* Business info */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="font-medium text-gray-900 truncate" style={{ fontSize: "clamp(16px,3vw,22px)", letterSpacing: "-0.01em" }}>{business.name}</h1>
                {business.verified
                  ? <span className="status-verified flex items-center gap-1 flex-shrink-0"><CheckCircle size={10} /> Verified</span>
                  : <span className="status-unverified flex items-center gap-1 flex-shrink-0"><AlertTriangle size={10} /> Unverified</span>}
              </div>
              <div className="flex flex-col gap-0.5">
                {business.address && <div className="flex items-center gap-1.5 text-xs text-gray-400"><MapPin size={11} /><span className="truncate">{business.address}</span></div>}
                {business.phone && <div className="flex items-center gap-1.5 text-xs text-gray-400"><Phone size={11} />{business.phone}</div>}
                {business.open_days?.length > 0 && <div className="flex items-center gap-1.5 text-xs text-gray-400"><Clock size={11} /><span className="truncate">{business.open_days.join(", ")} · {fmtHour(business.open_from)}–{fmtHour(business.open_to)}</span></div>}
              </div>
            </div>
            {business.google_rating && (
              <div className="flex-shrink-0 text-center px-3 py-2 rounded-xl" style={{ background: "#FFFBEB", border: "1px solid #FDE68A" }}>
                <div className="flex items-center gap-1 justify-center">
                  <Star size={13} fill="#F59E0B" color="#F59E0B" />
                  <span className="font-medium text-gray-900" style={{ fontSize: "clamp(14px,3vw,18px)" }}>{business.google_rating}</span>
                </div>
                <p className="text-gray-400" style={{ fontSize: 9, marginTop: 1 }}>{business.google_total_ratings?.toLocaleString()} reviews</p>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="stats-grid mb-4">
            {[
              { label: "Revenue/mo", val: `£${Math.round(totalRevenue)}`, Icon: DollarSign, color: "#16A34A" },
              { label: "Subscribers", val: totalSubs, Icon: Users, color: "#6366F1" },
              { label: "Active deals", val: activeDeals, Icon: BarChart2, color: "#F59E0B" },
              { label: "Max subs", val: business.max_subscribers, Icon: TrendingUp, color: "#7C3AED" },
            ].map(({ label, val, Icon, color }) => (
              <div key={label} className="text-center py-3 rounded-xl" style={{ background: "#F9FAFB" }}>
                <Icon size={14} color={color} className="mx-auto mb-1" />
                <p className="font-medium text-gray-900" style={{ fontSize: "clamp(14px,3vw,18px)" }}>{val}</p>
                <p className="text-gray-400" style={{ fontSize: 9 }}>{label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="flex border-b" style={{ borderColor: "#F0F0F0", marginLeft: -16, marginRight: -16, paddingLeft: 16 }}>
            {tabs.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
                className="px-3 py-2.5 text-xs font-medium transition-colors border-b-2 flex-shrink-0"
                style={{
                  borderBottomColor: activeTab === tab.key ? "#6366F1" : "transparent",
                  color: activeTab === tab.key ? "#6366F1" : "#9CA3AF",
                  background: "none", cursor: "pointer", border: "none",
                  borderBottom: `2px solid ${activeTab === tab.key ? "#6366F1" : "transparent"}`,
                }}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab content */}
      <div className="px-4 py-4 max-w-4xl mx-auto">

        {activeTab === "overview" && (
          <div>
            {!business.verified && (
              <div className="flex items-center gap-3 p-3 rounded-xl mb-4" style={{ background: "#FEF3C7", border: "1px solid #FDE68A" }}>
                <AlertTriangle size={18} color="#D97706" className="flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium" style={{ color: "#92400E" }}>Verify to start earning</p>
                  <p className="text-xs" style={{ color: "#B45309" }}>Upload documents to unlock subscription earnings</p>
                </div>
                <button onClick={() => setActiveTab("verify")} className="flex-shrink-0 text-white text-xs font-medium px-3 py-1.5 rounded-lg" style={{ background: "#D97706", border: "none", cursor: "pointer" }}>
                  Verify
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mb-3">
              <p className="font-medium text-gray-900" style={{ fontSize: "clamp(14px,2.5vw,16px)" }}>Your deals</p>
              <button onClick={() => navigate("/business/create-deal")} className="btn-primary flex items-center gap-1.5" style={{ padding: "7px 14px", fontSize: 12 }}>
                <Plus size={13} /> New deal
              </button>
            </div>

            {deals.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-xl border" style={{ border: "1px solid #F0F0F0" }}>
                <p className="text-3xl mb-3">🎯</p>
                <p className="text-sm font-medium text-gray-900 mb-1">No deals yet</p>
                <p className="text-xs text-gray-400 mb-4">Create your first subscription deal</p>
                <button onClick={() => navigate("/business/create-deal")} className="btn-primary text-xs">Create first deal</button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {deals.map(deal => (
                  <div key={deal.id} className="bg-white rounded-xl p-4" style={{ border: "1px solid #F0F0F0" }}>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 mb-0.5 truncate" style={{ fontSize: "clamp(13px,2vw,15px)" }}>{deal.title}</p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium" style={{ fontSize: 13, color: "#6366F1" }}>£{deal.price}/mo</span>
                          <span className="text-xs text-gray-400">{deal.cap}x visits/mo</span>
                        </div>
                      </div>
                      <span className="flex-shrink-0 text-xs px-2 py-1 rounded-full" style={{
                        background: deal.status === "active" ? "#F0FDF4" : "#F9FAFB",
                        color: deal.status === "active" ? "#16A34A" : "#6B7280",
                        border: `1px solid ${deal.status === "active" ? "#BBF7D0" : "#E5E7EB"}`,
                      }}>
                        {deal.status === "active" ? "Active" : "Paused"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "Subscribers", val: `${deal.current_subscribers}/${deal.max_subscribers}` },
                        { label: "Revenue/mo", val: `£${Math.round(deal.price * deal.current_subscribers)}` },
                        { label: "Margin", val: `${fmt(deal.margin_pct)}%` },
                      ].map(({ label, val }) => (
                        <div key={label} className="text-center py-2 rounded-lg" style={{ background: "#F9FAFB" }}>
                          <p className="font-medium text-gray-900 text-xs">{val}</p>
                          <p className="text-gray-400" style={{ fontSize: 9 }}>{label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "deals" && (
          <div>
            <div className="flex justify-end mb-4">
              <button onClick={() => navigate("/business/create-deal")} className="btn-primary flex items-center gap-1.5 text-xs">
                <Plus size={13} /> Create deal
              </button>
            </div>
            {deals.length === 0
              ? <div className="text-center py-10 text-gray-400 text-sm">No deals yet</div>
              : <div className="flex flex-col gap-3">
                  {deals.map(deal => (
                    <div key={deal.id} className="bg-white rounded-xl p-4" style={{ border: "1px solid #F0F0F0" }}>
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium text-gray-900 text-sm flex-1 mr-2">{deal.title}</p>
                        <button className="text-xs flex-shrink-0" style={{ color: "#6366F1", background: "none", border: "none", cursor: "pointer" }}>Edit</button>
                      </div>
                      <p className="text-xs text-gray-400 mb-3">£{deal.price}/mo · {deal.cap} visits/month</p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { label: "Subscribers", val: `${deal.current_subscribers}/${deal.max_subscribers}` },
                          { label: "Monthly revenue", val: `£${Math.round(deal.price * deal.current_subscribers)}` },
                          { label: "Profit/sub", val: `£${fmt(deal.profit_per_user)}` },
                          { label: "Margin", val: `${fmt(deal.margin_pct)}%` },
                        ].map(({ label, val }) => (
                          <div key={label} className="text-center py-2 rounded-lg" style={{ background: "#F9FAFB" }}>
                            <p className="font-medium text-gray-900 text-xs">{val}</p>
                            <p className="text-gray-400" style={{ fontSize: 9 }}>{label}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>}
          </div>
        )}

        {activeTab === "verify" && (
          <div>
            {business.verified ? (
              <div className="text-center py-12">
                <CheckCircle size={48} color="#16A34A" className="mx-auto mb-4" />
                <p className="text-base font-medium text-gray-900 mb-2">Business verified!</p>
                <p className="text-sm text-gray-400">You can now earn from subscriptions and display your verified badge.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="bg-white rounded-xl p-4" style={{ border: "1px solid #F0F0F0" }}>
                  <p className="font-medium text-gray-900 mb-4 text-sm">Verification progress</p>
                  {[
                    { stage: "Stage 1", label: "Profile complete", done: true },
                    { stage: "Stage 2", label: "Documents uploaded", done: false },
                    { stage: "Stage 3", label: "Approved by Subhub", done: false },
                  ].map(({ stage, label, done }, i) => (
                    <div key={stage} className={`flex items-center gap-3 ${i < 2 ? "mb-4" : ""}`}>
                      <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: done ? "#F0FDF4" : "#F9FAFB", border: `2px solid ${done ? "#16A34A" : "#E5E7EB"}` }}>
                        {done ? <CheckCircle size={13} color="#16A34A" /> : <span className="text-xs text-gray-400">{i + 1}</span>}
                      </div>
                      <div>
                        <p className="text-xs text-gray-400">{stage}</p>
                        <p className="text-sm font-medium" style={{ color: done ? "#16A34A" : "#09090B" }}>{label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-xl p-4" style={{ border: "1px solid #F0F0F0" }}>
                  <p className="font-medium text-gray-900 mb-1 text-sm">Upload a document</p>
                  <p className="text-xs text-gray-400 mb-3">Upload any one of the following:</p>
                  {["Companies House number", "Business utility bill", "VAT registration certificate"].map(item => (
                    <div key={item} className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#6366F1" }} />
                      <p className="text-sm text-gray-600">{item}</p>
                    </div>
                  ))}
                  <div className="mt-4 border-2 border-dashed rounded-xl py-8 text-center cursor-pointer transition-colors hover:border-indigo-400"
                    style={{ borderColor: "#E5E7EB" }}>
                    <Upload size={22} color="#9CA3AF" className="mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-600 mb-1">Click to upload</p>
                    <p className="text-xs text-gray-400">PDF, JPG or PNG · max 10MB</p>
                  </div>
                  <button className="btn-primary w-full mt-3 text-sm">Submit for verification</button>
                </div>

                <div className="rounded-xl p-4" style={{ background: "#EEF2FF", border: "1px solid #C7D2FE" }}>
                  <p className="text-xs" style={{ color: "#4F46E5", lineHeight: 1.6 }}>⏱️ Usually approved within 24–48 hours. Once verified you'll earn from subscriptions and get a ✅ badge on your public profile.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}