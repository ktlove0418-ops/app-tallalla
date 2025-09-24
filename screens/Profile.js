// screens/Profile.js
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  ImageBackground,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Switch,
} from "react-native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const Tab = createMaterialTopTabNavigator();

/* ---------------- Themes ---------------- */
const THEMES = {
  light: {
    text: "#111827",
    subtext: "#6B7280",
    card: "#FFFFFF",
    cardBorder: "rgba(17,17,17,0.08)",
    chip: "rgba(17,17,17,0.05)",
    dot: "rgba(0,0,0,0.35)",
  },
  dark: {
    text: "#F9FAFB",
    subtext: "rgba(255,255,255,0.72)",
    card: "#2D2E33",
    cardBorder: "rgba(255,255,255,0.10)",
    chip: "rgba(255,255,255,0.08)",
    dot: "rgba(255,255,255,0.45)",
  },
};

// สีหลักคงเดิม (พาสเทล)
const COLOR = {
  primary: "#6A5AE0",
  primary2: "#8F7CFF",
  sky: "#7AD3FF",
};

/* ---------- กรอบอวาตาร์ (static require) ---------- */
const FRAME_ASSETS = {
  gold: require("../assets/frames/frame_gold.png"),
  neon: require("../assets/frames/frame_neon.png"),
  stars: require("../assets/frames/frame_stars.png"),
  rose: require("../assets/frames/frame_rose.png"),
  vip: require("../assets/frames/frame_vip.png"),
  wings: require("../assets/frames/frame_wings.png"),
};
const FRAME_KEYS = Object.keys(FRAME_ASSETS);

/* ---------- mock data ---------- */
const COVER_IMAGES = [
  { id: "c1", uri: "https://images.unsplash.com/photo-1519677100203-a0e668c92439?q=80&w=2070&auto=format&fit=crop" },
  { id: "c2", uri: "https://images.unsplash.com/photo-1506157786151-b8491531f063?q=80&w=2100&auto=format&fit=crop" },
  { id: "c3", uri: "https://images.unsplash.com/photo-1501612780327-45045538702b?q=80&w=2100&auto=format&fit=crop" },
];
const SAMPLE_AVATAR =
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=1200&auto=format&fit=crop";
const USER = { uid: "UID-9F3A7C12", name: "Lorenzo Merlino", status: "ออนไลน์" };

/* ---------------- Header ---------------- */
function ProfileHeader({
  theme,
  dark,
  onToggleDark,
  selectedFrameSrc,
  onCycleFrame,
}) {
  const HEADER_H = 220;
  const AVATAR_SIZE = 92;

  const [index, setIndex] = useState(0);
  const listRef = useRef(null);
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length) setIndex(viewableItems[0].index ?? 0);
  }).current;
  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 60 });

  // ✅ Auto slide ปก
  useEffect(() => {
    const t = setInterval(() => {
      const next = (index + 1) % COVER_IMAGES.length;
      setIndex(next);
      listRef.current?.scrollToIndex({ index: next, animated: true });
    }, 3500);
    return () => clearInterval(t);
  }, [index]);

  return (
    <View>
      {/* Cover + toggle bar */}
      <View style={[styles.coverWrap, { height: HEADER_H }]}>
        <FlatList
          ref={listRef}
          data={COVER_IMAGES}
          keyExtractor={(i) => i.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={viewConfigRef.current}
          onViewableItemsChanged={onViewableItemsChanged}
          renderItem={({ item }) => (
            <ImageBackground
              source={{ uri: item.uri }}
              style={[styles.coverImage, { height: HEADER_H }]}
            >
              <LinearGradient
                colors={["rgba(0,0,0,0.45)", "rgba(0,0,0,0.05)", "rgba(0,0,0,0.45)"]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </ImageBackground>
          )}
        />

        {/* Top actions (ขวาบน) */}
        <View style={styles.coverTopBar}>
          <TouchableOpacity
            onPress={onToggleDark}
            activeOpacity={0.9}
            style={[
              styles.topBtn,
              { backgroundColor: "rgba(0,0,0,0.35)", borderColor: "rgba(255,255,255,0.2)" },
            ]}
          >
            <Feather name={dark ? "sun" : "moon"} size={16} color="#fff" />
            <Text style={styles.topBtnText}>{dark ? "Light" : "Dark"}</Text>
          </TouchableOpacity>
        </View>

        {/* Dots */}
        <View style={styles.dotsRow}>
          {COVER_IMAGES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: i === index ? "#fff" : THEMES.dark.dot },
              ]}
            />
          ))}
        </View>
      </View>

      {/* Avatar floating */}
      <View
        style={[
          styles.avatarWrapBase,
          {
            top: HEADER_H /2+ (AVATAR_SIZE/2) / 2,
            left: SCREEN_WIDTH / 2 - AVATAR_SIZE / 2,
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: AVATAR_SIZE / 2,
            zIndex:1
          },
        ]}
      >
        <Image
          source={{ uri: SAMPLE_AVATAR }}
          style={{
            width: AVATAR_SIZE,
            height: AVATAR_SIZE,
            borderRadius: AVATAR_SIZE / 2,
            borderWidth: 2,
            borderColor: "rgba(255,255,255,0.95)",
          }}
        />
        {selectedFrameSrc && (
          <Image
            source={selectedFrameSrc}
            style={{
              position: "absolute",
              width: AVATAR_SIZE + 18,
              height: AVATAR_SIZE + 18,
              top: -9,
              left: -9,
              resizeMode: "contain",
            }}
            pointerEvents="none"
          />
        )}

        {/* ปุ่มเปลี่ยนธีมอวาตาร์ (กรอบ) 
        <TouchableOpacity
          onPress={onCycleFrame}
          activeOpacity={0.9}
          style={styles.cycleFrameBtn}
        >
          <Feather name="aperture" size={14} color="#111" />
        </TouchableOpacity>
        */}
        {/* ตาราสัญลักณ์ */}
        <TouchableOpacity
          onPress={onCycleFrame}
          activeOpacity={0.9}
          style={styles.starFrameBtn}
        >
          <Feather name="star" size={24} color="rgb(255, 255, 255)" />
        </TouchableOpacity>
        
      </View>

      {/* ✅ การ์ดรองหลังโปรไฟล์ + แถบตกแต่งบนการ์ด */}
      <View
        style={[
          styles.profileCard,
          { backgroundColor: theme.card, borderColor: theme.cardBorder,marginTop: -40 },
        ]}
      >
        {/* bar ตกแต่งบนการ์ด */}
        <LinearGradient
          colors={["#FF7AD9", "#8C7CFF", "#7AD3FF"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.cardTopAccent}
        />

        {/* ข้อมูลหลัก */}
        <View style={styles.infoWrap}>
          <Text style={[styles.nameText, { color: theme.text }]} numberOfLines={1}>
            {USER.name}
          </Text>

          <View style={styles.uidRow}>
            <Feather name="key" size={14} color={theme.subtext} />
            <Text style={[styles.uidText, { color: theme.subtext }]}>{USER.uid}</Text>
            <View style={{ width: 6 }} />
            <View style={styles.uidCopyBtn}>
              <Feather name="copy" size={12} color="#111" />
            </View>
          </View>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusDot,
                USER.status === "ออนไลน์" ? styles.dotOnline : styles.dotOffline,
              ]}
            />
            <Text style={[styles.statusText, { color: theme.subtext }]}>{USER.status}</Text>
          </View>
        </View>

        {/* สถิติ (3 คอลัมน์) */}
        <View style={[styles.statsRow, { borderTopColor: theme.cardBorder }]}>
          {[
            { label: "Games", value: "67" },
            { label: "Followers", value: "12K" },
            { label: "Following", value: "150" },
          ].map((s, i) => (
            <View key={i} style={styles.statCell}>
              <Text style={[styles.statValue, { color: theme.text }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.subtext }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/* ---------------- Reusable Row ---------------- */
const Row = ({ icon, title, subtitle, right, onPress, theme }) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={[styles.row, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
    <View style={styles.rowLeft}>
      <View style={[styles.rowIcon, { backgroundColor: "rgba(122,211,255,0.18)" }]}>
        <Feather name={icon} size={18} color={COLOR.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: theme.text }]}>{title}</Text>
        {subtitle ? <Text style={[styles.rowSub, { color: theme.subtext }]}>{subtitle}</Text> : null}
      </View>
    </View>
    <View style={styles.rowRight}>
      {right ?? <Feather name="chevron-right" size={18} color={theme.subtext} />}
    </View>
  </TouchableOpacity>
);

/* ---------------- Small UI ---------------- */
function TokenBadge({ label, value, colors, theme }) {
  return (
    <View style={styles.tokenItem}>
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tokenCircle}>
        <Feather name="star" size={16} color="#2E1F55" />
      </LinearGradient>
      <View style={{ marginLeft: 10 }}>
        <Text style={[styles.tokenValue, { color: theme.text }]}>{value.toLocaleString()}</Text>
        <Text style={[styles.tokenLabel, { color: theme.subtext }]}>{label}</Text>
      </View>
    </View>
  );
}

/* ---------------- Accordion ---------------- */
function Accordion({ title, subtitle, initiallyOpen = false, children, rightCorner, theme }) {
  const [open, setOpen] = useState(initiallyOpen);
  return (
    <View style={[styles.accordionWrap, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <TouchableOpacity activeOpacity={0.95} onPress={() => setOpen((v) => !v)} style={styles.accordionHeader}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.accordionTitle, { color: theme.text }]}>{title}</Text>
          {!!subtitle && <Text style={[styles.accordionSub, { color: theme.subtext }]}>{subtitle}</Text>}
        </View>
        {rightCorner}
        <Feather name={open ? "chevron-up" : "chevron-down"} size={18} color={COLOR.primary} />
      </TouchableOpacity>
      {open && <View style={styles.accordionBody}>{children}</View>}
    </View>
  );
}

/* ---------------- ItemCard (inventory grid) ---------------- */
function ItemCard({ item, active, onUse, theme }) {
  const imgSrc = typeof item.preview === "number" ? item.preview : { uri: item.preview };
  return (
    <TouchableOpacity activeOpacity={0.92} onPress={() => onUse(item)} style={[styles.itemCard, { backgroundColor: theme.card, borderColor: theme.cardBorder }]}>
      <Image source={imgSrc} style={styles.itemPreview} resizeMode="cover" />
      <View style={styles.itemMeta}>
        <Text numberOfLines={1} style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
        <Text numberOfLines={1} style={[styles.itemSource, { color: theme.subtext }]}>
          {item.source === "free" ? "ฟรีจากระบบ" : item.source === "event" ? "กิจกรรม" : "สุ่มจากเติมเงิน"} • {item.days === "permanent" ? "ถาวร" : `เหลือ ${item.days} วัน`}
        </Text>
      </View>
      {active && (
        <View style={[styles.activeBadge, { borderColor: theme.cardBorder, backgroundColor: "rgba(238,240,255,0.9)" }]}>
          <Feather name="check" size={12} color={COLOR.primary} />
          <Text style={styles.activeBadgeText}>กำลังใช้งาน</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

/* ---------------- Tabs Content ---------------- */
function ProfileSettingsTab({ theme }) {
  return (
    <ScrollView nestedScrollEnabled contentContainerStyle={styles.tabContent}>
      <Row theme={theme} icon="user" title="แก้ไขชื่อแสดง" subtitle="ตั้งชื่อให้คนจำได้ง่าย" onPress={() => {}} />
      <Row theme={theme} icon="image" title="เปลี่ยนรูปโปรไฟล์" onPress={() => {}} />
      <Row theme={theme} icon="image" title="เปลี่ยนภาพปก" subtitle="เลือกรูปใหม่สำหรับสไลด์" onPress={() => {}} />
      <Row theme={theme} icon="type" title="แก้ไขสถานะ" subtitle="บอกเพื่อนๆ ว่าคุณกำลังรู้สึกอย่างไร" onPress={() => {}} />
      <Row theme={theme} icon="lock" title="ความเป็นส่วนตัว" subtitle="ใครมองเห็นโปรไฟล์คุณได้บ้าง" onPress={() => {}} />
    </ScrollView>
  );
}

function InventoryTab({ onPickFrame, selectedFrameKey, theme }) {
  const balances = { gold: 12450, diamond: 320, silver: 8800 };

  const frames = FRAME_KEYS.map((key, i) => ({
    id: key,
    name: `กรอบโปรไฟล์ ${i + 1}`,
    preview: FRAME_ASSETS[key],
    source: i % 3 === 0 ? "free" : i % 3 === 1 ? "topup" : "event",
    days: i % 2 === 0 ? 30 : "permanent",
  }));

  const mk = (n, seed, label) =>
    [...Array(n)].map((_, i) => ({
      id: `${label}-${i + 1}`,
      name: `${label} ${i + 1}`,
      preview: `https://picsum.photos/seed/${seed}-${i + 1}/480/320`,
      source: i % 3 === 0 ? "topup" : i % 3 === 1 ? "event" : "free",
      days: i % 2 === 0 ? 30 : 15,
    }));
  const bubbles = mk(6, "bubble", "กรอบข้อความ");
  const enterFx = mk(6, "enter", "เอฟเฟ็กต์เข้า");
  const gifts = mk(6, "gift", "ของขวัญพิเศษ");

  const [activeFrame, setActiveFrame] = useState(selectedFrameKey || null);
  const [activeBubble, setActiveBubble] = useState(null);
  const [activeFx, setActiveFx] = useState(null);
  const [activeGift, setActiveGift] = useState(null);

  const onUse = (item, setter) => {
    setter(item.id);
    if (onPickFrame && frames.find((f) => f.id === item.id)) onPickFrame(item.id);
  };

  const renderGrid = (items, activeId, onPress) => (
    <View style={styles.gridWrap}>
      {items.map((it) => (
        <ItemCard key={it.id} item={it} active={activeId === it.id} onUse={() => onPress(it)} theme={theme} />
      ))}
    </View>
  );

  return (
    <ScrollView nestedScrollEnabled contentContainerStyle={styles.tabContent}>
      <Accordion
        theme={theme}
        title="กระเป๋าเหรียญ"
        subtitle="ยอดสะสมของคุณ"
        initiallyOpen
        rightCorner={<Feather name="wallet" size={18} color={COLOR.primary} style={{ marginRight: 8 }} />}
      >
        <View style={[styles.walletCard, { backgroundColor: theme.chip, borderColor: theme.cardBorder }]}>
          <TokenBadge theme={theme} label="เหรียญทอง" value={balances.gold} colors={["#FFEDB2", "#FFC86A"]} />
          <TokenBadge theme={theme} label="เพชร" value={balances.diamond} colors={["#C6B8FF", "#8E5CFF"]} />
          <TokenBadge theme={theme} label="เหรียญเงิน" value={balances.silver} colors={["#E8ECF3", "#C6D0E1"]} />
        </View>
      </Accordion>

      <Accordion theme={theme} title="กรอบโปรไฟล์" subtitle="มาจากระบบ/สุ่มเติมเงิน/กิจกรรม">
        {renderGrid(frames, activeFrame, (it) => onUse(it, setActiveFrame))}
      </Accordion>

      <Accordion theme={theme} title="กรอบข้อความ" subtitle="ตกแต่งบับเบิลแชทของคุณ">
        {renderGrid(bubbles, activeBubble, (it) => onUse(it, setActiveBubble))}
      </Accordion>

      <Accordion theme={theme} title="เอฟเฟ็กต์เข้า KTV/ Solo" subtitle="ประกาย/ลำแสงขณะเข้าห้อง">
        {renderGrid(enterFx, activeFx, (it) => onUse(it, setActiveFx))}
      </Accordion>

      <Accordion theme={theme} title="ของขวัญพิเศษ" subtitle="ส่งให้เพื่อนในห้องหรือหน้าโปรไฟล์">
        {renderGrid(gifts, activeGift, (it) => onUse(it, setActiveGift))}
      </Accordion>
    </ScrollView>
  );
}

function SystemSettingsTab({ theme }) {
  const [noti, setNoti] = useState(true);
  const [darkToggle, setDarkToggle] = useState(true);
  const [dataSave, setDataSave] = useState(false);
  const [dataStatus, setDataStatus] = useState(false);

  return (
    <ScrollView nestedScrollEnabled contentContainerStyle={styles.tabContent}>
      <Row theme={theme} icon="bell" title="การแจ้งเตือน" subtitle={noti ? "เปิดอยู่" : "ปิดอยู่"} right={<Switch value={noti} onValueChange={setNoti} />} />
      <Row theme={theme} icon="moon" title="ธีมมืด (ตัวอย่างหน้า Setting)" subtitle={darkToggle ? "ใช้งานอยู่" : "ปิดอยู่"} right={<Switch value={darkToggle} onValueChange={setDarkToggle} />} />
      <Row theme={theme} icon="download" title="โหมดประหยัดดาต้า" subtitle={dataSave ? "เปิดอยู่" : "ปิดอยู่"} right={<Switch value={dataSave} onValueChange={setDataSave} />} />
      <Row theme={theme} icon="globe" title="ภาษา" subtitle="ไทย" onPress={() => {}} />
      <Row theme={theme} icon="info" title="เกี่ยวกับเรา" onPress={() => {}} />
      <Row theme={theme} icon="sun" title="สถานะออนไลน์"  subtitle={dataStatus ? "เปิดอยู่" : "ปิดอยู่"} right={<Switch value={dataStatus} onValueChange={setDataStatus} />} />
      <Row theme={theme} icon="log-out" title="ออกจากระบบ" onPress={() => {}} />
    </ScrollView>
  );
}

/* ---------------- Main ---------------- */
export default function Profile() {
  const [selectedFrameKey, setSelectedFrameKey] = useState(FRAME_KEYS[0] || null);
  const [dark, setDark] = useState(false);
  const theme = dark ? THEMES.dark : THEMES.light;

  const onCycleFrame = () => {
    if (!FRAME_KEYS.length) return;
    const idx = FRAME_KEYS.indexOf(selectedFrameKey);
    const next = FRAME_KEYS[(idx + 1) % FRAME_KEYS.length];
    setSelectedFrameKey(next);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: "transparent" }]}>
      <ScrollView
        style={{ flex: 0, backgroundColor: "transparent" }}
        contentContainerStyle={{ paddingBottom: 14 }}
        bounces={false}
      >
        <ProfileHeader
          theme={theme}
          dark={dark}
          onToggleDark={() => setDark((v) => !v)}
          selectedFrameSrc={selectedFrameKey ? FRAME_ASSETS[selectedFrameKey] : null}
          onCycleFrame={onCycleFrame}
        />
      </ScrollView>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <View style={styles.tabsCard}>
          <Tab.Navigator
            initialLayout={{ width: SCREEN_WIDTH }}
            sceneContainerStyle={{ backgroundColor: "transparent" }}
            screenOptions={{
              swipeEnabled: true,
              lazy: false,
              tabBarStyle: {
                backgroundColor: theme.card,
                borderRadius: 14,
                marginHorizontal: 12,
                marginTop: 8,
                marginBottom: 4,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: theme.cardBorder,
              },
              tabBarActiveTintColor: COLOR.primary,
              tabBarInactiveTintColor: theme.subtext,
              tabBarIndicatorStyle: { backgroundColor: COLOR.primary, height: 3, borderRadius: 3 },
              tabBarLabelStyle: { fontWeight: "800", fontSize: 13, color: theme.text },
            }}
          >
            <Tab.Screen name="โปรไฟล์">
              {() => <ProfileSettingsTab theme={theme} />}
            </Tab.Screen>
            <Tab.Screen name="กระเป๋า">
              {() => (
                <InventoryTab
                  theme={theme}
                  onPickFrame={setSelectedFrameKey}
                  selectedFrameKey={selectedFrameKey}
                />
              )}
            </Tab.Screen>
            <Tab.Screen name="ระบบ">
              {() => <SystemSettingsTab theme={theme} />}
            </Tab.Screen>
          </Tab.Navigator>
        </View>
      </View>
    </SafeAreaView>
  );
}

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  safe: { flex: 1 },

  coverWrap: { width: SCREEN_WIDTH, overflow: "hidden" },
  coverImage: { width: SCREEN_WIDTH },

  coverTopBar: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    gap: 8,
  },
  topBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  topBtnText: { color: "#fff", fontWeight: "800", fontSize: 12 },

  dotsRow: {
    position: "absolute",
    bottom: 12,
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },

  avatarWrapBase: {
    position: "absolute",
    overflow: "visible",
    alignItems: "center",
    justifyContent: "center",
  },
  cycleFrameBtn: {
    position: "absolute",
    right: -6,
    bottom: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFD8EC",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  starFrameBtn: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 38,
    height: 38,
    borderRadius: "50%",
    backgroundColor:  "rgb(255, 0, 128)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },

  /* Card รองหลังโปรไฟล์ */
  profileCard: {
    marginTop: 54, // ชดเชยให้ดูรองหลังอวาตาร์
    marginHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardTopAccent: {
    height: 4,
    width: "100%",
  },

  infoWrap: { alignItems: "center", paddingHorizontal: 16, paddingTop: 54, paddingBottom: 10 },
  nameText: { fontSize: 22, fontWeight: "900" },

  uidRow: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  uidText: { fontSize: 13, fontWeight: "700", letterSpacing: 0.3 },
  uidCopyBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.95)",
  },

  statusRow: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  dotOnline: { backgroundColor: "#2AF598" },
  dotOffline: { backgroundColor: "#FF6B6B" },
  statusText: { fontSize: 13, fontWeight: "700" },

  statsRow: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statCell: { alignItems: "center" },
  statValue: { fontSize: 18, fontWeight: "900" },
  statLabel: { fontSize: 12 },

  tabsContainer: { flex: 1, marginTop: -370 },
  tabsCard: {
    marginBottom: 24,
    backgroundColor: "transparent",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingBottom: 8,
    flex: 1,
  },

  tabContent: { padding: 12, paddingBottom: 24 },

  /* Row (card) */
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
    marginBottom: 10,
  },
  rowLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  rowTitle: { fontSize: 15.5, fontWeight: "800" },
  rowSub: { fontSize: 12.5, marginTop: 2 },
  rowRight: { marginLeft: 8 },

  /* Accordion */
  accordionWrap: {
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  accordionHeader: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  accordionTitle: { fontSize: 15.5, fontWeight: "900" },
  accordionSub: { fontSize: 12, marginTop: 2 },
  accordionBody: { paddingHorizontal: 10, paddingBottom: 12 },

  walletCard: {
    borderRadius: 14,
    padding: 10,
    gap: 10,
    borderWidth: 1,
  },
  tokenItem: { flexDirection: "row", alignItems: "center" },
  tokenCircle: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
  tokenValue: { fontWeight: "900", fontSize: 16, lineHeight: 20 },
  tokenLabel: { fontSize: 12 },

  /* Grid items (3 คอลัมน์) */
  gridWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 10,
    rowGap: 10,
  },
  itemCard: {
    width: Math.floor((SCREEN_WIDTH - 10 * 6) / 3),
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  itemPreview: { width: "100%", height: 110 },
  itemMeta: { padding: 8 },
  itemName: { fontWeight: "900" },
  itemSource: { fontSize: 12, marginTop: 2 },

  activeBadge: {
    position: "absolute",
    right: 8,
    top: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  activeBadgeText: { color: COLOR.primary, fontWeight: "900", fontSize: 11 },
});
