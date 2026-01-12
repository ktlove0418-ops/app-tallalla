// screens/ActivityCenter.js
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

/* ====== Theme Tokens (พาสเทลสดใส) ====== */
const COLOR = {
  primary: "#6A5AE0",          // ม่วงหลัก
  primary2: "#8F7CFF",         // ไล่สีม่วง
  sky: "#7AD3FF",              // ฟ้าไล่สี
  textStrong: "#2B2250",       // สีตัวหนังสือหลัก
  textSoft: "#6F6C8F",         // สีตัวหนังสือรอง
  card: "#FFFFFF",             // พื้นการ์ด
  cardBorder: "rgba(106,90,224,0.12)",
  chipBg: "rgba(106,90,224,0.10)",
  chipBorder: "rgba(106,90,224,0.25)",
};

const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
const timeToMidnight = () => {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const diff = Math.max(0, midnight - now);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
};

/* ====== Reusable UI ====== */
const Card = ({ onPress, children }) => (
  <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={styles.card}>
    <LinearGradient
      colors={["#FFFFFF", "#FBFDFF"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    />
    <View style={styles.cardInner}>{children}</View>
  </TouchableOpacity>
);

const StatChip = ({ icon, text }) => (
  <View style={styles.statChip}>
    <Feather name={icon} size={14} color={COLOR.primary} />
    <Text style={styles.statChipText}>{text}</Text>
  </View>
);

const CTA = ({ title, icon, onPress, ghost }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.9}
    style={[styles.cta, ghost ? styles.ctaGhost : styles.ctaPrimary]}
  >
    {!ghost && (
      <LinearGradient
        colors={[COLOR.primary2, COLOR.sky]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
    )}
    <View style={styles.ctaContent}>
      {!!icon && (
        <Feather name={icon} size={16} color={ghost ? COLOR.primary : "#1C1240"} />
      )}
      <Text
        style={[
          styles.ctaText,
          { color: ghost ? COLOR.primary : "#1C1240" },
        ]}
      >
        {title}
      </Text>
    </View>
  </TouchableOpacity>
);

/* ====== Main ====== */
export default function ActivityCenter() {
  const navigation = useNavigation();

  const [countdown, setCountdown] = useState(timeToMidnight());
  useEffect(() => {
    const t = setInterval(() => setCountdown(timeToMidnight()), 1000);
    return () => clearInterval(t);
  }, []);

  const [loginStreak] = useState(3);
  const [topupAmountToday] = useState(0);
  const [giftSentToday] = useState(2);

  // ✅ ไปหน้าที่ถูกต้องตามประเภท
  const goDetail = (type) => {
    const routes = navigation.getState?.().routeNames ?? [];
    const safeNav = (name, params, fallbackName, fallbackParams) => {
      if (routes.includes(name)) navigation.navigate(name, params);
      else if (fallbackName) navigation.navigate(fallbackName, fallbackParams);
      else console.warn(`Route '${name}' not found — please register it.`);
    };

    switch (type) {
      case "daily_login":
        return safeNav("DailyLoginDetail", {});
      case "daily_topup":
        return safeNav("DailyTopUpDetail", {});
      case "daily_gift":
        return routes.includes("GiftCenter")
          ? navigation.navigate("GiftCenter")
          : safeNav("Community", {}); // fallback ไปชุมชน
      case "spin_wheel":
        return safeNav("SpinWheel", {}); // หน้าวงล้อใหม่
      default:
        return;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>ศูนย์กิจกรรม</Text>
        <View style={styles.resetRow}>
          <Feather name="clock" size={14} color={COLOR.primary} />
          <Text style={styles.resetText}>รีเซ็ตใน {countdown}</Text>
        </View>
      </View>

      {/* การ์ด: ล็อกอินประจำวัน */}
      <Card onPress={() => goDetail("daily_login")}>
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <View style={styles.iconWrap}>
              <Feather name="calendar" size={20} color={COLOR.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>ล็อกอินประจำวัน</Text>
              <Text style={styles.cardSub}>เข้าแอปทุกวัน รับรางวัลต่อเนื่อง</Text>
            </View>
          </View>
          <StatChip icon="trending-up" text={`สถิติ ${loginStreak} วัน`} />
        </View>

        <View style={styles.bullets}>
          <Text style={styles.bullet}>• เช็คอินวันนี้เพื่อรับรางวัล</Text>
          <Text style={styles.bullet}>• ครบ 7 วัน รับเหรียญทองพิเศษ</Text>
        </View>

        <View style={styles.ctaRow}>
          <CTA title="รับรางวัลวันนี้" icon="gift" onPress={() => goDetail("daily_login")} />
          <CTA title="รายละเอียด" icon="arrow-right" ghost onPress={() => goDetail("daily_login")} />
        </View>
      </Card>

      {/* การ์ด: เติมเงินประจำวัน */}
      <Card onPress={() => goDetail("daily_topup")}>
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <View style={styles.iconWrap}>
              <Feather name="dollar-sign" size={20} color={COLOR.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>เติมเงินประจำวัน</Text>
              <Text style={styles.cardSub}>ครบเงื่อนไข รับโบนัสและกล่องสุ่ม</Text>
            </View>
          </View>
          <StatChip icon="activity" text={`วันนี้ ${topupAmountToday.toLocaleString()}฿`} />
        </View>

        <View style={styles.bullets}>
          <Text style={styles.bullet}>• 39฿ ➜ +50 เหรียญ</Text>
          <Text style={styles.bullet}>• 299฿ ➜ +420 เหรียญ + กล่องสุ่ม x1</Text>
          <Text style={styles.bullet}>• 999฿ ➜ +1,600 เหรียญ + กล่องสุ่ม x2</Text>
        </View>

        <View style={styles.ctaRow}>
          <CTA title="เติมตอนนี้" icon="credit-card" onPress={() => goDetail("daily_topup")} />
          <CTA title="รายละเอียด" icon="arrow-right" ghost onPress={() => goDetail("daily_topup")} />
        </View>
      </Card>

      {/* การ์ด: ส่งของขวัญประจำวัน */}
      <Card onPress={() => goDetail("daily_gift")}>
        <View style={styles.rowBetween}>
          <View style={styles.rowLeft}>
            <View style={styles.iconWrap}>
              <Feather name="gift" size={20} color={COLOR.primary} />
            </View>
            <View>
              <Text style={styles.cardTitle}>ส่งของขวัญประจำวัน</Text>
              <Text style={styles.cardSub}>ส่งของขวัญเพื่อรับคะแนนสะสม</Text>
            </View>
          </View>
          <StatChip icon="heart" text={`วันนี้ ${giftSentToday} ชิ้น`} />
        </View>

        <View style={styles.bullets}>
          <Text style={styles.bullet}>• ส่งครบ 1 ชิ้น: โบนัส 10 แต้ม</Text>
          <Text style={styles.bullet}>• ส่งครบ 5 ชิ้น: ตั๋วสุ่ม x1</Text>
          <Text style={styles.bullet}>• ส่งครบ 10 ชิ้น: กล่องสุ่มพิเศษ x1</Text>
        </View>

        <View style={styles.ctaRow}>
          <CTA title="ไปส่งของขวัญ" icon="send" onPress={() => goDetail("daily_gift")} />
          <CTA title="รายละเอียด" icon="arrow-right" ghost onPress={() => goDetail("daily_gift")} />
        </View>
      </Card>
      {/* การ์ด: วงล้อเสี่ยงโชค */}
<Card onPress={() => goDetail("spin_wheel")}>
  <View style={styles.rowBetween}>
    <View style={styles.rowLeft}>
      <View style={styles.iconWrap}>
        <Feather name="rotate-ccw" size={20} color={COLOR.primary} />
      </View>
      <View>
        <Text style={styles.cardTitle}>วงล้อเสี่ยงโชค</Text>
        <Text style={styles.cardSub}>หมุนลุ้นเหรียญ ตั๋วสุ่ม หรือโบนัสพิเศษ</Text>
      </View>
    </View>
    <StatChip icon="star" text="หมุนฟรีวันละครั้ง" />
  </View>

  <View style={styles.bullets}>
    <Text style={styles.bullet}>• รางวัลสูงสุด: กล่องสุ่มพิเศษ x1</Text>
    <Text style={styles.bullet}>• โอกาสเพิ่มถ้าเติมครบ 299฿</Text>
  </View>

  <View style={styles.ctaRow}>
    <CTA title="ไปหมุนเลย" icon="rotate-ccw" onPress={() => goDetail("spin_wheel")} />
    <CTA title="รายละเอียด" icon="arrow-right" ghost onPress={() => goDetail("spin_wheel")} />
  </View>
</Card>

    </SafeAreaView>
  );
}

/* ====== Styles ====== */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "transparent", // ใช้ไล่สีจาก App.js
    paddingTop: 8,
    paddingHorizontal: 12,
  },

  headerRow: {
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  title: { color: COLOR.textStrong, fontSize: 22, fontWeight: "900" },
  resetRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  resetText: { color: COLOR.primary, fontSize: 12, fontWeight: "800" },

  /* Card */
  card: {
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: COLOR.card,
    marginBottom: 12,
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  cardInner: { padding: 14 },

  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(122,211,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  cardTitle: { color: COLOR.textStrong, fontSize: 16, fontWeight: "900" },
  cardSub: { color: COLOR.textSoft, fontSize: 12.5, marginTop: 2 },

  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rowLeft: { flexDirection: "row", alignItems: "center" },

  statChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: COLOR.chipBg,
    borderWidth: 1,
    borderColor: COLOR.chipBorder,
  },
  statChipText: { color: COLOR.primary, fontSize: 12, fontWeight: "900" },

  bullets: { marginTop: 10, gap: 4 },
  bullet: { color: COLOR.textSoft, fontSize: 12.5 },

  ctaRow: { marginTop: 12, flexDirection: "row", gap: 10 },
  cta: {
    height: 42,
    borderRadius: 999,
    overflow: "hidden",
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  ctaPrimary: {},
  ctaGhost: {
    borderWidth: 1.5,
    borderColor: COLOR.primary,
    backgroundColor: "transparent",
  },
  ctaContent: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 6 },
  ctaText: { fontWeight: "900", fontSize: 13.5 },
});
