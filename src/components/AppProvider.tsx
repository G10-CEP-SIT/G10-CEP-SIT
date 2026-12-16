"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Locale } from "@/data/nasu-catalog";
import type { SystemNotification } from "@/lib/store";

export interface UserSession {
  familyId: string;
  memberId: string;
  memberName: string;
}

interface AppContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  session: UserSession | null;
  sessionReady: boolean;
  setSession: (s: UserSession | null) => void;
  notifications: SystemNotification[];
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  markNotificationsRead: () => Promise<void>;
  latestToast: SystemNotification | null;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [session, setSessionState] = useState<UserSession | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [latestToast, setLatestToast] = useState<SystemNotification | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedRef = useRef(false);

  // Sync locale and active family session from URL / localStorage
  useEffect(() => {
    try {
      const savedSession = window.localStorage.getItem("nasu-session");
      if (savedSession) {
        const parsed = JSON.parse(savedSession) as UserSession;
        if (parsed?.familyId && parsed?.memberId) {
          setSessionState(parsed);
        }
      }

      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang");
      if (qLang === "ja" || qLang === "en") {
        setLocaleState(qLang);
        document.documentElement.lang = qLang;
        window.localStorage.setItem("nasu-locale", qLang);
        return;
      }
      const saved = window.localStorage.getItem("nasu-locale");
      if (saved === "ja" || saved === "en") {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    } finally {
      setSessionReady(true);
    }
  }, []);

  const setSession = useCallback((next: UserSession | null) => {
    setSessionState(next);
    try {
      if (next) {
        window.localStorage.setItem("nasu-session", JSON.stringify(next));
      } else {
        window.localStorage.removeItem("nasu-session");
      }
    } catch {
      // ignore
    }
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem("nasu-locale", loc);
      document.documentElement.lang = loc;
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === "en" ? "ja" : "en");
  }, [locale, setLocale]);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data.ok) return;

      const list: SystemNotification[] = data.notifications ?? [];
      setNotifications(list);
      setUnreadCount(Number(data.unreadCount ?? 0));

      if (!initializedRef.current) {
        list.forEach((n) => seenIdsRef.current.add(n.id));
        initializedRef.current = true;
      } else {
        const newestUnseen = list.find(
          (n) => !n.read && !seenIdsRef.current.has(n.id)
        );
        list.forEach((n) => seenIdsRef.current.add(n.id));
        if (newestUnseen) {
          setLatestToast(newestUnseen);
        }
      }
    } catch {
      // silent poll failure
    }
  }, []);

  const markNotificationsRead = useCallback(async () => {
    try {
      await fetch("/api/notifications", { method: "POST" });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // ignore
    }
  }, []);

  const dismissToast = useCallback(() => setLatestToast(null), []);

  useEffect(() => {
    refreshNotifications();
    const timer = setInterval(refreshNotifications, 3000);
    return () => clearInterval(timer);
  }, [refreshNotifications]);

  // Auto-hide toast after 7 seconds
  useEffect(() => {
    if (!latestToast) return;
    const t = setTimeout(() => setLatestToast(null), 7000);
    return () => clearTimeout(t);
  }, [latestToast]);

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        session,
        sessionReady,
        setSession,
        notifications,
        unreadCount,
        refreshNotifications,
        markNotificationsRead,
        latestToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
