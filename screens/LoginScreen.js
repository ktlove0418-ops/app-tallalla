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

// ---- helper: สร้าง uid/authToken แบบง่าย ๆ ----
const rnd = () => Math.random().toString(36).slice(2);
const genUid = () => `u_${rnd()}${rnd()}`;
const genToken = () => `tkn_${rnd()}${Date.now()}`;

export default function LoginScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const [showPhoneLogin, setShowPhoneLogin] = useState(false);

  // ---- mock sign-in (พร้อม create-if-not-exists) ----
  const mockSignIn = async (provider, profileOverride = {}) => {
    try {
      // ลองอ่าน uid เดิมในเครื่อง
      let uid = await AsyncStorage.getItem("uid");

      // ถ้าไม่เคยมี → สร้างผู้ใช้ใหม่ (simulate create-if-not-exists)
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
          // กระเป๋าตั้งต้น
          wallet: { gold: 0, silver: 0, diamond: 0 },
          // ไอเท็มตั้งต้น (ว่าง)
          inventory: {
            frames: [],
            bubbles: [],
            enter_fx: [],
            gifts: [],
          },
          // วันที่สร้าง
          created_at: new Date().toISOString(),
          provider,
        };

        await AsyncStorage.multiSet([
          ["uid", uid],
          ["authToken", genToken()],
          ["userProfile", JSON.stringify(newUser)],
        ]);
      } else {
        // มีผู้ใช้อยู่แล้ว → อัปเดต token + provider ที่ใช้ล่าสุด
        const token = genToken();
        const profRaw = (await AsyncStorage.getItem("userProfile")) || "{}";
        const prof = JSON.parse(profRaw);
        prof.provider = provider;
        await AsyncStorage.multiSet([
          ["authToken", token],
          ["userProfile", JSON.stringify(prof)],
        ]);
      }

      // redirect ถ้ามี
      const redirectTo = route.params?.redirectTo;
      if (redirectTo) {
        navigation.replace(redirectTo);
      } else {
        // ไปหน้า Main หรือหน้าใดก็ได้ที่เป็น default
        navigation.replace("Main");
      }
    } catch (e) {
      console.warn(e);
      Alert.alert("เกิดข้อผิดพลาด", "เข้าสู่ระบบไม่สำเร็จ");
    }
  };

  // ====== ปุ่มโซเชียล (ตอนนี้ mock; ภายหลังสลับไป Auth จริงได้) ======
  const signInWithGoogle = () =>
    mockSignIn("google", {
      display_name: "GoogleUser",
    });

  const signInWithFacebook = () =>
    mockSignIn("facebook", {
      display_name: "FBUser",
    });

  // NOTE: LINE/TikTok/Twitter ต้องทำ custom OAuth เพิ่มในอนาคต
  const signInWithLine = () => mockSignIn("line", { display_name: "LineUser" });
  const signInWithTikTok = () => mockSignIn("tiktok", { display_name: "TikTokUser" });
  const signInWithTwitter = () => mockSignIn("twitter", { display_name: "TwitterUser" });

  // ====== เบอร์โทร (OTP) -> ปิด modal แล้วถือว่า success mock ======
  const onPhoneLoginSuccess = (phoneNumber) => {
    // คุณสามารถรับ phoneNumber มาทำ upsert จริงใน backend ได้
    mockSignIn("phone", { display_name: `Phone_${phoneNumber.slice(-4)}` });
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
