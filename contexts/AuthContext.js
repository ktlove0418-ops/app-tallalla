// contexts/AuthContext.js
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const AuthContext = createContext({ user: null, loading: true, signOut: async () => {} });

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // โหลดสถานะจากเครื่อง (uid + authToken + userProfile)
  const loadSession = useCallback(async () => {
    try {
      const [uid, token, profileRaw] = await AsyncStorage.multiGet(["uid", "authToken", "userProfile"]);
      const hasSession = uid?.[1] && token?.[1];
      if (hasSession) {
        let profile = null;
        try { profile = JSON.parse(profileRaw?.[1] || "{}"); } catch {}
        setUser({ uid: uid[1], token: token[1], profile });
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // ให้ LoginScreen เรียกใช้ได้หลังล็อกอินสำเร็จ
  const refresh = useCallback(() => loadSession(), [loadSession]);

  // ออกจากระบบ: ลบคีย์สำคัญออก
  const signOut = useCallback(async () => {
    try {
      await AsyncStorage.multiRemove(["uid", "authToken", "userProfile", "authProvider"]);
    } finally {
      setUser(null);
    }
  }, []);

  useEffect(() => { loadSession(); }, [loadSession]);

  const value = useMemo(() => ({ user, loading, signOut, refresh }), [user, loading, signOut, refresh]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
