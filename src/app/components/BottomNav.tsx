import { Link, useLocation } from "react-router";
import { Home, Search, CreditCard, DollarSign, User } from "lucide-react";
import { useAuth } from "../utils/AuthContext";

const NAV_ITEMS = [
  { path: "/", label: "Home", Icon: Home },
  { path: "/explore", label: "Explore", Icon: Search },
  { path: "/subscriptions", label: "My Subs", Icon: CreditCard },
  { path: "/earnings", label: "Earnings", Icon: DollarSign },
  { path: "/profile", label: "Profile", Icon: User },
];

const HIDE_ON = [
  "/login", "/onboarding", "/business/onboarding",
  "/role-select", "/setup-profile",
];

export function BottomNav() {
  const location = useLocation();
  const { isLoggedIn } = useAuth();

  if (HIDE_ON.includes(location.pathname)) return null;

  return (
    <>
      {/* Spacer so page content isn't hidden behind nav */}
      <div style={{ height: 64 }} />

      <nav style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        background: "#fff",
        borderTop: "1px solid #F0F0F0",
        boxShadow: "0 -2px 16px rgba(0,0,0,0.06)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}>
        <div style={{
          display: "flex",
          alignItems: "stretch",
          height: 56,
          maxWidth: 768,
          margin: "0 auto",
        }}>
          {NAV_ITEMS.map(({ path, label, Icon }) => {
            const active = location.pathname === path;
            const locked = !isLoggedIn && ["/subscriptions", "/earnings", "/profile"].includes(path);

            return (
              <Link
                key={path}
                to={locked ? "/login" : path}
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 3,
                  textDecoration: "none",
                  position: "relative",
                  borderTop: active ? "2px solid #6366F1" : "2px solid transparent",
                  paddingTop: 6,
                  transition: "border-color 0.15s",
                }}>
                <Icon
                  size={20}
                  color={active ? "#6366F1" : "#9CA3AF"}
                  strokeWidth={active ? 2.5 : 1.5}
                />
                <span style={{
                  fontSize: 10,
                  fontWeight: active ? 600 : 400,
                  color: active ? "#6366F1" : "#9CA3AF",
                  letterSpacing: "-0.01em",
                }}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}