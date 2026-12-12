import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { seedDB } from "./mock-data";
import type { DB, User } from "./types";

const KEY = "rentiq-db-v1";

interface Ctx {
  db: DB;
  ready: boolean;
  user: User | null;
  update: (fn: (d: DB) => DB) => void;
  login: (email: string, password: string, role: User["role"], remember: boolean) => User | string;
  logout: () => void;
  signup: (u: Omit<User, "id" | "avatar">) => User | string;
  reset: () => void;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => seedDB());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const session = sessionStorage.getItem(KEY + "-session");
      if (raw) {
        const parsed = JSON.parse(raw) as DB;
        if (!parsed.sessionUserId && session) parsed.sessionUserId = session;
        setDb(parsed);
      } else if (session) {
        setDb((d) => ({ ...d, sessionUserId: session }));
      }
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(db));
  }, [db, ready]);

  const update = useCallback((fn: (d: DB) => DB) => setDb((d) => fn(d)), []);

  const user = useMemo(() => db.users.find((u) => u.id === db.sessionUserId) ?? null, [db]);

  const login: Ctx["login"] = (email, password, role, remember) => {
    const u = db.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.password !== password) return "Incorrect email or password.";
    if (u.role !== role)
      return `This account is registered as a ${u.role === "owner" ? "Property Owner" : "Tenant"}.`;
    void remember;
    setDb((d) => ({ ...d, sessionUserId: u.id }));
    return u;
  };

  const logout = () => {
    sessionStorage.removeItem(KEY + "-session");
    setDb((d) => ({ ...d, sessionUserId: null }));
  };

  const signup: Ctx["signup"] = (data) => {
    if (db.users.some((x) => x.email.toLowerCase() === data.email.toLowerCase()))
      return "An account with this email already exists.";
    const u: User = { ...data, id: `u-${Date.now().toString(36)}` };
    setDb((d) => ({ ...d, users: [...d.users, u], sessionUserId: u.id }));
    return u;
  };

  const reset = () => setDb({ ...seedDB(), sessionUserId: db.sessionUserId });

  return (
    <AppContext.Provider value={{ db, ready, user, update, login, logout, signup, reset }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
