// screens/Home.js
import React, { useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  ImageBackground,
  FlatList,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

/* ===== Theme (pastel light on cards) ===== */
const COLOR = {
  textStrong: "#2B2250",
  textSoft: "#6F6C8F",
  card: "#FFFFFF",
  cardBorder: "rgba(106,90,224,0.14)",
  primary: "#6A5AE0",
  primary2: "#8F7CFF",
  accentPink: "#FFD8EC",
  accentGradA: "#7C4DFF",
  accentGradB: "#B37CFF",
  progressA: "#B37CFF",
  progressB: "#FF6AD5",
};

/* -------------------- สไลด์กิจกรรม (ด้านบนสุด) -------------------- */
function ActivityCarousel() {
  const navigation = useNavigation();
  const ref = useRef(null);
  const [index, setIndex] = React.useState(0);

  const activities = useMemo(
    () => [
      {
        id: "a1",
        title: "ล็อกอินประจำวัน",
        desc: "เช็คอินทุกวัน รับรางวัลต่อเนื่อง",
        img: "https://images.unsplash.com/photo-1525182008055-f88b95ff7980?q=80&w=1800&auto=format&fit=crop",
        to: { screen: "Profile" },
        level: 3,
      },
      {
        id: "a2",
        title: "เติมเงินประจำวัน",
        desc: "สะสมครบ รับกล่องสุ่มโบนัส",
        img: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?q=80&w=1800&auto=format&fit=crop",
        to: { screen: "TopUp" },
        level: 2,
      },
      {
        id: "a3",
        title: "ส่งของขวัญประจำวัน",
        desc: "ส่งครบตามขั้น รับรางวัลพิเศษ",
        img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=1800&auto=format&fit=crop",
        to: { screen: "ActivityCenter" },
        level: 4,
      },
    ],
    []
  );

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length) setIndex(viewableItems[0].index ?? 0);
  }).current;
  const viewCfg = useRef({ viewAreaCoveragePercentThreshold: 60 });

  // Auto slide
  useEffect(() => {
    const t = setInterval(() => {
      const next = (index + 1) % activities.length;
      setIndex(next);
      ref.current?.scrollToIndex({ index: next, animated: true });
    }, 4000);
    return () => clearInterval(t);
  }, [index, activities.length]);

  const Ladder = ({ filled = 0, total = 5 }) => (
    <View style={styles.ladderRow}>
      {Array.from({ length: total }).map((_, i) => (
        <View key={i} style={[styles.ladderStep, i < filled && styles.ladderStepActive]} />
      ))}
    </View>
  );

  return (
    <View>
      <FlatList
        ref={ref}
        data={activities}
        keyExtractor={(i) => i.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewCfg.current}
        renderItem={({ item, index: i }) => (
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => navigation.navigate(item.to.screen, item.to.params)}
            style={[styles.activityWrap, i === 0 && { marginLeft: 16 }]}
          >
            <ImageBackground source={{ uri: item.img }} style={styles.activityBg} imageStyle={styles.activityBgImg}>
              {/* พาเนลนวล ๆ เพื่อให้ตัวหนังสือสีเข้มอ่านง่ายบนภาพ */}
              <View style={styles.activityPanel}>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{item.title}</Text>
                  <Text style={styles.activityDesc} numberOfLines={2}>
                    {item.desc}
                  </Text>
                  <Ladder filled={item.level} />
                  <View style={styles.activityCta}>
                    <Text style={styles.activityCtaText}>ดูรายละเอียด</Text>
                    <Feather name="chevron-right" size={16} color={COLOR.textStrong} />
                  </View>
                </View>
              </View>
            </ImageBackground>
          </TouchableOpacity>
        )}
      />
      {/* dots */}
      <View style={styles.dotsRow}>
        {Array.from({ length: 3 }).map((_, i) => (
          <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
        ))}
      </View>
    </View>
  );
}

/* -------------------- หน้า Home -------------------- */
export default function Home() {
  const navigation = useNavigation();

  // Mock สถานะโปรโมชัน
  const targetBaht = 300;
  const currentBaht = 120;
  const progress = Math.min(currentBaht / targetBaht, 1);

  const rewards = useMemo(
    () => [
      { id: "r1", title: "เพชร x50", icon: "gift" }, // ใช้ gift แทน diamond
      { id: "r2", title: "VIP 7 วัน", icon: "star" },
      { id: "r3", title: "สกินไมค์", icon: "mic" },
      { id: "r4", title: "ธีมห้องหรู", icon: "music" },
    ],
    []
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={{ flex: 1, backgroundColor: "transparent" }}
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ✅ สไลด์กิจกรรมอยู่บนสุด */}
        <ActivityCarousel />

        {/* Hero: โปรโมชัน Top-up */}
        <View style={styles.heroWrap}>
          <View style={styles.heroCard}>
            <View style={styles.heroHeader}>
              <View style={styles.heroTitleRow}>
                <Feather name="zap" size={18} color={COLOR.primary} />
                <Text style={styles.heroTitle}>Top-Up สะสมรางวัล</Text>
              </View>
              <View style={styles.pill}>
                <Text style={styles.pillText}>พิเศษช่วงนี้</Text>
              </View>
            </View>

            <Text style={styles.heroSubtitle}>
              เติมครบทุกๆ {targetBaht}฿ รับกล่องสุ่มรางวัลสุดเอ็กซ์คลูซีฟ ✨
            </Text>

            {/* Progress */}
            <View style={styles.progressRow}>
              <Text style={styles.progressText}>
                {currentBaht}฿ / {targetBaht}฿
              </Text>
              <Text style={styles.progressTextRight}>
                เหลืออีก {Math.max(targetBaht - currentBaht, 0)}฿
              </Text>
            </View>
            <View style={styles.progressBar}>
              <LinearGradient
                colors={[COLOR.progressA, COLOR.progressB]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${progress * 100}%` }]}
              />
            </View>

            {/* CTA */}
            <View style={styles.ctaRow}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.btnPrimary}
                onPress={() => navigation.navigate("TopUp")}
              >
                <LinearGradient
                  colors={[COLOR.accentGradA, COLOR.accentGradB]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.btnPrimaryGrad}
                >
                  <Feather name="credit-card" size={16} color="#fff" />
                  <Text style={styles.btnPrimaryText}>เติมเงินตอนนี้</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.btnGhost}
                onPress={() => navigation.navigate("SongSelection")}
              >
                <Feather name="music" size={16} color={COLOR.primary} />
                <Text style={styles.btnGhostText}>เลือกเพลงเลย</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ของรางวัล/สิทธิประโยชน์ */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>สิทธิประโยชน์ที่ร่วมรายการ</Text>
          <TouchableOpacity activeOpacity={0.8}>
            <Text style={styles.sectionMore}>รายละเอียด</Text>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
          {rewards.map((r, idx) => (
            <View key={r.id} style={[styles.rewardCard, idx === 0 && { marginLeft: 16 }]}>
              
              <View style={styles.rewardGrad}>
              <Feather name={r.icon} size={194} 
                  style={{position:'absolute', marginTop:20, right:-50,color:"#d977573d",transform:"rotate(-30deg)"}} />
                <View style={styles.rewardIconWrap}>
                  <Feather name={r.icon} size={24} color={COLOR.primary} />
                </View>
                <Text style={styles.rewardText} numberOfLines={1}>
                  {r.title}
                </Text>
                <TouchableOpacity activeOpacity={0.9} style={styles.rewardBtn}>
                  <LinearGradient
                    colors={[COLOR.accentGradA, COLOR.accentGradB]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.rewardBtnGrad}
                  >
                    <Text style={styles.rewardBtnText}>แลก</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <View style={{ width: 16 }} />
        </ScrollView>

        {/* ขั้นตอนการร่วมกิจกรรม */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>ร่วมสนุกยังไง?</Text>
        </View>
        <View style={styles.stepsWrap}>
          <Step index={1} icon="credit-card" text="เติมเงินเข้าบัญชี Tallalla" />
          <Step index={2} icon="trending-up" text="ยอดเติมสะสมครบตามเกณฑ์" />
          <Step index={3} icon="gift" text="รับกล่องสุ่ม/สิทธิพิเศษทันที" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* Helper: Step item */
function Step({ index, icon, text }) {
  return (
    <View style={styles.stepRow}>
      <View style={styles.stepIndex}>
        <Text style={styles.stepIndexText}>{index}</Text>
      </View>
      <Feather name={icon} size={16} color={COLOR.primary} />
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

/* -------------------- Styles -------------------- */
const CARD_RAD = 16;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" },

  /* Activity Slider */
  activityWrap: {
    width: SCREEN_WIDTH * 0.84,
    height: 170,
    marginRight: 12,
    marginTop: 10,
    borderRadius: 18,
    overflow: "hidden",
  },
  activityBg: { flex: 1, justifyContent: "flex-end" },
  activityBgImg: { resizeMode: "cover", borderRadius: 18 },
  // พาเนลนวล ๆ สำหรับข้อความเข้ม
  activityPanel: {
    padding: 12,
    backgroundColor: "rgba(255,255,255,0.72)",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  activityContent: { },
  activityTitle: {
    color: COLOR.textStrong,
    fontWeight: "900",
    fontSize: 18,
    marginBottom: 4,
  },
  activityDesc: {
    color: COLOR.textSoft,
    fontSize: 13.5,
  },
  ladderRow: { flexDirection: "row", gap: 6, marginTop: 10, marginBottom: 12 },
  ladderStep: {
    flex: 1,
    height: 6,
    borderRadius: 6,
    backgroundColor: "rgba(106,90,224,0.18)",
  },
  ladderStepActive: { backgroundColor: COLOR.primary },
  activityCta: {
    alignSelf: "flex-start",
    backgroundColor: COLOR.accentPink,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activityCtaText: { color: COLOR.textStrong, fontWeight: "900", fontSize: 12 },

  dotsRow: {
    position: "absolute",
    bottom: 6,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.45)" },
  dotActive: { backgroundColor: "#fff" },

  /* Hero */
  heroWrap: { paddingHorizontal: 16, paddingTop: 8, marginBottom: 6 },
  heroCard: {
    borderRadius: CARD_RAD,
    padding: 16,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: COLOR.card,
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    overflow: "hidden",
  },
  heroHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  heroTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  heroTitle: { color: COLOR.textStrong, fontSize: 18, fontWeight: "900", letterSpacing: 0.3 },
  pill: {
    backgroundColor: "#EEF0FF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
  },
  pillText: { color: COLOR.primary, fontSize: 11, fontWeight: "900" },
  heroSubtitle: { color: COLOR.textSoft, marginTop: 10, fontSize: 13.5 },

  progressRow: { marginTop: 12, flexDirection: "row", justifyContent: "space-between" },
  progressText: { color: COLOR.textStrong, fontSize: 12 },
  progressTextRight: { color: COLOR.textStrong, fontSize: 12 },
  progressBar: {
    height: 10,
    borderRadius: 8,
    backgroundColor: "rgba(106,90,224,0.12)",
    overflow: "hidden",
    marginTop: 6,
  },
  progressFill: { height: "100%", borderRadius: 8 },

  ctaRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  btnPrimary: { flex: 1 },
  btnPrimaryGrad: {
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  btnPrimaryText: { color: "#fff", fontWeight: "900", fontSize: 14 },
  btnGhost: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: COLOR.card,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  btnGhostText: { color: COLOR.primary, fontWeight: "900", fontSize: 14 },

  /* Rewards */
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  sectionTitle: { color: COLOR.textStrong, fontSize: 16, fontWeight: "900" },
  sectionMore: { color: COLOR.primary, fontSize: 12, fontWeight: "900" },
  hScroll: { paddingRight: 8 },
  rewardCard: { width: SCREEN_WIDTH * 0.5, marginRight: 12 },
  rewardGrad: {
    padding: 14,
    borderRadius: CARD_RAD,
    overflow:"hidden",
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    backgroundColor: COLOR.card,
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  rewardIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF0FF",
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
    marginBottom: 10,
  },
  rewardText: { color: COLOR.textStrong, fontWeight: "900", marginBottom: 10 },
  rewardBtn: {},
  rewardBtnGrad: { height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rewardBtnText: { color: "#fff", fontWeight: "900" },

  /* Steps */
  stepsWrap: { paddingHorizontal: 16, paddingTop: 4, gap: 10 },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLOR.card,
    borderColor: COLOR.cardBorder,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    shadowColor: "#5F6AE2",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  stepIndex: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF0FF",
    borderWidth: 1,
    borderColor: COLOR.cardBorder,
  },
  stepIndexText: { color: COLOR.primary, fontWeight: "900", fontSize: 12 },
  stepText: { color: COLOR.textStrong, fontSize: 13.5, flex: 1 },
});
