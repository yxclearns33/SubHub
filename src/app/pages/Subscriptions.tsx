import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { CheckCircle, Calendar, X, ChevronRight, Plus } from "lucide-react";
import { supabase } from "../utils/supabase";
import { useAuth } from "../utils/AuthContext";

export function SubscriptionsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [subs, setSubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    supabase.from("subscriptions").select("*").eq("user_id", user.id).eq("status", "active")
      .order("started_at", { ascending: false })
      .then(({ data }) => { setSubs(data ?? []); setLoading(false); });
  }, [user]);

  const handleCancel = async (subId: string) => {
    if (!confirm("Cancel this subscription? You'll keep access until the end of the month.")) return;
    setCancelling(subId);
    await supabase.from("subscriptions").update({ status: "cancelled" }).eq("id", subId);
    setSubs(prev => prev.filter(s => s.id !== subId));
    setCancelling(null);
  };

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh" }}>
      <div style={{ width: 28, height: 28, border: "3px solid #6366F1", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>
      <div style={{ background: "#fff", borderBottom: "1px solid #F0F0F0", padding: "16px 16px 0" }}>
        <h1 style={{ fontSize: 20, fontWeight: 500, color: "#09090B", margin: 0 }}>My Subscriptions</h1>
        <p style={{ fontSize: 13, color: "#9CA3AF", marginTop: 3, paddingBottom: 16 }}>
          {subs.length} active subscription{subs.length !== 1 ? "s" : ""}
        </p>
      </div>

      <div style={{ padding: 16 }}>
        {subs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0" }}>
            <p style={{ fontSize: 48, marginBottom: 16 }}>🎯</p>
            <p style={{ fontSize: 16, fontWeight: 500, color: "#09090B", marginBottom: 8 }}>No subscriptions yet</p>
            <p style={{ fontSize: 13, color: "#9CA3AF", marginBottom: 24 }}>Browse deals and start saving every month</p>
            <button onClick={() => navigate("/explore")}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 22px", borderRadius: 20, background: "#6366F1", color: "#fff", fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer" }}>
              <Plus size={14} /> Browse deals
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

            {/* Total */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ background: "#fff", borderRadius: 12, padding: 14, border: "1px solid #F0F0F0", textAlign: "center" as any }}>
                <p style={{ fontSize: 22, fontWeight: 600, color: "#6366F1", margin: 0 }}>{subs.length}</p>
                <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>Active plans</p>
              </div>
              <div style={{ background: "#fff", borderRadius: 12, padding: 14, border: "1px solid #F0F0F0", textAlign: "center" as any }}>
                <p style={{ fontSize: 22, fontWeight: 600, color: "#16A34A", margin: 0 }}>£{subs.reduce((a, s) => a + s.price, 0)}</p>
                <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>Per month</p>
              </div>
            </div>

            {subs.map(sub => (
              <div key={sub.id} style={{ background: "#fff", borderRadius: 14, border: "1px solid #F0F0F0", overflow: "hidden" }}>
                <div style={{ padding: 14 }}>
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 10 }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                        <CheckCircle size={14} color="#16A34A" />
                        <span style={{ fontSize: 11, color: "#16A34A", fontWeight: 500 }}>Active</span>
                      </div>
                      <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0, marginBottom: 2 }}>{sub.deal_title}</p>
                      <p style={{ fontSize: 12, color: "#9CA3AF", margin: 0 }}>{sub.business_name}</p>
                    </div>
                    <div style={{ textAlign: "right" as any }}>
                      <p style={{ fontSize: 16, fontWeight: 600, color: "#09090B", margin: 0 }}>£{sub.price}</p>
                      <p style={{ fontSize: 10, color: "#9CA3AF", margin: 0 }}>/month</p>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 0", borderTop: "1px solid #F0F0F0" }}>
                    <Calendar size={12} color="#9CA3AF" />
                    <span style={{ fontSize: 11, color: "#9CA3AF" }}>
                      Started {new Date(sub.started_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", borderTop: "1px solid #F0F0F0" }}>
                  <button onClick={() => navigate(`/deal/${sub.deal_id}`)}
                    style={{ flex: 1, padding: "11px", fontSize: 12, fontWeight: 500, color: "#6366F1", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                    View deal <ChevronRight size={13} />
                  </button>
                  <button onClick={() => handleCancel(sub.id)} disabled={cancelling === sub.id}
                    style={{ flex: 1, padding: "11px", fontSize: 12, color: "#EF4444", background: "none", border: "none", borderLeft: "1px solid #F0F0F0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                    <X size={13} /> {cancelling === sub.id ? "Cancelling..." : "Cancel"}
                  </button>
                </div>
              </div>
            ))}

            <button onClick={() => navigate("/explore")}
              style={{ width: "100%", padding: "12px", borderRadius: 14, background: "#EEF2FF", color: "#4F46E5", fontSize: 13, fontWeight: 500, border: "1px solid #C7D2FE", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
              <Plus size={14} /> Add another subscription
            </button>
          </div>
        )}
      </div>
    </div>
  );
}