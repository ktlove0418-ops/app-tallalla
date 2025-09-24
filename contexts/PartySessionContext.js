// contexts/PartySessionContext.js
import React, { createContext, useContext, useMemo, useState, useCallback } from "react";

const PartySessionContext = createContext(null);

export function PartySessionProvider({ children }) {
  const [session, setSession] = useState({
    active: false,          // มี session อยู่ไหม
    minimized: false,       // หุบจออยู่ไหม
    type: null,             // 'chat' | 'ktv'
    id: null,               // room/chat id
    title: "",              // ชื่อห้อง
    muted: false,           // mute ไมค์ (เผื่อขยาย)
  });

  const startSession = useCallback(({ id, type, title }) => {
    setSession({
      active: true,
      minimized: false,
      type,
      id,
      title: title || (type === "chat" ? "ห้องแชท" : "ห้องคาราโอเกะ"),
      muted: false,
    });
  }, []);

  const minimize = useCallback(() => {
    setSession((s) => (s.active ? { ...s, minimized: true } : s));
  }, []);

  const restore = useCallback(() => {
    setSession((s) => (s.active ? { ...s, minimized: false } : s));
  }, []);

  const toggleMute = useCallback(() => {
    setSession((s) => (s.active ? { ...s, muted: !s.muted } : s));
  }, []);

  const endSession = useCallback(() => {
    setSession({
      active: false,
      minimized: false,
      type: null,
      id: null,
      title: "",
      muted: false,
    });
  }, []);

  const value = useMemo(
    () => ({ session, startSession, minimize, restore, toggleMute, endSession }),
    [session, startSession, minimize, restore, toggleMute, endSession]
  );

  return <PartySessionContext.Provider value={value}>{children}</PartySessionContext.Provider>;
}

export function usePartySession() {
  const ctx = useContext(PartySessionContext);
  if (!ctx) throw new Error("usePartySession must be used within PartySessionProvider");
  return ctx;
}
