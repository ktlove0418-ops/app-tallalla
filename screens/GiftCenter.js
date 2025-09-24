// screens/GiftCenter.js
import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const { width: W } = Dimensions.get("window");
const HEADER_H = 170;

/* ---------------- Sky header ---------------- */
function SkyHeader() {
  return (
    <View style={{ height: HEADER_H }}>
      <LinearGradient
        colors={["#EAF1FF", "#EEE9FF"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["#FFD26F", "#FFB85C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.sun, { right: 18, top: 22 }]}
      />
      <View style={[styles.cloud, { left: 18, top: 30 }]} />
      <View style={[styles.cloud, { left: 90, top: 18, transform: [{ scale: 0.8 }] }]} />
      <View style={[styles.cloud, { right: 80, top: 64, transform: [{ scale: 1.1 }] }]} />
    </View>
  );
}

/* ---------------- Day chip ---------------- */
function DayChip({ label, date, state }) {
  const isDone = state === "done";
  const isToday = state === "today";
  return (
    <LinearGradient
      colors={
        isToday
          ? ["#FFFFFF", "#F5F7FF"]
          : isDone
          ? ["#DFF7E9", "#F1FFF7"]
          : ["#F3F4FB", "#F8FAFF"]
      }
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.dayChip}
    >
      <Text style={[styles.dayLabel, isToday && { color: "#6A5AE0" }]}>{label}</Text>
      <Text style={[styles.dayDate, isToday && { color: "#6A5AE0" }]}>{date}</Text>
      {isDone ? (
        <Feather name="check-circle" size={14} color="#3CB179" style={styles.dayIcon} />
      ) : isToday ? (
        <Feather name="star" size={14} color="#6A5AE0" style={styles.dayIcon} />
      ) : null}
    </LinearGradient>
  );
}

/* ---------------- Quick Gift card ---------------- */
function GiftCard({ emoji, title, sub }) {
  return (
    <View style={styles.giftCard}>
      <View style={styles.giftEmoji}>
        <Text style={{ fontSize: 20 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.giftTitle}>{title}</Text>
        {!!sub && <Text style={styles.giftSub}>{sub}</Text>}
      </View>
      <View style={styles.giftBadge}>
        <Feather name="arrow-right" size={14} color="#6A5AE0" />
      </View>
    </View>
  );
}

/* ---------------- Main ---------------- */
export default function GiftCenter() {
  const navigation = useNavigation();

  const requireGifts = 1; // อย่างน้อย/วัน

  const { days, doneCount } = useMemo(() => {
    const now = new Date();
    const weekday = now.getDay(); // 0=Sun
    const start = new Date(now);
    start.setDate(now.getDate() - weekday);
    const labels = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];
    const arr = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const isToday = d.toDateString() === now.toDateString();
      const state = isToday ? "today" : d < now ? "done" : "locked";
      return { key: String(i), label: labels[i], date: d.getDate(), state };
    });
    const count = arr.filter((x) => x.state === "done").length;
    return { days: arr, doneCount: count };
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
        
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
      <SkyHeader />
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                          <Feather name="chevron-left" size={24} color="#fff" />
                        </TouchableOpacity>
       

        {/* Big Card */}
        <View style={styles.bigCardWrap}>
          <View style={styles.bigCard}>
            {/* Header */}
            <View style={styles.headRow}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <View style={styles.iconBadge}>
                  <Feather name="gift" size={16} color="#6A5AE0" />
                </View>
                <Text style={styles.title}>ส่งของขวัญประจำวัน</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>ต่อเนื่อง {doneCount}/7 วัน</Text>
              </View>
            </View>

            <Text style={styles.sub}>
              ส่งของขวัญอย่างน้อย <Text style={{ fontWeight: "900" }}>{requireGifts} ครั้ง</Text> ต่อวัน
              สะสมครบ 7 วันรับโบนัสพิเศษ
            </Text>

            {/* Week */}
            <View style={styles.weekRow}>
              {days.map((d) => (
                <DayChip key={d.key} label={d.label} date={d.date} state={d.state} />
              ))}
            </View>

            {/* Reward */}
            <View style={styles.rewardRow}>
              <LinearGradient
                colors={["#FFF8EC", "#FFF2E1"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.rewardIcon}
              >
                <Feather name="box" size={18} color="#E69B2E" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={styles.rewardTitle}>ครบ 7 วัน รับ “กล่องสุ่มทอง” x1</Text>
                <Text style={styles.rewardSub}>ลุ้นเหรียญทอง/เพชร/เอฟเฟกต์พิเศษ</Text>
              </View>
            </View>

            {/* CTA */}
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => navigation.navigate("CommunityScreen")}
              style={styles.cta}
            >
              <LinearGradient
                colors={["#7C83FF", "#9B7BFF"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.ctaText}>ไปส่งของขวัญ</Text>
              <Feather name="chevron-right" size={18} color="#fff" style={{ marginLeft: 6 }} />
            </TouchableOpacity>

            {/* Quick gift ideas */}
            <Text style={[styles.blockTitle, { marginTop: 14 }]}>ไอเดียของขวัญยอดนิยม</Text>
            <View style={{ gap: 10, marginTop: 8 }}>
              <GiftCard emoji="💐" title="ช่อดอกไม้" sub="บอกรักแบบหวาน ๆ" />
              <GiftCard emoji="🎤" title="ไมค์เรืองแสง" sub="สำหรับสายร้องเพลง" />
              <GiftCard emoji="💎" title="เพชรประกาย" sub="พรีเมียมสุดหรู" />
            </View>

            <Text style={[styles.note, { marginTop: 12 }]}>
              * ข้อมูลนี้เป็นการแสดงตัวอย่าง สามารถเชื่อมต่อระบบของขวัญจริงในภายหลัง
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------------- Styles ---------------- */
const CARD_RAD = 18;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" },

  sun: {
    width: 74, height: 74, borderRadius: 37, position: "absolute",
    shadowColor: "#FFB85C", shadowOpacity: 0.35, shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 }, elevation: 2,
  },
  cloud: {
    position: "absolute", width: 84, height: 36, borderRadius: 18, backgroundColor: "#FFFFFF",
    opacity: 0.9, shadowColor: "#A3B8FF", shadowOpacity: 0.18, shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 }, elevation: 1,
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center",position:'absolute',
    backgroundColor: "rgba(149, 148, 148, 0.22)", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", marginLeft: 20,
  },
  bigCardWrap: { marginTop: -30, paddingHorizontal: 16 },
  bigCard: {
    borderRadius: CARD_RAD, backgroundColor: "#FFFFFF",
    borderWidth: 1, borderColor: "rgba(106,90,224,0.12)", padding: 16,
    shadowColor: "#6A5AE0", shadowOpacity: 0.06, shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }, elevation: 2,
  },

  headRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  iconBadge: {
    width: 30, height: 30, borderRadius: 8, backgroundColor: "#EEF0FF",
    alignItems: "center", justifyContent: "center",
  },
  title: { color: "#2B2250", fontSize: 18, fontWeight: "900" },
  pill: { backgroundColor: "#EEF0FF", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  pillText: { color: "#6A5AE0", fontWeight: "900", fontSize: 12 },

  sub: { color: "#6F6C8F", marginTop: 8 },

  weekRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 14, marginBottom: 10 },
  dayChip: {
    width: (W - 16 * 2 - 8 * 6) / 7, height: 56, borderRadius: 14,
    borderWidth: 1, borderColor: "rgba(106,90,224,0.14)",
    alignItems: "center", justifyContent: "center",
  },
  dayLabel: { color: "#6F6C8F", fontWeight: "900", fontSize: 11 },
  dayDate: { color: "#2B2250", fontWeight: "900", fontSize: 14, marginTop: 2 },
  dayIcon: { position: "absolute", right: 8, top: 8 },

  rewardRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8, paddingVertical: 8 },
  rewardIcon: {
    width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: "rgba(230,155,46,0.22)",
  },
  rewardTitle: { color: "#2B2250", fontWeight: "900" },
  rewardSub: { color: "#6F6C8F", fontSize: 12, marginTop: 2 },

  cta: { marginTop: 10, height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", overflow: "hidden" },
  ctaText: { color: "#FFFFFF", fontWeight: "900", fontSize: 14 },

  blockTitle: { color: "#2B2250", fontWeight: "900", fontSize: 14 },

  giftCard: {
    flexDirection: "row", alignItems: "center", gap: 10,
    borderRadius: 14, backgroundColor: "#FFFFFF",
    borderWidth: 1, borderColor: "rgba(106,90,224,0.12)",
    padding: 12, shadowColor: "#6A5AE0", shadowOpacity: 0.05,
    shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  giftEmoji: {
    width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center",
    backgroundColor: "#F3F4FB", borderWidth: 1, borderColor: "rgba(106,90,224,0.12)",
  },
  giftTitle: { color: "#2B2250", fontWeight: "900" },
  giftSub: { color: "#6F6C8F", fontSize: 12, marginTop: 2 },
  giftBadge: {
    width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center",
    backgroundColor: "#EEF0FF", borderWidth: 1, borderColor: "rgba(106,90,224,0.12)",
  },

  note: { color: "#9AA3C7", fontSize: 11, textAlign: "center" },
});
