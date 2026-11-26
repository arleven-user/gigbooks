"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setAuthToken, setUnauthorizedHandler } from "@/lib/api";
import { HOLD_SECONDS } from "@/lib/constants";
import { KEYS, readJSON, writeJSON } from "@/lib/storage";
import type { PendingOrder, Role, User } from "@/lib/types";

interface Session {
  token: string;
  user: User;
}

interface StoreValue {
  /** true once the saved session has been read from the browser */
  ready: boolean;
  user: User | null;
  pending: PendingOrder | null;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, role: Role) => Promise<User>;
  logout: () => void;
  /** Replace the signed-in user's details (e.g. after a profile update). */
  updateUser: (user: User) => void;
  startCheckout: (eventId: string, seats: string[]) => void;
  clearPending: () => void;
  toast: (msg: string) => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [pending, setPending] = useState<PendingOrder | null>(null);
  const [toastState, setToastState] = useState<{ msg: string; key: number } | null>(null);

  const toast = useCallback((msg: string) => setToastState({ msg, key: Date.now() }), []);

  const applySession = useCallback((s: Session | null) => {
    setAuthToken(s?.token ?? null);
    setSession(s);
    writeJSON(KEYS.session, s);
  }, []);

  const commitPending = useCallback((p: PendingOrder | null) => {
    setPending(p);
    writeJSON(KEYS.pending, p, "session");
  }, []);

  const logout = useCallback(() => {
    applySession(null);
    commitPending(null);
  }, [applySession, commitPending]);

  // Restore the saved session, then confirm with the server that the token is still valid.
  useEffect(() => {
    const saved = readJSON<Session>(KEYS.session);
    if (saved?.token && saved.user) {
      setAuthToken(saved.token);
      setSession(saved);
      api
        .me()
        .then((user) => applySession({ token: saved.token, user }))
        .catch(() => {
          /* 401 is handled by the unauthorized handler; network errors keep the session */
        });
    }
    setPending(readJSON<PendingOrder>(KEYS.pending, "session"));
    setReady(true);
  }, [applySession]);

  // Expired or invalid token → sign out.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      toast("Your session expired. Please sign in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, [logout, toast]);

  useEffect(() => {
    if (!toastState) return;
    const t = setTimeout(() => setToastState(null), 2800);
    return () => clearTimeout(t);
  }, [toastState]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email, password);
      applySession(res);
      return res.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (name: string, email: string, password: string, role: Role) => {
      const res = await api.register({ name, email, password, role });
      applySession(res);
      return res.user;
    },
    [applySession]
  );

  const updateUser = useCallback(
    (u: User) => setSession((s) => {
      if (!s) return s;
      const next = { ...s, user: u };
      writeJSON(KEYS.session, next);
      return next;
    }),
    []
  );

  const startCheckout = useCallback(
    (eventId: string, seats: string[]) => commitPending({ eventId, seats, holdUntil: Date.now() + HOLD_SECONDS * 1000 }),
    [commitPending]
  );
  const clearPending = useCallback(() => commitPending(null), [commitPending]);

  const value = useMemo<StoreValue>(
    () => ({ ready, user: session?.user ?? null, pending, login, register, logout, updateUser, startCheckout, clearPending, toast }),
    [ready, session, pending, login, register, logout, updateUser, startCheckout, clearPending, toast]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      <div className={`toast ${toastState ? "show" : ""}`} role="status" aria-live="polite">
        {toastState?.msg}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
