// screens/LoginScreen.js
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { Feather, FontAwesome } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import PhoneLogin from "./PhoneLogin"; // modal OTP/เบอร์โทร
const bannerGif = require("../assets/img/banner_img.gif");

// ---------- (ออปชัน) โหลด Supabase ถ้ามีไฟล์ lib/supabase.js ----------
let supabase = null;
try {
  const mod = require("../lib/supabase");
  supabase = mod.supabase || mod.default || null;
} catch (e) {
  supabase = null; // ไม่มี lib/supabase ก็ทำงานแบบ local ได้
}

// ---- helper: สร้าง uid/authToken แบบง่าย ๆ (fallback local) ----
const rnd = () => Math.random().toString(36).slice(2);
const genUid = () => `u_${rnd()}${rnd()}`;
const genToken = () => `tkn_${rnd()}${Date.now()}`;

// ---- remote helpers (Supabase) ----
async function remoteBootstrapUser({ provider, display_name, avatar }) {
  if (!supabase) return null;

  // 1) มี session ไหม? ถ้าไม่มีก็ anonymous sign-in (ง่ายสุด/ไม่ต้องตั้งค่า OAuth ตอนนี้)
  let { data: userData } = await supabase.auth.getUser();
  if (!userData?.user) {
    const res = await supabase.auth.signInAnonymously();
    if (res.error) throw res.error;
    userData = (await supabase.auth.getUser()).data;
  }
  const user = userData.user;
  const uid = user.id;

  // 2) upsert โปรไฟล์
  const profilePayload = {
    id: uid,
    display_name: display_name || `Guest_${uid.slice(-5)}`,
    photo_url:
      avatar ||
      "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&auto=format&fit=crop",
  };

  // ตารางต้องตรงกับสคีมาที่ให้ไป: public.users(id, display_name, photo_url, ...)
  const upsertRes = await supabase.from("users").upsert(profilePayload).select().single();
  if (upsertRes.error) {
    // ถ้ามี RLS แต่ยังไม่ได้ policy อาจ error — แจ้งเตือนเบา ๆ แล้วไปต่อแบบ local ได้
    console.warn("users upsert error:", upsertRes.error.message);
  }

  // 3) ensure wallet (แนะนำให้มี RPC ชื่อ ensure_wallet ตามสคีมาที่ส่งให้ก่อนหน้า)
  try {
    await supabase.rpc("ensure_wallet", { p_user_id: uid });
  } catch (e) {
    // ถ้าไม่มี RPC ให้พยายาม insert wallets (ต้องมี policy insert)
    try {
      await supabase.from("wallets").insert({ user_id: uid }).single();
    } catch (e2) {
      console.warn("ensure wallet failed:", e2.message);
    }
  }

  // 4) เก็บบางอย่างลงเครื่อง (จะใช้ต่อในแอป)
  await AsyncStorage.multiSet([
    ["uid", uid],
    ["authProvider", provider || "anonymous"],
    ["authToken", genToken()], // token local ใช้แยกจาก supabase session
  ]);

  return uid;
}

export default function LoginScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [showPhoneLogin, setShowPhoneLogin] = useState(false);

  // ---- sign-in แบบผสม: พยายามใช้ remote ถ้ามี, ถ้าไม่ได้ค่อย fallback local ----
  const unifiedSignIn = async (provider, profileOverride = {}) => {
    try {
      // ถ้า supabase พร้อม → bootstrap ที่ remote (anonymous + upsert โปรไฟล์ + wallet)
      if (supabase) {
        const uidRemote = await remoteBootstrapUser({
          provider,
          display_name: profileOverride.display_name,
          avatar: profileOverride.avatar,
        });

        // ดึงโปรไฟล์กลับมาเก็บ local (optional)
        let localProfile = {
          uid: uidRemote,
          display_name:
            profileOverride.display_name || `Guest_${String(uidRemote).slice(-5)}`,
          avatar:
            profileOverride.avatar ||
            "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&auto=format&fit=crop",
          level: 1,
          xp: 0,
          wallet: { gold: 0, silver: 0, diamond: 0 },
          inventory: { frames: [], bubbles: [], enter_fx: [], gifts: [] },
          created_at: new Date().toISOString(),
          provider,
        };

        // ถ้ามีตาราง users และเรา select สำเร็จไว้แล้ว จะอัปเดตชื่อ/รูปตาม DB ได้
        try {
          const q = await supabase.from("users").select("*").eq("id", uidRemote).single();
          if (q.data) {
            localProfile.display_name = q.data.display_name || localProfile.display_name;
            localProfile.avatar = q.data.photo_url || localProfile.avatar;
          }
        } catch {}

        await AsyncStorage.setItem("userProfile", JSON.stringify(localProfile));
      } else {
        // Fallback local-only (ไม่มี supabase)
        let uid = await AsyncStorage.getItem("uid");
        if (!uid) {
          uid = genUid();
          const newUser = {
            uid,
            display_name: profileOverride.display_name || `Guest_${uid.slice(-5)}`,
            avatar:
              profileOverride.avatar ||
              "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&auto=format&fit=crop",
            level: 1,
            xp: 0,
            wallet: { gold: 0, silver: 0, diamond: 0 },
            inventory: { frames: [], bubbles: [], enter_fx: [], gifts: [] },
            created_at: new Date().toISOString(),
            provider,
          };
          await AsyncStorage.multiSet([
            ["uid", uid],
            ["authToken", genToken()],
            ["userProfile", JSON.stringify(newUser)],
          ]);
        } else {
          const profRaw = (await AsyncStorage.getItem("userProfile")) || "{}";
          const prof = JSON.parse(profRaw);
          prof.provider = provider;
          await AsyncStorage.multiSet([
            ["authToken", genToken()],
            ["userProfile", JSON.stringify(prof)],
          ]);
        }
      }

      // redirect ถ้ามี
      const redirectTo = route.params?.redirectTo;
      if (redirectTo) {
        navigation.replace(redirectTo);
      } else {
        navigation.replace("Main");
      }
    } catch (e) {
      console.warn(e);
      Alert.alert("เกิดข้อผิดพลาด", "เข้าสู่ระบบไม่สำเร็จ");
    }
  };

  // ====== ปุ่มโซเชียล (ตอนนี้ map เข้าสู่ unifiedSignIn; ภายหลังจะสลับเป็น OAuth จริงได้) ======
  const signInWithGoogle = () => unifiedSignIn("google", { display_name: "GoogleUser" });
  const signInWithFacebook = () => unifiedSignIn("facebook", { display_name: "FBUser" });
  const signInWithLine = () => unifiedSignIn("line", { display_name: "LineUser" });
  const signInWithTikTok = () => unifiedSignIn("tiktok", { display_name: "TikTokUser" });
  const signInWithTwitter = () => unifiedSignIn("twitter", { display_name: "TwitterUser" });

  // ====== เบอร์โทร (OTP) -> ปิด modal แล้วถือว่า success mock / หรือใช้ remoteBootstrapUser ======
  const onPhoneLoginSuccess = (phoneNumber) => {
    unifiedSignIn("phone", { display_name: `Phone_${phoneNumber.slice(-4)}` });
    setShowPhoneLogin(false);
  };

  return (
    <ImageBackground
      source={{ uri: "https://i.ytimg.com/vi/0ul96_XsEIQ/maxresdefault.jpg" }}
      style={styles.background}
    >
      <View style={styles.overlay}>
        <Image source={bannerGif} style={styles.logo} />
        <Text style={styles.title}>ยินดีต้อนรับสู่ Tallalla</Text>
        <Text style={styles.subtitle}>มาสนุกเพลิดเพลินกับเพื่อนๆ ของเรา</Text>

        {/* ปุ่มล็อกอิน */}
        <TouchableOpacity style={[styles.button, styles.google]} onPress={signInWithGoogle}>
          <Feather name="chrome" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วย Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.facebook]} onPress={signInWithFacebook}>
          <Feather name="facebook" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วย Facebook</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.line]} onPress={signInWithLine}>
          <Feather name="message-circle" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วย LINE</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.tiktok]} onPress={signInWithTikTok}>
          <FontAwesome name="music" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วย TikTok</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.twitter]} onPress={signInWithTwitter}>
          <Feather name="twitter" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วย Twitter</Text>
        </TouchableOpacity>

        {/* เบอร์โทร */}
        <TouchableOpacity style={[styles.button, styles.phone]} onPress={() => setShowPhoneLogin(true)}>
          <Feather name="phone" size={22} color="#fff" />
          <Text style={styles.buttonText}>ล็อกอินด้วยเบอร์โทร</Text>
        </TouchableOpacity>
      </View>

      {/* Modal OTP/เบอร์โทร */}
      <Modal visible={showPhoneLogin} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <PhoneLogin onSuccess={onPhoneLoginSuccess} />
          <TouchableOpacity onPress={() => setShowPhoneLogin(false)} style={styles.closeButton}>
            <Text style={{ color: "#fff", fontSize: 16, paddingHorizontal: 12 }}>ปิด</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, justifyContent: "center", alignItems: "center" },
  overlay: {
    backgroundColor: "rgba(0,0,0,0.5)",
    width: "100%",
    padding: 28,
    alignItems: "center",
  },
  logo: { width: 260, height: 100, marginBottom: 10 },
  title: { fontSize: 26, fontWeight: "bold", color: "#fff", marginBottom: 6 },
  subtitle: { fontSize: 16, color: "#ddd", marginBottom: 22 },

  button: {
    width: "82%",
    height: 48,
    borderRadius: 28,
    marginBottom: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  google: { backgroundColor: "#DB4437" },
  facebook: { backgroundColor: "#1877F2" },
  line: { backgroundColor: "#00C300" },
  tiktok: { backgroundColor: "#000", borderWidth: 1, borderColor: "red" },
  twitter: { backgroundColor: "#1DA1F2" },
  phone: { backgroundColor: "#FFA500" },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  modalContainer: {
    flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.7)",
  },
  closeButton: {
    marginTop: 16, backgroundColor: "#FF3B30", paddingVertical: 10, borderRadius: 10,
  },
});
