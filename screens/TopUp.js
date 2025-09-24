// screens/TopUp.js
import React, { useMemo, useRef, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Dimensions,
  FlatList,
  Platform,
  Animated,
  Alert,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_RAD = 28;

/** 👉 เปลี่ยนเป็นภาพกล่องสุ่มของคุณเองได้:
 *   - แบบ local: const CRATE_IMG = require("../assets/img/crate3d.png");
 *   - แบบ url:   const CRATE_IMG = { uri: "https://..." };
 */
// แทนของเดิม
const STARTER_IMG = require("../assets/img/crate_gold_1.png"); // ใช้ไฟล์ที่คุณวางไว้
const VALUE_IMG = require("../assets/img/crate_gold_2.png"); // ใช้ไฟล์ที่คุณวางไว้
const PRO_IMG = require("../assets/img/crate_gold_3.png"); // ใช้ไฟล์ที่คุณวางไว้


/* ---------- Sparkles (ดาวระยิบระยับ) ---------- */
function Sparkles({ count = 4, delays = [0, 250, 500, 750] }) {
  const anims = useRef([...Array(count)].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const loops = anims.map((val, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration: 900, delay: delays[i % delays.length], useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.2, duration: 900, useNativeDriver: true }),
        ])
      )
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop && l.stop());
  }, [anims]);

  const spots = [
    { style: { top: 6, left: 8 }, size: 8 },
    { style: { top: 14, right: 10 }, size: 7 },
    { style: { bottom: 10, left: 16 }, size: 9 },
    { style: { bottom: 6, right: 14 }, size: 7 },
  ];

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.slice(0, count).map((p, i) => {
        const scale = anims[i].interpolate({ inputRange: [0, 1], outputRange: [0.85, 1.15] });
        const opacity = anims[i].interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] });
        return (
          <Animated.View key={i} style={[{ position: "absolute" }, p.style, { opacity, transform: [{ scale }] }]}>
            <Feather name="star" size={p.size} color="#FFFFFF" />
          </Animated.View>
        );
      })}
    </View>
  );
}

/* ---------- CoinIcon (เหรียญทองมีดาว) ---------- */
function CoinIcon({ size = 30 }) {
  const rim = Math.max(2, Math.round(size * 0.06));
  const innerInset = Math.round(size * 0.12);
  const starSize = Math.round(size * 0.5);
  return (
    <View style={{ width: size, height: size }}>
      <LinearGradient
        colors={["rgba(255,238,170,0.55)", "rgba(255,255,255,0.0)"]}
        start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: size / 2, transform: [{ scale: 1.12 }] }}
      />
      <LinearGradient
        colors={["#FFF8DA", "#FFE396", "#FFC66A"]}
        start={{ x: 0.15, y: 0.05 }} end={{ x: 0.85, y: 0.95 }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
      <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: size / 2, borderWidth: rim, borderColor: "rgba(255,255,255,0.75)" }} />
      <View
        style={{
          position: "absolute",
          left: innerInset / 2,
          top: innerInset / 2,
          width: size - innerInset,
          height: size - innerInset,
          borderRadius: (size - innerInset) / 2,
          borderWidth: Math.max(1, Math.round(size * 0.03)),
          borderColor: "rgba(180,120,40,0.25)",
        }}
      />
      <LinearGradient
        colors={["rgba(255,255,255,0.8)","rgba(255,255,255,0)"]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{
          position:"absolute", left:-size*0.15, top:size*0.05,
          width:size*0.8, height:size*0.28, borderRadius:size*0.14,
          transform:[{rotateZ:"-25deg"}], opacity:0.65
        }}
      />
      <View style={{ position:"absolute", left:(size-starSize)/2, top:(size-starSize)/2, width:starSize, height:starSize, alignItems:"center", justifyContent:"center" }}>
        <Feather name="star" size={starSize} color="#FFF6CC" />
      </View>
    </View>
  );
}

/* ---------- กล่องสุ่ม (ภาพ 3D) + light FX ---------- */
function Crate3DImage({ size = 120, count = 0, level = 1, tier }) {
  // เลือกรูปตาม tier ก่อน หากไม่ส่งมาให้ fallback ด้วย level
  const source = React.useMemo(() => {
    if (tier === "starter") return STARTER_IMG;
    if (tier === "value")   return VALUE_IMG;
    if (tier === "pro")     return PRO_IMG;
    return level >= 3 ? PRO_IMG : level === 2 ? VALUE_IMG : STARTER_IMG;
  }, [tier, level]);

  const auraOpacity = 0.22 + 0.12 * level;
  const beamOpacity = 0.28 + 0.12 * level;
  const sparkles = 2 + level * 2;

  return (
    <View style={{ width: size, height: size + 26, alignSelf: "center" }}>
      <LinearGradient
        colors={[`rgba(255,255,255,${beamOpacity})`, "rgba(255,255,255,0)"]}
        start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
        style={{
          position: "absolute",
          top: -size * 0.50,
          left: -size * 0.05,
          width: size * 1.1,
          height: size * 1.1,
          borderRadius: size,
          transform: [{ scaleX: 1.05 }],
        }}
      />
      <LinearGradient
        colors={["rgba(179,124,255,0.55)", "rgba(255,106,213,0.35)", "rgba(255,255,255,0)"]}
        start={{ x: 0.5, y: 0.2 }} end={{ x: 0.5, y: 1 }}
        style={{
          position: "absolute",
          top: size * 0.06,
          left: -size * 0.2,
          width: size * 1.4,
          height: size * 1.0,
          borderRadius: size,
          opacity: auraOpacity
        }}
      />
      <View style={{
        position: "absolute", bottom: 0, left: size * 0.05,
        width: size * 0.9, height: size * 0.2, borderRadius: size,
        backgroundColor: "rgba(0,0,0,0.35)", transform: [{ scaleY: 0.65 }], opacity: 0.6
      }} />
      <Image
        source={source}
        resizeMode="contain"
        style={{
          position: "absolute",
          top: size * 0.02,
          left: size * 0.02,
          width: size * 0.96,
          height: size * 0.96,
        }}
      />
      {/* ? กลางกล่อง */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 26, alignItems: "center", justifyContent: "center" }}
      >
        <LinearGradient
          colors={["rgba(179,124,255,0.60)", "rgba(179,124,255,0.0)"]}
          start={{ x: 0.5, y: 0.5 }} end={{ x: 0.5, y: 1 }}
          style={{ position: "absolute", width: size * 0.70, height: size * 0.70, borderRadius: size * 0.35, opacity: 0.55 }}
        />
        <Text style={{ fontSize: Math.round(size * 0.52), fontWeight: "900", color: "#FFF", textShadowColor: "rgba(124,77,255,0.9)", textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 }}>
          ?
        </Text>
      </View>
      {count > 0 && (
        <View style={{ position: "absolute", right: -6, top: -6, backgroundColor: "#7C4DFF", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, borderWidth: 1, borderColor: "rgba(255,255,255,0.7)" }}>
          <Text style={{ color:"#fff", fontWeight:"900" }}>x{count}</Text>
        </View>
      )}
      <Sparkles count={sparkles} />
    </View>
  );
}



/* ---------- Data ---------- */
const METHODS = [
  { id: "promptpay", label: "PromptPay QR", icon: "smartphone" },
  { id: "card", label: "บัตรเครดิต/เดบิต", icon: "credit-card" },
  { id: "wallet", label: "TrueMoney Wallet", icon: "smartphone" },
  { id: "xpay", label: Platform.OS === "ios" ? "Apple Pay" : "Google Pay", icon: "smartphone" },
];

const PACK_CATEGORIES = [
  {
    id: "starter",
    label: "Starter",
    packs: [
      { id: "s1", title: "STARTER BOX", price: 39,   coins: 50,    gems: [5, 10],    crates: 0,  promo: "แถมเพชรสุ่ม" },
      { id: "s2", title: "BASIC BOX",   price: 149,  coins: 200,   gems: [20, 50],   crates: 1,  promo: "แถมกล่องสุ่ม 1" },
    ],
  },
  {
    id: "value",
    label: "Value",
    packs: [
      { id: "v1", title: "VALUE BOX",   price: 299,  coins: 420,   gems: [40, 100],  crates: 1,  promo: "คุ้มค่า" },
      { id: "v2", title: "MEGA BOX",    price: 599,  coins: 900,   gems: [80, 160],  crates: 2,  promo: "กล่องสุ่ม x2" },
      { id: "v3", title: "ULTRA BOX",   price: 1499, coins: 2400,  gems: [150, 300], crates: 3,  promo: "โบนัสจัดเต็ม" },
    ],
  },
  {
    id: "pro",
    label: "Pro",
    packs: [
      { id: "p1", title: "PRO BOX",       price: 2999,  coins: 5000,   gems: [250, 420],   crates: 5,   promo: "VIP PASS 3 วัน" },
      { id: "p2", title: "ELITE BOX",     price: 7999,  coins: 14000,  gems: [700, 1200],  crates: 8,   promo: "VIP PASS 7 วัน" },
      { id: "p3", title: "MASTER BOX",    price: 19999, coins: 40000,  gems: [1500, 2500], crates: 12,  promo: "ธีมห้องหรู" },
      { id: "p4", title: "LEGENDARY BOX", price: 39999, coins: 70000,  gems: [2500, 4200], crates: 18,  promo: "ธีมห้อง + ไมค์สกิน" },
      { id: "p5", title: "ULTIMATE BOX",  price: 79000, coins: 100000, gems: [3500, 6000], crates: 25,  promo: "Super VIP 30 วัน" },
    ],
  },
];

/* ---------- Package card (Glass CLEAR + ปุ่มม่วง) ---------- */
function PackageCard({ item, active, onSelect }) {
  const level = item.price >= 20000 ? 3 : item.price >= 3000 ? 2 : 1;

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onSelect} style={{ width: SCREEN_WIDTH * 0.82, marginHorizontal: 8 }}>
      <View style={styles.pkgGlassShadow}>
        {/* กระจกใส: โปร่งกว่าเดิม, ไม่มีกรอบแข็ง */}
        <View style={styles.glassCard}>
          {/* ฟิล์มโปร่งบาง + ยิงไฮไลต์เฉียงให้ดูเป็นกระจกใส */}
          <LinearGradient
            colors={["rgba(255,255,255,0.30)", "rgba(255,255,255,0.10)"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={["rgba(255,255,255,0.85)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.glassHighlight}
          />

          {/* Header */}
          <View style={styles.pkgHeaderRow}>
            <Text style={styles.pkgTitleGlass}>{item.title}</Text>
            {active && (
              <View style={styles.activePillLight}>
                <Feather name="check" size={32} color="#6C3BFF" />
                <Text style={styles.activePillLightText}>เลือกอยู่</Text>
              </View>
            )}
          </View>

          {/* เว้นระยะด้านบนให้โปร่ง */}
          <View style={{ height: 10 }} />

          {/* กล่องสุ่มแบบภาพ 3D + FX */}
          <Crate3DImage size={200} count={item.crates} level={level} />

          {/* รายละเอียด */}
          <View style={styles.detailRow}>
            <CoinIcon size={24} />
            <Text style={styles.detailTextDark}>{item.coins.toLocaleString()} เหรียญทอง</Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="hexagon" size={18} color="#7C4DFF" />
            <Text style={styles.detailTextDark}>เพชรสุ่ม {item.gems[0]}–{item.gems[1]}</Text>
          </View>
          <View style={styles.detailRow}>
            <Feather name="gift" size={18} color="#B37CFF" />
            <Text style={styles.detailTextDark}>{item.promo}</Text>
          </View>

          {/* ปุ่มราคา — ม่วงเข้าธีม, ชิดขอบล่างการ์ด */}
          <TouchableOpacity activeOpacity={0.95} onPress={onSelect} style={styles.buyAbsoluteTapArea}>
            <LinearGradient
              colors={active ? ["#C89BFF", "#8E5CFF"] : ["#B37CFF", "#7C4DFF"]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.buyBarAbsolute}
            >
              <Text style={styles.buyTextPurple}>{item.price.toLocaleString()}฿</Text>
              <Feather name="chevrons-right" size={18} color="#FFFFFF" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function PackageCarousel({ data, selectedId, onSelect }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const viewCfg = useRef({ viewAreaCoveragePercentThreshold: 60 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length) setIndex(viewableItems[0].index ?? 0);
  }).current;

  return (
    <View>
      <FlatList
        ref={ref}
        data={data}
        keyExtractor={(it) => it.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToAlignment="center"
        decelerationRate="fast"
        contentContainerStyle={{ paddingHorizontal: (SCREEN_WIDTH - SCREEN_WIDTH * 0.82) / 2 }}
        renderItem={({ item }) => (
          <PackageCard item={item} active={selectedId === item.id} onPress={() => onSelect(item.id)} onSelect={() => onSelect(item.id)} />
        )}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewCfg}
      />
      <View style={styles.dotsRow}>
        {data.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotActive]} />)}
      </View>
    </View>
  );
}

/* ---------- MAIN ---------- */
export default function TopUp() {
  const navigation = useNavigation();

  const [method, setMethod] = useState("promptpay");
  const [catId, setCatId] = useState(PACK_CATEGORIES[0].id);
  const [packId, setPackId] = useState(PACK_CATEGORIES[0].packs[0].id);

  const cat = useMemo(() => PACK_CATEGORIES.find((c) => c.id === catId) || PACK_CATEGORIES[0], [catId]);
  const selectedPack = useMemo(() => (cat?.packs || []).find((p) => p.id === packId) || null, [cat, packId]);

  const onPay = () => {
    if (!selectedPack) return;
    Alert.alert(
      "ยืนยันการเติม",
      `วิธีชำระ: ${METHODS.find((m) => m.id === method)?.label}\nแพ็กเกจ: ${selectedPack.price.toLocaleString()}฿ → ${selectedPack.coins.toLocaleString()} เหรียญ + กล่องสุ่ม x${selectedPack.crates}`,
      [{ text: "ยกเลิก", style: "cancel" }, { text: "ยืนยัน", onPress: () => {} }]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Feather name="chevron-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>เติมเหรียญทอง</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 24 }}>
        {/* วิธีชำระ */}
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>เลือกวิธีชำระเงิน</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8 }}>
          {METHODS.map((m, idx) => {
            const active = method === m.id;
            return (
              <TouchableOpacity key={m.id} onPress={() => setMethod(m.id)} activeOpacity={0.9} style={[styles.methodItem, idx === 0 && { marginLeft: 0 }]}>
                <LinearGradient
                  colors={active ? ["#7C4DFF", "#B37CFF"] : ["rgba(255,255,255,0.18)", "rgba(255,255,255,0.10)"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={[styles.methodGrad, active && { borderColor: "rgba(255,255,255,0.55)", transform: [{ scale: 1.03 }] }]}
                >
                  <Feather name={m.icon} size={16} color="#fff" />
                  <Text style={styles.methodText}>{m.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* หมวดแพ็กเกจ */}
        <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>เลือกหมวดแพ็กเกจ</Text></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 6 }}>
          {PACK_CATEGORIES.map((c) => {
            const active = c.id === catId;
            return (
              <TouchableOpacity key={c.id} onPress={() => { setCatId(c.id); setPackId(c.packs[0].id); }} activeOpacity={0.9} style={{ marginRight: 10 }}>
                <LinearGradient
                  colors={active ? ["#B37CFF", "#FF6AD5"] : ["rgba(255,255,255,0.24)", "rgba(255,255,255,0.12)"]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={[styles.catPill, active && { borderColor: "rgba(255,255,255,0.65)" }]}
                >
                  <Text style={styles.catPillText}>{c.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* การ์ดแพ็กเกจ (กระจกใส + ปุ่มม่วง) */}
        <PackageCarousel data={cat.packs} selectedId={packId} onSelect={setPackId} />

        {/* สรุป & ปุ่มชำระ (โทนม่วง) */}
        <View style={{ paddingHorizontal: 16, marginTop: 10 }}>
          <View style={styles.summaryCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryLabel}>แพ็กเกจที่เลือก</Text>
              <Text style={styles.summaryValue}>
                {selectedPack?.title} — {selectedPack?.price?.toLocaleString()}฿
              </Text>
              <Text style={styles.summarySub}>
                {selectedPack?.coins?.toLocaleString()} เหรียญ + เพชรสุ่ม {selectedPack?.gems?.[0]}–{selectedPack?.gems?.[1]} + กล่องสุ่ม x{selectedPack?.crates}
              </Text>
            </View>
            <View style={{ alignItems: "center", justifyContent: "center" }}>
              <CoinIcon size={36} />
            </View>
          </View>

          <TouchableOpacity activeOpacity={0.95} onPress={onPay} style={{ marginTop: 12 }}>
            <LinearGradient colors={["#B37CFF", "#7C4DFF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.payBtn}>
              <Feather name="credit-card" size={16} color="#fff" />
              <Text style={styles.payBtnText}>ชำระเงิน {selectedPack ? `(${selectedPack.price.toLocaleString()}฿)` : ""}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent" },

  headerRow: {
    paddingHorizontal: 8, paddingTop: 6, paddingBottom: 6,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between",
  },
  backBtn: {
    width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)", borderWidth: 1, borderColor: "rgba(255,255,255,0.2)", marginLeft: 8,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "800" },

  sectionHeader: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 6, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "800" },

  /* วิธีชำระ */
  methodItem: { marginRight: 10, marginLeft: 16 },
  methodGrad: {
    height: 40, paddingHorizontal: 12, borderRadius: 999,
    alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8,
    borderWidth: 1, borderColor: "rgba(255,255,255,0.22)",
  },
  methodText: { color: "#fff", fontWeight: "800", fontSize: 12.5 },

  /* หมวด */
  catPill: { paddingHorizontal: 14, height: 36, borderRadius: 999, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.24)" },
  catPillText: { color: "#fff", fontWeight: "800" },

  /* การ์ดกระจกใส */
  pkgGlassShadow: {
    borderRadius: CARD_RAD,
    overflow: Platform.OS === "android" ? "hidden" : "visible",
    shadowColor: "#D8C9FF",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  glassCard: {
    minHeight: 440,
    borderRadius: CARD_RAD,
    overflow: "hidden",
    paddingTop: 16,
    paddingHorizontal: 16,
    paddingBottom: 72, // พื้นที่ปุ่มด้านล่าง
    backgroundColor: "rgba(255,255,255,0.14)", // โปร่งขึ้น (กระจกใส)
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",     // ขอบนิ่มๆ ให้เหมือนกระจก
  },
  glassHighlight: {
    position: "absolute",
    left: -30,
    top: -16,
    width: "68%",
    height: "50%",
    borderTopLeftRadius: CARD_RAD,
    borderBottomRightRadius: CARD_RAD * 1.2,
    transform: [{ rotateZ: "-14deg" }],
    opacity: 0.30,
  },

  /* หัวข้อในการ์ด */
  pkgHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pkgTitleGlass: { color: "#6C3BFF", fontSize: 14, fontWeight: "900", letterSpacing: 0.4 },
  activePillLight: {
    flexDirection: "row", gap: 6, backgroundColor: "rgba(240, 255, 77, 0.38)",
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999,
    borderWidth: 0.5, borderColor: "rgba(124,77,255,0.28)", alignItems: "center",
  },
  activePillLightText: { color: "#6C3BFF", fontWeight: "900", fontSize: 18 },

  /* รายละเอียด */
  detailRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10 },
  detailTextDark: { color: "#2E2640", fontSize: 13.5, fontWeight: "700" },

  /* ปุ่มราคา (ม่วง) */
  buyAbsoluteTapArea: { position: "absolute", left: 16, right: 16, bottom: 16 },
  buyBarAbsolute: { height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  buyTextPurple: { color: "#FFFFFF", fontWeight: "900", fontSize: 16 },

  /* จุดบอกหน้า carousel */
  dotsRow: { flexDirection: "row", alignSelf: "center", marginTop: 10, gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive: { backgroundColor: "#fff" },

  /* สรุป */
  summaryCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    gap: 12,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  summaryLabel: { color: "rgba(255,255,255,0.85)", fontSize: 12 },
  summaryValue: { color: "#fff", fontSize: 15, fontWeight: "900" },
  summarySub: { color: "rgba(255,255,255,0.9)", fontSize: 12, marginTop: 2 },

  /* ปุ่มชำระ (ม่วง) */
  payBtn: { height: 46, borderRadius: 12, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8 },
  payBtnText: { color: "#fff", fontSize: 15, fontWeight: "900" },
});
