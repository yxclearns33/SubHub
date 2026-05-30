import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router";
import { ArrowLeft, CheckCircle, AlertTriangle, Info, TrendingUp, Link as LinkIcon } from "lucide-react";
import { CATEGORIES } from "../data/deals";
import { toast } from "sonner";
import { supabase } from "../utils/supabase";
import { useAuth } from "../utils/AuthContext";
import { GrouponImportModal } from "../components/GrouponImportModal";
import type { ParsedDeal } from "../utils/grouponParser";

function fmt(n: number) { return n.toFixed(2); }
function fmtInt(n: number) { return Math.round(n).toLocaleString(); }

function calcEco(price: number, cap: number, costPerVisit: number, usageRate: number, noShow: number, fee: number, subs: number) {
  const visits = cap * usageRate * (1 - noShow);
  const gross = price;
  const platFee = gross * (fee / 100);
  const net = gross - platFee;
  const cost = visits * costPerVisit;
  const profit = net - cost;
  const margin = net > 0 ? (profit / net) * 100 : 0;
  const risk: "low" | "medium" | "high" = profit < 0 ? "high" : margin < 20 ? "medium" : "low";
  return {
    visits, gross, platFee, net, cost, profit, margin, risk,
    totalProfit: profit * subs, totalNet: net * subs,
    totalCost: cost * subs, totalGross: gross * subs,
    totalPlatFee: platFee * subs,
  };
}

function Tip({ children, type = "info" }: { children: React.ReactNode; type?: "info" | "warn" | "danger" }) {
  const styles = {
    info: { bg: "#EEF2FF", border: "#C7D2FE", color: "#4F46E5", Icon: Info },
    warn: { bg: "#FEF3C7", border: "#FDE68A", color: "#92400E", Icon: AlertTriangle },
    danger: { bg: "#FEF2F2", border: "#FECACA", color: "#991B1B", Icon: AlertTriangle },
  }[type];
  return (
    <div style={{ display: "flex", gap: 8, padding: 12, borderRadius: 10, background: styles.bg, border: `1px solid ${styles.border}` }}>
      <styles.Icon size={14} color={styles.color} style={{ flexShrink: 0, marginTop: 1 }} />
      <p style={{ fontSize: 12, color: styles.color, lineHeight: 1.5, margin: 0 }}>{children}</p>
    </div>
  );
}

function Slider({ label, value, min, max, step, onChange, display, color = "#6366F1" }: {
  label: string; value: number; min: number; max: number; step: number;
  onChange: (v: number) => void; display?: string | number; color?: string;
}) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <label style={{ fontSize: 12, color: "#374151" }}>{label}</label>
        <span style={{ fontSize: 13, fontWeight: 500, color }}>{display ?? value}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        style={{ width: "100%", accentColor: color }} />
    </div>
  );
}

function FormCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0", padding: 18, marginBottom: 14 }}>
      <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", marginBottom: 16 }}>{title}</p>
      {children}
    </div>
  );
}

// Category options for the deal form — using display names not raw CATEGORIES
const DEAL_CATEGORIES = ["Food & Drink", "Fitness", "Beauty", "Events", "Automotive", "Luxury"];

export function CreateDealPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [done, setDone] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showImport, setShowImport] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [whatYouGet, setWhatYouGet] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(35);
  const [cap, setCap] = useState(3);
  const [costPerVisit, setCostPerVisit] = useState(8);
  const [usageRate, setUsageRate] = useState(0.7);
  const [noShow, setNoShow] = useState(0.15);
  const [platformFee, setPlatformFee] = useState(12);
  const [maxSubs, setMaxSubs] = useState(50);
  const [createdDeal, setCreatedDeal] = useState<any>(null);
  const [importedFrom, setImportedFrom] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("business_profiles").select("id,platform_fee")
      .eq("user_id", user.id).single()
      .then(({ data }) => {
        if (data) {
          setBusinessId(data.id);
          if (data.platform_fee) setPlatformFee(data.platform_fee);
        }
      });
  }, [user]);

  const handleGrouponImport = (parsed: ParsedDeal) => {
    if (parsed.title) setTitle(parsed.title);
    if (parsed.category) setCategory(parsed.category);
    if (parsed.whatYouGet) setWhatYouGet(parsed.whatYouGet);
    if (parsed.description) setDescription(parsed.description);
    if (parsed.suggestedMonthlyPrice) setPrice(parsed.suggestedMonthlyPrice);
    if (parsed.suggestedCap) setCap(parsed.suggestedCap);
    if (parsed.estimatedCostPerVisit) setCostPerVisit(parsed.estimatedCostPerVisit);
    setImportedFrom("Groupon");
    toast.success("Deal imported! Review and adjust before publishing.");
  };

  const eco = calcEco(price, cap, costPerVisit, usageRate, noShow, platformFee, maxSubs);

  const handleCreate = async () => {
    if (!title || !category || !whatYouGet) { toast.error("Please fill in all required fields"); return; }
    if (!businessId) { toast.error("No business profile found"); return; }
    setSaving(true);
    try {
      const { data, error } = await supabase.from("sub_deals").insert({
        business_id: businessId, title, category,
        what_you_get: whatYouGet, description, price, cap,
        cost_per_visit: costPerVisit, expected_usage_rate: usageRate,
        no_show_rate: noShow, platform_fee: platformFee,
        max_subscribers: maxSubs, current_subscribers: 0,
        profit_per_user: eco.profit, margin_pct: eco.margin,
        risk: eco.risk, status: "active",
      }).select().single();
      if (error) throw error;
      setCreatedDeal(data);
      toast.success("Deal created!");
      setDone(true);
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  if (done && createdDeal) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, background: "#F7F7F7" }}>
      <div style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#F0FDF4", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
          <CheckCircle size={28} color="#16A34A" />
        </div>
        <h1 style={{ fontSize: 24, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>Deal Created!</h1>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 24 }}>Your subscription deal is now live</p>
        <div style={{ background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #F0F0F0", marginBottom: 20, textAlign: "left" }}>
          <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", marginBottom: 12 }}>{createdDeal.title}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}>
            {[
              { label: "Price", val: `£${createdDeal.price}/mo`, color: "#6366F1" },
              { label: "Profit/sub", val: `£${fmt(createdDeal.profit_per_user)}`, color: createdDeal.profit_per_user >= 0 ? "#16A34A" : "#EF4444" },
              { label: "Margin", val: `${fmt(createdDeal.margin_pct)}%`, color: createdDeal.margin_pct >= 20 ? "#16A34A" : "#F59E0B" },
            ].map(({ label, val, color }) => (
              <div key={label} style={{ textAlign: "center", padding: 10, background: "#F9FAFB", borderRadius: 10 }}>
                <p style={{ fontSize: 11, color: "#9CA3AF", marginBottom: 3 }}>{label}</p>
                <p style={{ fontSize: 13, fontWeight: 600, color }}>{val}</p>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <button onClick={() => navigate("/business")}
            style={{ padding: "11px", borderRadius: 12, background: "#6366F1", color: "#fff", fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer" }}>
            View Dashboard
          </button>
          <button onClick={() => { setDone(false); setTitle(""); setCategory(""); setWhatYouGet(""); setDescription(""); setImportedFrom(null); }}
            style={{ padding: "11px", borderRadius: 12, background: "#F5F5F5", color: "#374151", fontSize: 13, border: "none", cursor: "pointer" }}>
            Create Another Deal
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {showImport && (
        <GrouponImportModal onImport={handleGrouponImport} onClose={() => setShowImport(false)} />
      )}

      <div style={{ background: "#F7F7F7", minHeight: "100vh", paddingBottom: 80 }}>

        {/* Header */}
        <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", position: "sticky", top: 52, zIndex: 10 }}>
          <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 16px", height: 50, display: "flex", alignItems: "center", gap: 12 }}>
            <Link to="/business">
              <button style={{ width: 32, height: 32, borderRadius: 8, background: "#F5F5F5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ArrowLeft size={16} color="#374151" />
              </button>
            </Link>
            <p style={{ fontSize: 15, fontWeight: 500, color: "#09090B", margin: 0 }}>Create Subscription Deal</p>
          </div>
        </div>

        <div style={{ maxWidth: 1000, margin: "0 auto", padding: 16 }}>

          {/* Groupon import banner */}
          <div style={{ marginBottom: 16 }}>
            <button onClick={() => setShowImport(true)}
              style={{ width: "100%", padding: "14px 18px", borderRadius: 14, background: "linear-gradient(135deg,#EEF2FF,#F5F3FF)", border: "1.5px dashed #C7D2FE", cursor: "pointer", display: "flex", alignItems: "center", gap: 14 }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "#6366F1"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "#C7D2FE"}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: "#6366F1", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <LinkIcon size={18} color="#fff" />
              </div>
              <div style={{ textAlign: "left", flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: "#3730A3", margin: 0, marginBottom: 2 }}>Import from Groupon</p>
                <p style={{ fontSize: 11, color: "#6366F1", margin: 0 }}>Paste your listing — we'll auto-fill the form and suggest a monthly price</p>
              </div>
              {importedFrom && (
                <span style={{ fontSize: 11, color: "#16A34A", background: "#F0FDF4", padding: "3px 10px", borderRadius: 99, border: "1px solid #BBF7D0", flexShrink: 0 }}>
                  ✓ Imported
                </span>
              )}
            </button>
          </div>

          <style>{`@media(min-width:768px){.cdg{grid-template-columns:1fr 1fr!important;align-items:start;}}`}</style>
          <div className="cdg" style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }}>

            {/* LEFT */}
            <div>
              <FormCard title="Deal details">
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#374151", marginBottom: 6 }}>Deal title *</label>
                    <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Wing House Monthly Pass"
                      style={{ width: "100%", border: "1px solid #E5E7EB", borderRadius: 10, padding: "9px 14px", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                      onFocus={e => (e.currentTarget as HTMLElement).style.borderColor = "#6366F1"}
                      onBlur={e => (e.currentTarget as HTMLElement).style.borderColor = "#E5E7EB"} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#374151", marginBottom: 6 }}>Category *</label>
                    <select value={category} onChange={e => setCategory(e.target.value)}
                      style={{ width: "100%", border: "1px solid #E5E7EB", borderRadius: 10, padding: "9px 14px", fontSize: 13, outline: "none", background: "#fff", boxSizing: "border-box" }}>
                      <option value="">Select category</option>
                      {DEAL_CATEGORIES.map((cat: string) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#374151", marginBottom: 6 }}>What subscribers get *</label>
                    <input value={whatYouGet} onChange={e => setWhatYouGet(e.target.value)} placeholder="e.g. 3 wing portions per month"
                      style={{ width: "100%", border: "1px solid #E5E7EB", borderRadius: 10, padding: "9px 14px", fontSize: 13, outline: "none", boxSizing: "border-box" }}
                      onFocus={e => (e.currentTarget as HTMLElement).style.borderColor = "#6366F1"}
                      onBlur={e => (e.currentTarget as HTMLElement).style.borderColor = "#E5E7EB"} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 12, color: "#374151", marginBottom: 6 }}>Description</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your deal..." rows={3}
                      style={{ width: "100%", border: "1px solid #E5E7EB", borderRadius: 10, padding: "9px 14px", fontSize: 13, outline: "none", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }}
                      onFocus={e => (e.currentTarget as HTMLElement).style.borderColor = "#6366F1"}
                      onBlur={e => (e.currentTarget as HTMLElement).style.borderColor = "#E5E7EB"} />
                  </div>
                </div>
              </FormCard>

              <FormCard title="Pricing & cap">
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <Slider label="Monthly price" value={price} min={5} max={250} step={1} onChange={setPrice} display={`£${price}/mo`} />
                  <Slider label="Visit cap per month" value={cap} min={1} max={20} step={1} onChange={setCap} display={`${cap}x`} />
                  <Slider label="Max subscribers" value={maxSubs} min={10} max={500} step={5} onChange={setMaxSubs} display={maxSubs} />
                </div>
              </FormCard>

              <FormCard title="Cost inputs">
                <p style={{ fontSize: 12, color: "#9CA3AF", marginBottom: 14 }}>Adjust per deal to get an accurate profit estimate.</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <Slider label="Cost per visit (£)" value={costPerVisit} min={0} max={100} step={0.5} onChange={setCostPerVisit} display={`£${costPerVisit.toFixed(2)}`} color="#EF4444" />
                  <Slider label="Expected usage rate" value={usageRate * 100} min={30} max={100} step={5} onChange={(v: number) => setUsageRate(v / 100)} display={`${Math.round(usageRate * 100)}%`} />
                  <Slider label="No-show rate" value={noShow * 100} min={0} max={40} step={5} onChange={(v: number) => setNoShow(v / 100)} display={`${Math.round(noShow * 100)}%`} />
                  <Slider label="Platform fee" value={platformFee} min={5} max={25} step={1} onChange={setPlatformFee} display={`${platformFee}%`} />
                </div>
              </FormCard>
            </div>

            {/* RIGHT — Live calculator */}
            <div>
              <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0", padding: 18, position: "sticky", top: 110 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                  <TrendingUp size={15} color="#6366F1" />
                  <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0 }}>Live Profit Calculator</p>
                </div>

                <div style={{ background: "#F9FAFB", borderRadius: 12, padding: 14, marginBottom: 12 }}>
                  <p style={{ fontSize: 10, fontWeight: 500, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Per subscriber / month</p>
                  {[
                    ["Subscription price", `£${fmt(eco.gross)}`, "#374151"],
                    [`Platform fee (${platformFee}%)`, `-£${fmt(eco.platFee)}`, "#9CA3AF"],
                    ["Net revenue", `£${fmt(eco.net)}`, "#6366F1"],
                    [`Cost (${eco.visits.toFixed(1)} visits × £${costPerVisit.toFixed(2)})`, `-£${fmt(eco.cost)}`, "#EF4444"],
                  ].map(([l, v, c]) => (
                    <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: "#9CA3AF" }}>{l}</span>
                      <span style={{ fontSize: 11, fontWeight: 500, color: c }}>{v}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: 8, marginTop: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: "#09090B" }}>Profit/subscriber</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: eco.profit >= 0 ? "#16A34A" : "#EF4444" }}>
                        {eco.profit >= 0 ? "+" : ""}£{fmt(eco.profit)}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                      <span style={{ fontSize: 11, color: "#9CA3AF" }}>Margin</span>
                      <span style={{ fontSize: 11, fontWeight: 500, color: eco.margin >= 20 ? "#16A34A" : eco.margin >= 0 ? "#F59E0B" : "#EF4444" }}>
                        {fmt(eco.margin)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div style={{ background: "#F9FAFB", borderRadius: 12, padding: 14, marginBottom: 12 }}>
                  <p style={{ fontSize: 10, fontWeight: 500, color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Monthly at {maxSubs} subscribers</p>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                    {[
                      { label: "Gross", val: `£${fmtInt(eco.totalGross)}`, color: "#374151" },
                      { label: "Fees", val: `-£${fmtInt(eco.totalPlatFee)}`, color: "#9CA3AF" },
                      { label: "Net", val: `£${fmtInt(eco.totalNet)}`, color: "#6366F1" },
                      { label: "Costs", val: `-£${fmtInt(eco.totalCost)}`, color: "#EF4444" },
                    ].map(({ label, val, color }) => (
                      <div key={label} style={{ background: "#fff", borderRadius: 10, padding: 10, border: "1px solid #F0F0F0", textAlign: "center" }}>
                        <p style={{ fontSize: 10, color: "#9CA3AF", marginBottom: 2 }}>{label}</p>
                        <p style={{ fontSize: 13, fontWeight: 600, color }}>{val}</p>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderRadius: 10, padding: 12, border: `2px solid ${eco.totalProfit >= 0 ? "#86efac" : "#fca5a5"}`, background: eco.totalProfit >= 0 ? "#f0fdf4" : "#fef2f2" }}>
                    <p style={{ fontSize: 11, fontWeight: 500, color: eco.totalProfit >= 0 ? "#15803d" : "#b91c1c", marginBottom: 3 }}>Net Profit / Month</p>
                    <p style={{ fontSize: 22, fontWeight: 700, color: eco.totalProfit >= 0 ? "#16a34a" : "#dc2626", margin: 0 }}>
                      {eco.totalProfit >= 0 ? "+" : ""}£{fmtInt(eco.totalProfit)}
                    </p>
                    <p style={{ fontSize: 11, color: eco.totalProfit >= 0 ? "#15803d" : "#b91c1c", marginTop: 2 }}>
                      £{fmt(eco.profit)}/sub · {fmt(eco.margin)}% margin
                    </p>
                  </div>
                </div>

                {eco.risk === "high" && <Tip type="danger">This deal loses money. Raise the price or reduce costs.</Tip>}
                {eco.risk === "medium" && <Tip type="warn">Low margin ({fmt(eco.margin)}%). Small changes could cause a loss.</Tip>}
                {eco.risk === "low" && <Tip>Profitable at {fmt(eco.margin)}% margin. £{fmtInt(eco.totalProfit)}/month potential.</Tip>}

                <button onClick={handleCreate}
                  disabled={!title || !category || !whatYouGet || eco.risk === "high" || saving}
                  style={{ width: "100%", marginTop: 14, padding: "12px", borderRadius: 12, background: eco.risk === "high" ? "#E5E7EB" : eco.risk === "medium" ? "#D97706" : "#16A34A", color: eco.risk === "high" ? "#9CA3AF" : "#fff", fontSize: 14, fontWeight: 500, border: "none", cursor: eco.risk === "high" || !title || !category || !whatYouGet ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
                  {saving ? "Saving..." : eco.risk === "high" ? "Fix Pricing First" : eco.risk === "medium" ? "Launch (Low Margin)" : "Launch Deal →"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}