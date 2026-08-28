import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

export type AppRole = "SUPER_ADMIN" | "WORKSPACE_ADMIN" | "AGENT";

export interface Profile {
  id: string;
  full_name: string | null;
  role: AppRole;
  workspace_id: string | null;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  created_at: string;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  workspace: Workspace | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName?: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  updateProfile: (patch: { full_name?: string; phone?: string | null; avatar_url?: string | null }) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  sendPasswordReset: (email?: string) => Promise<void>;
  clearError: () => void;
  /** Preview-only role override so demos can switch between roles. */
  demoRole: AppRole | null;
  setDemoRole: (role: AppRole | null) => void;
}

const DEMO_ROLE_KEY = "aiddybiz.demoRole";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function loadProfileAndWorkspace(
  userId: string,
): Promise<{ profile: Profile | null; workspace: Workspace | null }> {
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, role, workspace_id, phone, avatar_url")
    .eq("id", userId)
    .maybeSingle();

  let workspace: Workspace | null = null;
  if (profile?.workspace_id) {
    const { data: ws } = await supabase
      .from("workspaces")
      .select("id, name, created_at")
      .eq("id", profile.workspace_id)
      .maybeSingle();
    workspace = (ws as Workspace | null) ?? null;
  }
  return { profile: (profile as Profile | null) ?? null, workspace };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [demoRole, setDemoRoleState] = useState<AppRole | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(DEMO_ROLE_KEY) as AppRole | null;
    if (saved === "SUPER_ADMIN" || saved === "WORKSPACE_ADMIN" || saved === "AGENT") {
      setDemoRoleState(saved);
    }
  }, []);

  const setDemoRole = useCallback((role: AppRole | null) => {
    setDemoRoleState(role);
    if (typeof window !== "undefined") {
      if (role) window.localStorage.setItem(DEMO_ROLE_KEY, role);
      else window.localStorage.removeItem(DEMO_ROLE_KEY);
    }
  }, []);


  const hydrate = useCallback(async (nextSession: Session | null) => {
    setSession(nextSession);
    if (!nextSession?.user) {
      setProfile(null);
      setWorkspace(null);
      return;
    }
    const { profile: p, workspace: w } = await loadProfileAndWorkspace(nextSession.user.id);
    setProfile(p);
    setWorkspace(w);
  }, []);

  useEffect(() => {
    // Register listener first, then read initial session.
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      // Defer async work to avoid deadlocks inside the callback.
      setTimeout(() => {
        void hydrate(next);
      }, 0);
    });

    void supabase.auth.getSession().then(({ data }) => {
      void hydrate(data.session).finally(() => setIsLoading(false));
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [hydrate]);

  const signIn = async (email: string, password: string) => {
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (err) {
      setError(err.message);
      throw err;
    }
  };

  const signUp = async (email: string, password: string, fullName?: string) => {
    setError(null);
    const redirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/dashboard` : undefined;
    const { error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: fullName ? { full_name: fullName } : undefined,
        emailRedirectTo: redirectTo,
      },
    });
    if (err) {
      setError(err.message);
      throw err;
    }
  };

  const signInWithGoogle = async () => {
    setError(null);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: typeof window !== "undefined" ? window.location.origin : undefined,
    });
    if (result.error) {
      const msg = result.error instanceof Error ? result.error.message : String(result.error);
      setError(msg);
      throw result.error;
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setWorkspace(null);
    setSession(null);
  };

  const refresh = async () => {
    if (!session?.user) return;
    const { profile: p, workspace: w } = await loadProfileAndWorkspace(session.user.id);
    setProfile(p);
    setWorkspace(w);
  };

  const updateProfile = async (patch: { full_name?: string; phone?: string | null; avatar_url?: string | null }) => {
    if (!session?.user) throw new Error("Not signed in");
    const { data, error: err } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", session.user.id)
      .select("id, full_name, role, workspace_id, phone, avatar_url")
      .single();
    if (err) throw err;
    setProfile(data as Profile);
  };

  const updatePassword = async (newPassword: string) => {
    const { error: err } = await supabase.auth.updateUser({ password: newPassword });
    if (err) throw err;
  };

  const sendPasswordReset = async (email?: string) => {
    const target = email ?? session?.user?.email;
    if (!target) throw new Error("Email required");
    const redirectTo = typeof window !== "undefined" ? `${window.location.origin}/auth` : undefined;
    const { error: err } = await supabase.auth.resetPasswordForEmail(target, { redirectTo });
    if (err) throw err;
  };

  const effectiveProfile = useMemo<Profile | null>(() => {
    if (!demoRole) return profile;
    if (profile) return { ...profile, role: demoRole };
    return {
      id: session?.user?.id ?? "demo-user",
      full_name: "Demo User",
      role: demoRole,
      workspace_id: null,
    };
  }, [profile, demoRole, session?.user?.id]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      profile: effectiveProfile,
      workspace,
      isLoading,
      isAuthenticated: !!session,
      error,
      signIn,
      signUp,
      signInWithGoogle,
      signOut,
      refresh,
      updateProfile,
      updatePassword,
      sendPasswordReset,
      clearError: () => setError(null),
      demoRole,
      setDemoRole,
    }),
    [session, effectiveProfile, workspace, isLoading, error, demoRole, setDemoRole],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
