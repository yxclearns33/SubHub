import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from '/utils/supabase/info';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Helper to set auth token in localStorage
export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('supabase_access_token', token);
  } else {
    localStorage.removeItem('supabase_access_token');
  }
};

// Helper to get current session
export const getSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    setAuthToken(session.access_token);
  }
  return session;
};

// Initialize auth state
export const initAuth = async () => {
  const session = await getSession();

  // Listen for auth changes
  supabase.auth.onAuthStateChange((_event, session) => {
    setAuthToken(session?.access_token || null);
  });

  return session;
};
