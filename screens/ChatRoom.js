// screens/ChatRoom.js
import React, { useLayoutEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  SafeAreaView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";

/* ===== Theme (ให้เข้ากับ Home: การ์ดสว่าง ตัวหนังสือเข้ม, พาสเทลสำหรับแอ็กเซนต์) ===== */
const COLOR = {
  primary: "#6A5AE0",
  primary2: "#8F7CFF",
  accent: "#7AD3FF",
  textStrong: "#1C1240",
  textSoft: "#6F6C8F",
  card: "#FFFFFF",
  cardBorder: "rgba(106,90,224,0.14)",
  chipGradA: "#EEF0FF",
  chipGradB: "#F8FAFF",
};

/* mock history ต่อห้อง */
const MOCK_BY_CHAT_ID = {
  c1: [
    { id: "m1", sender: "me",   text: "สวัสดี Alice!", time: "16:10" },
    { id: "m2", sender: "them", text: "ฮัลโหล ว่างมั้ย", time: "16:11" },
    { id: "m3", sender: "me",   text: "ว่างเลย คืนนี้ร้องเพลงกัน 🤟", time: "16:12" },
  ],
  c2: [{ id: "m4", sender: "them", text: "เจอกันพรุ่งนี้นะ", time: "13:00" }],
  c3: [{ id: "m5", sender: "me", text: "ส่งเพลงให้แล้วนะ", time: "09:30" }],
  c4: [],
};

export default function ChatRoom() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { chatId, name } = params || {};
  const [messages, setMessages] = useState(MOCK_BY_CHAT_ID[chatId] || []);
  const [text, setText] = useState("");
  const listRef = useRef(null);

  useLayoutEffect(() => {
    // ซ่อน header ของ Stack (เราทำ header เอง)
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const send = () => {
    if (!text.trim()) return;
    const item = {
      id: String(Date.now()),
      sender: "me",
      text: text.trim(),
      time: new Date().toLocaleTimeString().slice(0, 5),
    };
    setMessages((prev) => [...prev, item]);
    setText("");
    requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
  };

  const onLongPressBubble = (m) => {
    if (m.sender !== "me") return; // ลบได้เฉพาะของเรา
    Alert.alert("ลบข้อความ", "ต้องการลบข้อความนี้หรือไม่?", [
      { text: "ยกเลิก", style: "cancel" },
      { text: "ลบ", style: "destructive", onPress: () => setMessages((prev) => prev.filter((x) => x.id !== m.id)) },
    ]);
  };

  const DayChip = () => (
    <View style={styles.dayChipWrap}>
      <LinearGradient colors={[COLOR.chipGradA, COLOR.chipGradB]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.dayChip}>
        <Feather name="sun" size={12} color={COLOR.primary} />
        <Text style={styles.dayChipText}>วันนี้</Text>
      </LinearGradient>
    </View>
  );

  const renderItem = ({ item }) => {
    const isMe = item.sender === "me";
    return (
      <View style={[styles.row, { justifyContent: isMe ? "flex-end" : "flex-start" }]}>
        <TouchableOpacity activeOpacity={0.92} onLongPress={() => onLongPressBubble(item)}>
          {isMe ? (
            <LinearGradient
              colors={[COLOR.primary2, COLOR.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bubbleMe}
            >
              <Text style={styles.textMe}>{item.text}</Text>
              <Text style={styles.timeMe}>{item.time}</Text>
            </LinearGradient>
          ) : (
            <View style={styles.bubbleThem}>
              <Text style={styles.textThem}>{item.text}</Text>
              <Text style={styles.timeThem}>{item.time}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {/* แถบหัว */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.navBtn}>
            <Feather name="chevron-left" size={22} color={COLOR.primary} />
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{name || "แชท"}</Text>
            <Text style={styles.subTitle}>ออนไลน์อยู่</Text>
          </View>

          <TouchableOpacity style={styles.navBtn}>
            <Feather name="more-vertical" size={18} color={COLOR.primary} />
          </TouchableOpacity>
        </View>

        {/* พื้นหลังนุ่ม ๆ แบบ Home (ไล่สีพาสเทลด้านบนเล็กน้อย) */}
        <LinearGradient
          colors={["rgba(255,255,255,0.66)", "rgba(255,255,255,0.22)", "transparent"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.topSoftBg}
          pointerEvents="none"
        />

        {/* ประวัติข้อความ */}
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          ListHeaderComponent={DayChip}
          contentContainerStyle={{ paddingVertical: 8, paddingHorizontal: 12 }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />

        {/* อินพุตพิมพ์ข้อความ */}
        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.iconCircle}>
            <Feather name="image" size={18} color={COLOR.primary} />
          </TouchableOpacity>

          <View style={styles.inputWrap}>
            <TextInput
              placeholder="พิมพ์ข้อความ…"
              placeholderTextColor="#9AA3C7"
              style={styles.input}
              value={text}
              onChangeText={setText}
              multiline
            />
          </View>

          <TouchableOpacity onPress={send} activeOpacity={0.92} style={styles.sendBtn}>
            <LinearGradient
              colors={[COLOR.primary2, COLOR.accent]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Feather name="send" size={16} color="#1C1240" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ===================== Styles ===================== */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" },

  topSoftBg: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 180,
  },

  /* Header */
  header: {
    paddingHorizontal: 10,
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
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(106,90,224,0.14)",
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  title: { color: "#1C1240", fontSize: 16, fontWeight: "900" },
  subTitle: { color: "#6A5AE0", fontSize: 12, fontWeight: "700" },

  /* Day chip */
  dayChipWrap: { alignItems: "center", marginVertical: 6 },
  dayChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(106,90,224,0.14)",
  },
  dayChipText: { color: "#6A5AE0", fontSize: 12, fontWeight: "900" },

  /* Messages */
  row: { paddingHorizontal: 4, marginVertical: 6, flexDirection: "row" },

  bubbleMe: {
    maxWidth: "78%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomRightRadius: 6,
  },
  textMe: { color: "#1C1240", fontSize: 14, fontWeight: "700" },
  timeMe: { color: "#1C1240", opacity: 0.7, fontSize: 10, alignSelf: "flex-end", marginTop: 4 },

  bubbleThem: {
    maxWidth: "78%",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomLeftRadius: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(106,90,224,0.14)",
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  textThem: { color: "#1C1240", fontSize: 14, fontWeight: "700" },
  timeThem: { color: "#6F6C8F", fontSize: 10, alignSelf: "flex-end", marginTop: 4 },

  /* Input */
  inputRow: {
    padding: 10,
    paddingBottom: Platform.OS === "ios" ? 16 : 10,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(106,90,224,0.14)",
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  inputWrap: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    borderRadius: 14,
    paddingHorizontal: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(106,90,224,0.14)",
    justifyContent: "center",
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  input: { color: "#1C1240", paddingVertical: 8, fontWeight: "700" },

  sendBtn: {
    height: 40,
    borderRadius: 12,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
});
