// screens/DailyLoginDetail.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SKY_H = 170;

const DAY_LABELS = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

/* ---------- helpers ---------- */
const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function getWeekDates(date = new Date()) {
  // ให้สัปดาห์เริ่ม "อาทิตย์"
  const d = new Date(date);
  const todayIdx = d.getDay(); // 0..6 (อา..ส)
  const start = new Date(d);
  start.setDate(d.getDate() - todayIdx);
  return [...Array(7)].map((_, i) => {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    return {
      key: ymd(dt),
      label: DAY_LABELS[i],
      day: dt.getDate(),
      isToday: i === todayIdx,
      index: i,
    };
  });
}

/* ---------- small pieces ---------- */
function Coin({ size = 28 }) {
  // เหรียญทองแบบไล่สี + ดาว
  return (
    <View style={{ width: size, height: size }}>
      <LinearGradient
        colors={["#FFE8A3", "#FFC567", "#FFB54F"]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#FFB74D",
          shadowOpacity: 0.6,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 2 },
          elevation: 4,
        }}
      />
      <Feather
        name="star"
        size={size * 0.55}
        color="#7A4A00"
        style={{ position: "absolute", left: size * 0.225, top: size * 0.225, opacity: 0.9 }}
      />
      {/* ไฮไลต์ */}
      <View
        style={{
          position: "absolute",
          top: size * 0.1,
          left: size * 0.1,
          width: size * 0.55,
          height: size * 0.3,
          backgroundColor: "rgba(255,255,255,0.45)",
          borderRadius: size * 0.2,
          transform: [{ rotate: "-20deg" }],
        }}
      />
    </View>
  );
}

function Cloud({ style, scale = 1, speed = 9000, delay = 0 }) {
  // เมฆลอยเบาๆ (animate translateX)
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true, delay }),
        Animated.timing(anim, { toValue: 0, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [anim, speed, delay]);

  const translateX = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 16] });

  return (
    <Animated.View style={[style, { transform: [{ translateX }, { scale }] }]}>
      {/* เมฆประกอบจากวงรี 3 ก้อน */}
      <View style={[styles.cloudBall, { width: 70, height: 40, borderRadius: 20 }]} />
      <View style={[styles.cloudBall, { width: 42, height: 26, borderRadius: 13, position: "absolute", left: -10, top: 10 }]} />
      <View style={[styles.cloudBall, { width: 50, height: 30, borderRadius: 15, position: "absolute", right: -10, top: 8 }]} />
    </Animated.View>
  );
}

function Sun() {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 1600, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={{ position: "absolute", right: 18, top: 18, transform: [{ scale }] }}>
      <LinearGradient
        colors={["#FFD67A", "#FFA94D"]}
        start={{ x: 0.1, y: 0.1 }}
        end={{ x: 0.9, y: 0.9 }}
        style={{ width: 72, height: 72, borderRadius: 36 }}
      />
      {/* glow */}
      <View
        style={{
          position: "absolute",
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: "rgba(255, 196, 77, 0.28)",
          top: -24,
          left: -24,
        }}
      />
    </Animated.View>
  );
}

/* ---------- main ---------- */
export default function DailyLoginDetail() {
  const navigation = useNavigation();
  const week = useMemo(() => getWeekDates(new Date()), []);
  const todayIdx = week.findIndex((w) => w.isToday);

  // วันที่ที่รับรางวัลแล้ว (จำลอง: วันก่อนหน้า)
  const [claimedKeys, setClaimedKeys] = useState(new Set(week.filter((w) => w.index < todayIdx).map((w) => w.key)));
  const todayKey = week[todayIdx]?.key;
  const claimedToday = todayKey ? claimedKeys.has(todayKey) : false;

  const onClaimToday = () => {
    if (!todayKey) return;
    setClaimedKeys((prev) => new Set(prev).add(todayKey));
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* ===== SKY ===== */}
      <View style={styles.skyWrap}>
        <LinearGradient
          colors={["#8AD1FF", "#BEE6FF", "#EAF7FF"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {/* sun + clouds */}
        <Sun />
        <Cloud style={{ position: "absolute", left: 16, top: 24 }} scale={1} speed={9000} />
        <Cloud style={{ position: "absolute", left: 120, top: 58 }} scale={0.8} speed={11000} delay={600} />
        <Cloud style={{ position: "absolute", right: 90, top: 48 }} scale={0.9} speed={10000} delay={300} />

        {/* close */}
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Feather name="x" size={18} color="#2a2048" />
        </TouchableOpacity>
      </View>

      {/* ===== CARD ===== */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>เช็คอินประจำวัน</Text>
        <Text style={styles.cardSub}>ล็อกอินทุกวันเพื่อสะสมรางวัล</Text>

        {/* days row */}
        <View style={styles.daysRow}>
          {week.map((d) => {
            const isActive = d.isToday;
            const isClaimed = claimedKeys.has(d.key);
            return (
              <View
                key={d.key}
                style={[styles.dayCell, isActive && styles.dayActive, isClaimed && styles.dayClaimed]}
              >
                <Text style={[styles.dayLabel, isActive ? styles.dayLabelActive : null]}>{d.label}</Text>
                <Text style={[styles.dayNum, isActive ? styles.dayNumActive : null]}>{d.day}</Text>
                {isClaimed && <Feather name="check-circle" size={14} color="#11C67A" style={{ marginTop: 2 }} />}
              </View>
            );
          })}
        </View>

        {/* reward */}
        <View style={styles.rewardWrap}>
          <Text style={styles.rewardText}>ล็อกอินครบ 7 วัน รับ</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 6 }}>
            <Coin size={26} />
            <Coin size={26} />
            <Coin size={26} />
            <Text style={styles.rewardTextStrong}>เหรียญทอง × 3</Text>
          </View>
        </View>

        {/* CTA */}
        <View style={styles.ctaRow}>
          <TouchableOpacity
            onPress={onClaimToday}
            disabled={claimedToday}
            activeOpacity={0.9}
            style={[styles.ctaPrimary, claimedToday && { opacity: 0.6 }]}
          >
            <LinearGradient
              colors={["#8E5CFF", "#B37CFF"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.ctaPrimaryText}>{claimedToday ? "รับแล้ววันนี้" : "รับรางวัลวันนี้"}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.ctaGhost} activeOpacity={0.9} onPress={() => navigation.goBack()}>
            <Text style={styles.ctaGhostText}>กลับ</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent", paddingHorizontal: 12, paddingTop: 8 },

  /* SKY */
  skyWrap: {
    height: SKY_H,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    marginBottom: 10,
  },
  cloudBall: {
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  closeBtn: {
    position: "absolute",
    right: 12,
    top: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
  },

  /* CARD */
  card: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    padding: 14,
    marginTop:-30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  cardTitle: { color: "#1F1540", fontSize: 18, fontWeight: "900" },
  cardSub: { color: "#4A3F79", opacity: 0.8, marginTop: 2, marginBottom: 10 },

  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 12,
  },
  dayCell: {
    width: (SCREEN_WIDTH - 12 * 2 - 6 * 6) / 7,
    height: 68,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.06)",
    alignItems: "center",
    justifyContent: "center",
  },
  dayActive: {
    backgroundColor: "#FFDFAA",
    borderWidth: 1,
    borderColor: "#FFB56B",
  },
  dayClaimed: {
    backgroundColor: "rgba(17, 198, 122, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(17, 198, 122, 0.45)",
  },
  dayLabel: { color: "#6A5D92", fontWeight: "700", marginBottom: 2, fontSize: 12 },
  dayNum: { color: "#1F1540", fontWeight: "900", fontSize: 16 },
  dayLabelActive: { color: "#8B4A00" },
  dayNumActive: { color: "#7A3900" },

  rewardWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(138, 109, 255, 0.09)",
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(138, 109, 255, 0.25)",
  },
  rewardText: { color: "#3B2C73", fontWeight: "800" },
  rewardTextStrong: { color: "#2A1C58", fontWeight: "900", marginLeft: 6 },

  ctaRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  ctaPrimary: {
    flex: 1,
    height: 44,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  ctaPrimaryText: { color: "#ffffff", fontSize: 15, fontWeight: "900" },
  ctaGhost: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(43, 28, 88, 0.35)",
    backgroundColor: "transparent",
  },
  ctaGhostText: { color: "#2B1C58", fontWeight: "900" },
});
