import { useState } from "react";
import { useNavigate } from "react-router";
import { Building2, CheckCircle, ChevronRight, CreditCard, Star, Settings, LogOut, Bell, Shield, DollarSign, Plus } from "lucide-react";
import { useAuth } from "../utils/AuthContext";

export function ProfilePage() {
  const navigate = useNavigate();
  const { user, profile, businessProfile, hasBusiness, signOut, isLoggedIn } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  if (!isLoggedIn) {
    navigate("/login");
    return null;
  }

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  const checklist = hasBusiness ? [
    { id: "profile", label: "Business profile created", done: true, action: () => navigate("/business") },
    { id: "verify", label: "Verify your business", done: businessProfile?.verified ?? false, action: () => navigate("/business") },
    { id: "deal", label: "Create your first deal", done: false, action: () => navigate("/business/create-deal") },
    { id: "payment", label: "Set up payment account", done: false, action: () => navigate("/earnings") },
  ] : [];

  const completedSteps = checklist.filter(c => c.done).length;

  return (
    <div style={{ background: "#F7F7F7", minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#4F46E5,#7C3AED)", padding: "28px 16px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: "2px solid rgba(255,255,255,0.3)" }}>
            <span style={{ fontSize: 24, color: "#fff", fontWeight: 700 }}>
              {profile?.name?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "U"}
            </span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 18, fontWeight: 500, color: "#fff", margin: 0 }}>{profile?.name ?? "Your Profile"}</p>
            <p style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginTop: 3 }}>{user?.email}</p>
            {hasBusiness && (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 6, padding: "3px 10px", borderRadius: 99, background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)" }}>
                <Building2 size={11} color="rgba(255,255,255,0.8)" />
                <span style={{ fontSize: 11, color: "rgba(255,255,255,0.8)" }}>{businessProfile?.name}</span>
              </div>
            )}
          </div>
          <button onClick={() => navigate("/settings")}
            style={{ width: 36, height: 36, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Settings size={16} color="#fff" />
          </button>
        </div>
      </div>

      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>

        {/* Business checklist */}
        {hasBusiness && (
          <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden" }}>
            <div style={{ padding: "14px 16px", borderBottom: "1px solid #F0F0F0" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ fontSize: 14, fontWeight: 500, color: "#09090B", margin: 0 }}>Business setup</p>
                  <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{completedSteps} of {checklist.length} completed</p>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: completedSteps === checklist.length ? "#F0FDF4" : "#EEF2FF" }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: completedSteps === checklist.length ? "#16A34A" : "#6366F1" }}>
                    {Math.round((completedSteps / checklist.length) * 100)}%
                  </span>
                </div>
              </div>
              <div style={{ marginTop: 10, height: 4, borderRadius: 99, background: "#F0F0F0", overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 99, background: "#6366F1", width: `${(completedSteps / checklist.length) * 100}%`, transition: "width 0.3s" }} />
              </div>
            </div>
            {checklist.map((item, i) => (
              <button key={item.id} onClick={item.action}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "none", border: "none", cursor: "pointer", borderBottom: i < checklist.length - 1 ? "1px solid #F0F0F0" : "none", textAlign: "left" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                <div style={{ width: 24, height: 24, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: item.done ? "#F0FDF4" : "#F9FAFB", border: `2px solid ${item.done ? "#16A34A" : "#E5E7EB"}` }}>
                  {item.done ? <CheckCircle size={13} color="#16A34A" /> : <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#E5E7EB", display: "block" }} />}
                </div>
                <span style={{ flex: 1, fontSize: 13, color: item.done ? "#9CA3AF" : "#09090B", textDecoration: item.done ? "line-through" : "none" }}>{item.label}</span>
                {!item.done && <ChevronRight size={14} color="#9CA3AF" />}
              </button>
            ))}
          </div>
        )}

        {/* Account links */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden" }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: "#9CA3AF", padding: "12px 16px 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Account</p>
          {[
            { label: "My Subscriptions", Icon: Star, path: "/subscriptions", color: "#F59E0B" },
            { label: "Earnings & Referrals", Icon: DollarSign, path: "/earnings", color: "#16A34A" },
            { label: "Notifications", Icon: Bell, path: "/settings", color: "#6366F1" },
            { label: "Payment Methods", Icon: CreditCard, path: "/payment-methods", color: "#374151" },
          ].map(({ label, Icon, path, color }, i) => (
            <button key={label} onClick={() => navigate(path)}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "none", border: "none", cursor: "pointer", borderTop: i === 0 ? "none" : "1px solid #F0F0F0", textAlign: "left" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "#F5F5F5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={16} color={color} />
              </div>
              <span style={{ flex: 1, fontSize: 13, color: "#09090B" }}>{label}</span>
              <ChevronRight size={14} color="#9CA3AF" />
            </button>
          ))}
        </div>

        {/* Business section */}
        <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #F0F0F0", overflow: "hidden" }}>
          <p style={{ fontSize: 12, fontWeight: 500, color: "#9CA3AF", padding: "12px 16px 8px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Business</p>
          {hasBusiness ? (
            <>
              <button onClick={() => navigate("/business")}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Building2 size={16} color="#6366F1" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, color: "#09090B", margin: 0 }}>Business Dashboard</p>
                  <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0, marginTop: 1 }}>{businessProfile?.name}</p>
                </div>
                {!businessProfile?.verified && (
                  <span style={{ fontSize: 10, color: "#D97706", background: "#FEF3C7", padding: "2px 8px", borderRadius: 99 }}>Unverified</span>
                )}
                <ChevronRight size={14} color="#9CA3AF" />
              </button>
              <button onClick={() => navigate("/business/create-deal")}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "none", border: "none", borderTop: "1px solid #F0F0F0", cursor: "pointer", textAlign: "left" }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "#F0FDF4", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Plus size={16} color="#16A34A" />
                </div>
                <span style={{ flex: 1, fontSize: 13, color: "#09090B" }}>Create a Deal</span>
                <ChevronRight size={14} color="#9CA3AF" />
              </button>
              {!businessProfile?.verified && (
                <button onClick={() => navigate("/business")}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "#FFFBEB", border: "none", borderTop: "1px solid #F0F0F0", cursor: "pointer", textAlign: "left" }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: "#FEF3C7", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Shield size={16} color="#D97706" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 13, color: "#92400E", fontWeight: 500, margin: 0 }}>Verify your business</p>
                    <p style={{ fontSize: 11, color: "#B45309", margin: 0, marginTop: 1 }}>Upload documents to unlock earnings</p>
                  </div>
                  <ChevronRight size={14} color="#D97706" />
                </button>
              )}
            </>
          ) : (
            <button onClick={() => navigate("/business/onboarding")}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "13px 16px", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "#EEF2FF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Building2 size={16} color="#6366F1" />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, color: "#09090B", margin: 0 }}>List your business</p>
                <p style={{ fontSize: 11, color: "#9CA3AF", margin: 0, marginTop: 1 }}>Earn from subscriptions</p>
              </div>
              <ChevronRight size={14} color="#9CA3AF" />
            </button>
          )}
        </div>

        {/* Sign out */}
        <button onClick={handleSignOut} disabled={signingOut}
          style={{ width: "100%", padding: "14px", borderRadius: 16, background: "#fff", border: "1px solid #FECACA", color: "#EF4444", fontSize: 13, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <LogOut size={16} />
          {signingOut ? "Signing out..." : "Sign out"}
        </button>

        <p style={{ textAlign: "center", fontSize: 11, color: "#9CA3AF", paddingBottom: 8 }}>SubHub v1.0 · Made with ❤️</p>
      </div>
    </div>
  );
}