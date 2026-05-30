import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { Search, Bell, Building2, ChevronDown, LogOut, User, Settings, MapPin, CheckCircle, AlertTriangle, Plus, BarChart2, DollarSign } from "lucide-react";
import { useAuth } from "../utils/AuthContext";
import { supabase } from "../utils/supabase";

export function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, profile, hasBusiness, signOut } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showBizDropdown, setShowBizDropdown] = useState(false);
  const [business, setBusiness] = useState<any>(null);

  const hideNav = ["/login", "/onboarding", "/business/onboarding", "/role-select", "/setup-profile"].includes(location.pathname);

  useEffect(() => {
    if (hasBusiness && isLoggedIn) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (!user) return;
        supabase.from("business_profiles").select("name,verified,photo_url")
          .eq("user_id", user.id).single()
          .then(({ data }) => { if (data) setBusiness(data); });
      });
    } else {
      setBusiness(null);
    }
  }, [hasBusiness, isLoggedIn]);

  if (hideNav) return null;

  const handleSignOut = async () => {
    setShowDropdown(false);
    setShowBizDropdown(false);
    await signOut();
    window.location.href = "/";
  };

  const close = () => { setShowDropdown(false); setShowBizDropdown(false); };

  return (
    <>
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "#fff", borderBottom: "1px solid #F0F0F0" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 16px", height: 52, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>

          {/* Logo */}
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 7, textDecoration: "none", flexShrink: 0 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "#6366F1", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>S</span>
            </div>
            <span style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.02em", color: "#09090B" }}>
              Sub<span style={{ color: "#6366F1" }}>Hub</span>
            </span>
          </Link>

          {/* Search bar */}
          <div onClick={() => navigate("/explore")} style={{ flex: 1, maxWidth: 400, display: "flex", alignItems: "center", gap: 8, background: "#F5F5F5", borderRadius: 24, padding: "7px 14px", cursor: "pointer", border: "1.5px solid transparent", transition: "border-color 0.2s" }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = "#C7D2FE"}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = "transparent"}>
            <Search size={13} color="#9CA3AF" />
<span style={{ fontSize: 12, color: "#9CA3AF", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Search deals near you...</span>            <div style={{ display: "flex", alignItems: "center", gap: 3, paddingLeft: 8, borderLeft: "1px solid #E5E7EB" }}>
              <MapPin size={10} color="#6366F1" />
              <span style={{ fontSize: 11, color: "#6366F1", fontWeight: 500 }}>London</span>
            </div>
          </div>

          {/* Right actions */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>

            {/* Business dropdown */}
            {isLoggedIn && (
              <div style={{ position: "relative" }}>
                <button onClick={() => { setShowBizDropdown(!showBizDropdown); setShowDropdown(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "6px 12px", borderRadius: 99, background: hasBusiness ? "#EEF2FF" : "#F5F5F5", border: hasBusiness ? "1px solid #C7D2FE" : "1px solid #E5E7EB", color: hasBusiness ? "#4F46E5" : "#374151", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>
                  <Building2 size={12} />
                  {hasBusiness && business
                    ? <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        {business.name.length > 14 ? business.name.slice(0, 14) + "…" : business.name}
                        {business.verified ? <CheckCircle size={11} color="#16A34A" /> : <AlertTriangle size={11} color="#D97706" />}
                      </span>
                    : "For businesses"}
                  <ChevronDown size={11} />
                </button>

                {showBizDropdown && (
                  <div style={{ position: "absolute", right: 0, top: "calc(100% + 6px)", background: "#fff", borderRadius: 12, border: "1px solid #F0F0F0", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", minWidth: 200, zIndex: 100, overflow: "hidden" }}>
                    {hasBusiness && business ? (
                      <>
                        <div style={{ padding: "10px 14px", borderBottom: "1px solid #F0F0F0" }}>
                          <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{business.name}</p>
                          <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
                            {business.verified
                              ? <span style={{ fontSize: 11, color: "#16A34A", display: "flex", alignItems: "center", gap: 3 }}><CheckCircle size={10} /> Verified</span>
                              : <span style={{ fontSize: 11, color: "#D97706", display: "flex", alignItems: "center", gap: 3 }}><AlertTriangle size={10} /> Needs verification</span>}
                          </div>
                        </div>
                        {[
                          { label: "Dashboard", Icon: BarChart2, path: "/business" },
                          { label: "View earnings", Icon: DollarSign, path: "/earnings" },
                          { label: "Create deal", Icon: Plus, path: "/business/create-deal" },
                        ].map(({ label, Icon, path }) => (
                          <button key={label} onClick={() => { navigate(path); close(); }}
                            style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", fontSize: 13, background: "none", border: "none", cursor: "pointer", color: "#09090B", textAlign: "left" }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                            <Icon size={14} color="#9CA3AF" /> {label}
                          </button>
                        ))}
                        {!business.verified && (
                          <div style={{ borderTop: "1px solid #F0F0F0" }}>
                            <button onClick={() => { navigate("/business"); close(); }}
                              style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", fontSize: 12, background: "none", border: "none", cursor: "pointer", color: "#D97706", textAlign: "left" }}
                              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#FFFBEB"}
                              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                              <AlertTriangle size={13} /> Verify business
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <button onClick={() => { navigate("/business/onboarding"); close(); }}
                        style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", fontSize: 13, background: "none", border: "none", cursor: "pointer", color: "#09090B", textAlign: "left" }}
                        onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                        onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                        <Building2 size={14} color="#6366F1" /> Set up your business
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Not logged in */}
            {!isLoggedIn && (
              <>
                <button onClick={() => navigate("/business/onboarding")}
                  style={{ padding: "6px 12px", borderRadius: 99, background: "transparent", border: "1px solid #E5E7EB", color: "#374151", fontSize: 12, cursor: "pointer" }}>
                  For businesses
                </button>
                <button onClick={() => navigate("/login")}
                  style={{ padding: "7px 18px", borderRadius: 99, background: "#6366F1", color: "#fff", fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer" }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#4F46E5"}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "#6366F1"}>
                  Sign in
                </button>
              </>
            )}

            {/* Logged in */}
            {isLoggedIn && (
              <>
                <button style={{ width: 32, height: 32, borderRadius: "50%", background: "#F5F5F5", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
                  <Bell size={15} color="#374151" />
                  <span style={{ position: "absolute", top: 7, right: 7, width: 5, height: 5, borderRadius: "50%", background: "#EF4444", border: "1.5px solid #fff" }} />
                </button>

                <div style={{ position: "relative" }}>
                  <button onClick={() => { setShowDropdown(!showDropdown); setShowBizDropdown(false); }}
                    style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6366F1,#8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 600, border: "2px solid #EEF2FF", cursor: "pointer" }}>
                    {profile?.name?.[0]?.toUpperCase() ?? "U"}
                  </button>

                  {showDropdown && (
                    <div style={{ position: "absolute", right: 0, top: "calc(100% + 6px)", background: "#fff", borderRadius: 12, border: "1px solid #F0F0F0", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", minWidth: 200, zIndex: 100, overflow: "hidden" }}>
                      <div style={{ padding: "12px 14px", borderBottom: "1px solid #F0F0F0" }}>
                        <p style={{ fontSize: 13, fontWeight: 500, color: "#09090B", margin: 0 }}>{profile?.name ?? "User"}</p>
                        <p style={{ fontSize: 11, color: "#9CA3AF", marginTop: 2 }}>{profile?.email ?? ""}</p>
                      </div>
                      {[
                        { label: "My Profile", Icon: User, path: "/profile" },
                        { label: "My Subscriptions", Icon: Bell, path: "/subscriptions" },
                        { label: "Earnings", Icon: DollarSign, path: "/earnings" },
                        { label: "Settings", Icon: Settings, path: "/settings" },
                      ].map(({ label, Icon, path }) => (
                        <button key={label} onClick={() => { navigate(path); close(); }}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", fontSize: 13, background: "none", border: "none", cursor: "pointer", color: "#09090B", textAlign: "left" }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#F9FAFB"}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                          <Icon size={14} color="#9CA3AF" /> {label}
                        </button>
                      ))}
                      <div style={{ borderTop: "1px solid #F0F0F0" }}>
                        <button onClick={handleSignOut}
                          style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", fontSize: 13, background: "none", border: "none", cursor: "pointer", color: "#EF4444", textAlign: "left" }}
                          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = "#FFF1F2"}
                          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = "none"}>
                          <LogOut size={14} /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </nav>

      {(showDropdown || showBizDropdown) && (
        <div style={{ position: "fixed", inset: 0, zIndex: 49 }} onClick={close} />
      )}
    </>
  );
}