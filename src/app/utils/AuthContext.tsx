import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "./supabase";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  referral_code: string | null;
  location: string | null;
  interests: string[] | null;
  role: "customer" | "business" | null;
  profile_complete: boolean;
  created_at: string;
}

export interface BusinessProfile {
  id: string;
  user_id: string;
  name: string;
  address: string;
  phone: string;
  photo_url: string;
  lat: number | null;
  lng: number | null;
  google_rating: number | null;
  google_total_ratings: number | null;
  type: string;
  verified: boolean;
  open_days: string[];
  open_from: number;
  open_to: number;
  max_subscribers: number;
  platform_fee: number;
  status: string;
  created_at: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  businessProfile: BusinessProfile | null;
  loading: boolean;
  isLoggedIn: boolean;
  hasBusiness: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshBusiness: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  businessProfile: null,
  loading: true,
  isLoggedIn: false,
  hasBusiness: false,
  signOut: async () => {},
  refreshProfile: async () => {},
  refreshBusiness: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [businessProfile, setBusinessProfile] = useState<BusinessProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId: string) => {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (data) setProfile(data);
    } catch (e) {
      console.error("fetchProfile:", e);
    }
  };

  const fetchBusiness = async (userId: string) => {
    try {
      const { data } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();
      setBusinessProfile(data ?? null);
    } catch {
      setBusinessProfile(null);
    }
  };

  const refreshProfile = async () => {
    if (user) await fetchProfile(user.id);
  };

  const refreshBusiness = async () => {
    if (user) await fetchBusiness(user.id);
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.error("signOut:", e);
    } finally {
      setUser(null);
      setProfile(null);
      setBusinessProfile(null);
      window.location.href = "/";
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        Promise.all([fetchProfile(u.id), fetchBusiness(u.id)])
          .finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        const u = session?.user ?? null;
        setUser(u);
        if (u) {
          await Promise.all([fetchProfile(u.id), fetchBusiness(u.id)]);
        } else {
          setProfile(null);
          setBusinessProfile(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      businessProfile,
      loading,
      isLoggedIn: !!user,
      hasBusiness: !!businessProfile,
      signOut,
      refreshProfile,
      refreshBusiness,
    }}>
      {children}
    </AuthContext.Provider>
  );
}