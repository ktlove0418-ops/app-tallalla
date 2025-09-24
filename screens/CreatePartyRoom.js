// screens/CreatePartyRoom.js
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

const COLOR = {
  primary: "#6A5AE0",
  primary2: "#8F7CFF",
  card: "rgba(255,255,255,0.10)",
  cardBorder: "rgba(255,255,255,0.18)",
  text: "#FFFFFF",
  subText: "rgba(255,255,255,0.85)",
};

const genId = () => `room_${Math.random().toString(36).slice(2)}_${Date.now()}`;

export default function CreatePartyRoom() {
  const navigation = useNavigation();
  // ⛳️ เปลี่ยนจาก useState<"chat" | "ktv">("chat") -> JS ล้วน
  const [type, setType] = useState("chat"); // "chat" หรือ "ktv"
  const [title, setTitle] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [password, setPassword] = useState("");

  const canCreate = useMemo(() => {
    if (!title.trim()) return false;
    if (isPrivate && password.trim().length < 4) return false;
    return true;
  }, [title, isPrivate, password]);

  const onCreate = async () => {
    try {
      const uid = await AsyncStorage.getItem("uid");
      if (!uid) {
        // ยังไม่ล็อกอิน → ส่งไปล็อกอินก่อน แล้วเด้งกลับ
        navigation.navigate("LoginScreen", { redirectTo: "CreatePartyRoom" });
        return;
      }

      if (!canCreate) {
        Alert.alert("กรอกข้อมูลไม่ครบ", isPrivate ? "รหัสผ่านอย่างน้อย 4 ตัวอักษร" : "โปรดตั้งชื่อห้อง");
        return;
      }

      const room = {
        id: genId(),
        title: title.trim(),
        type, // 'chat' | 'ktv'
        owner: uid,
        is_private: isPrivate,
        password: isPrivate ? password.trim() : null,
        created_at: new Date().toISOString(),
      };

      // เก็บ mock ในเครื่อง (ภายหลังสลับเป็น API/DB จริง)
      const raw = (await AsyncStorage.getItem("my_rooms")) || "[]";
      const arr = JSON.parse(raw);
      arr.unshift(room);
      await AsyncStorage.setItem("my_rooms", JSON.stringify(arr));

      // เข้าห้องตามประเภท
      if (type === "chat") {
        navigation.replace("ChatRoom", { chatId: room.id, name: room.title });
      } else {
        navigation.replace("PartyRoomSolo", { roomId: room.id, title: room.title });
      }
    } catch (e) {
      console.warn(e);
      Alert.alert("เกิดข้อผิดพลาด", "ไม่สามารถสร้างห้องได้ กรุณาลองใหม่");
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn} activeOpacity={0.9}>
            <Feather name="chevron-left" size={22} color={COLOR.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>สร้างห้องปาร์ตี้</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: 24 }} style={{ flex: 1 }}>
          {/* เลือกประเภทห้อง */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>เลือกประเภทห้อง</Text>
            <View style={styles.segmentRow}>
              <TouchableOpacity
                style={[styles.segment, type === "chat" && styles.segmentActive]}
                onPress={() => setType("chat")}
                activeOpacity={0.9}
              >
                <Feather name="message-circle" size={16} color={type === "chat" ? "#1C1240" : COLOR.text} />
                <Text style={[styles.segmentText, type === "chat" && styles.segmentTextActive]}>ห้องแชท</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.segment, type === "ktv" && styles.segmentActive]}
                onPress={() => setType("ktv")}
                activeOpacity={0.9}
              >
                <Feather name="mic" size={16} color={type === "ktv" ? "#1C1240" : COLOR.text} />
                <Text style={[styles.segmentText, type === "ktv" && styles.segmentTextActive]}>ห้องคาราโอเกะ</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* รายละเอียดห้อง */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>รายละเอียดห้อง</Text>

            {/* ชื่อห้อง */}
            <View style={styles.inputWrap}>
              <Feather name="type" size={16} color={COLOR.text} />
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="ตั้งชื่อห้อง เช่น ปาร์ตี้ยามค่ำคืน"
                placeholderTextColor="rgba(255,255,255,0.6)"
                style={styles.input}
              />
            </View>

            {/* สาธารณะ / ส่วนตัว */}
            <View style={styles.privacyRow}>
              <TouchableOpacity
                style={[styles.privacyBtn, !isPrivate && styles.privacyBtnActive]}
                onPress={() => setIsPrivate(false)}
                activeOpacity={0.9}
              >
                <Feather name="globe" size={16} color={!isPrivate ? "#1C1240" : COLOR.text} />
                <Text style={[styles.privacyText, !isPrivate && styles.privacyTextActive]}>สาธารณะ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.privacyBtn, isPrivate && styles.privacyBtnActive]}
                onPress={() => setIsPrivate(true)}
                activeOpacity={0.9}
              >
                <Feather name="lock" size={16} color={isPrivate ? "#1C1240" : COLOR.text} />
                <Text style={[styles.privacyText, isPrivate && styles.privacyTextActive]}>ส่วนตัว</Text>
              </TouchableOpacity>
            </View>

            {/* รหัสผ่าน เมื่อเลือกส่วนตัว */}
            {isPrivate && (
              <View style={[styles.inputWrap, { marginTop: 10 }]}>
                <Feather name="key" size={16} color={COLOR.text} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="ตั้งรหัสผ่าน (อย่างน้อย 4 ตัวอักษร)"
                  placeholderTextColor="rgba(255,255,255,0.6)"
                  style={styles.input}
                  secureTextEntry
                />
              </View>
            )}
          </View>
        </ScrollView>

        {/* ปุ่มสร้างห้อง */}
        <TouchableOpacity disabled={!canCreate} onPress={onCreate} activeOpacity={0.92} style={{ margin: 16 }}>
          <LinearGradient
            colors={canCreate ? [COLOR.primary2, "#7AD3FF"] : ["rgba(255,255,255,0.25)", "rgba(255,255,255,0.15)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.createBtn}
          >
            <Feather name="plus-circle" size={18} color={canCreate ? "#1C1240" : "#333"} />
            <Text style={[styles.createText, !canCreate && { color: "#333" }]}>
              สร้างห้อง{type === "chat" ? "แชท" : "คาราโอเกะ"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" },

  header: {
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    color: COLOR.text,
    fontSize: 16,
    fontWeight: "900",
  },

  card: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: COLOR.card,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
  },
  cardTitle: { color: COLOR.text, fontWeight: "800", marginBottom: 10 },

  segmentRow: { flexDirection: "row", gap: 8 },
  segment: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  segmentActive: { backgroundColor: "#FFFFFF" },
  segmentText: { color: COLOR.text, fontWeight: "800" },
  segmentTextActive: { color: "#1C1240" },

  inputWrap: {
    marginTop: 8,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: "rgba(255,255,255,0.12)",
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: { flex: 1, color: COLOR.text, fontWeight: "700" },

  privacyRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  privacyBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  privacyBtnActive: { backgroundColor: "#FFFFFF" },
  privacyText: { color: COLOR.text, fontWeight: "800" },
  privacyTextActive: { color: "#1C1240" },

  createBtn: {
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
  },
  createText: { color: "#1C1240", fontWeight: "900" },
});
