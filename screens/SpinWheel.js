// screens/SpinWheelThemed.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Animated, Easing, Image, Modal, Pressable, Dimensions
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import Svg, { G, Path, Circle } from "react-native-svg";
import { LinearGradient } from "expo-linear-gradient";
import { Audio } from "expo-av";

/* ===== THEME (อิง DailyLoginDetail) ===== */
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SKY_H = 170;
const THEME = {
  sky1: "#8AD1FF", sky2: "#BEE6FF", sky3: "#EAF7FF",
  textMain: "#1F1540", textSub: "#4A3F79",
  chipBg: "rgba(138,109,255,0.09)", chipBorder: "rgba(138,109,255,0.25)",
  primary: "#6A5AE0",
  btnGrad: ["#FFE3B8", "#FFC081"],
};

/* ===== WHEEL CONFIG ===== */
const SIZE = 300;                 // เส้นผ่านศูนย์กลางล้อ
const CENTER = SIZE / 2;
const SEGMENTS = 8;
const RADIUS = CENTER - 10;
const COLORS = ["#7AD3FF","#8F7CFF","#FFC081","#A1E3A1","#FF9AC1","#FFD66B","#9AD1FF","#C7B3FF"];

// ปรับ path ของรูป/เสียงตามโปรเจกต์จริง
const PRIZES = [
  { label: "เหรียญ +50",      img: require("../assets/prizes/coin.png"),         detail: "รับเหรียญเพิ่ม 50 เหรียญ" },
  { label: "ตั๋วสุ่ม x1",      img: require("../assets/prizes/ticket.png"),       detail: "ได้รับตั๋วสุ่มจำนวน 1 ใบ" },
  { label: "เหรียญ +100",     img: require("../assets/prizes/coin.png"),      detail: "รับเหรียญเพิ่ม 100 เหรียญ" },
  { label: "โบนัส +5%",       img: require("../assets/prizes/bonus.png"),       detail: "โบนัสพิเศษ +5% หนึ่งครั้ง" },
  { label: "กล่องสุ่ม x1",    img: require("../assets/prizes/loot.png"),         detail: "ได้รับกล่องสุ่ม 1 กล่อง" },
  { label: "เหรียญ +200",     img: require("../assets/prizes/coin.png"),      detail: "รับเหรียญเพิ่ม 200 เหรียญ" },
  { label: "ตั๋วสุ่ม x2",      img: require("../assets/prizes/ticket.png"),     detail: "ได้รับตั๋วสุ่มจำนวน 2 ใบ" },
  { label: "กล่องพิเศษ x1",   img: require("../assets/prizes/lootSpecial.png"),  detail: "ได้รับกล่องสุ่มพิเศษ 1 กล่อง" },
];

/* ===== Utils ===== */
function polarToCartesian(cx, cy, r, angleDeg) {
  const a = (Math.PI / 180) * angleDeg;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}
function createArcPath(cx, cy, r, startAngle, endAngle) {
  const s = polarToCartesian(cx, cy, r, startAngle);
  const e = polarToCartesian(cx, cy, r, endAngle);
  const large = endAngle - startAngle <= 180 ? "0" : "1";
  return [`M ${cx} ${cy}`, `L ${s.x} ${s.y}`, `A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`, "Z"].join(" ");
}

/* ===== Sky pieces (เหมือน DailyLoginDetail) ===== */
function Cloud({ style, scale = 1, speed = 9000, delay = 0 }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true, delay }),
        Animated.timing(anim, { toValue: 0, duration: speed, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start(); return () => loop.stop();
  }, [anim, speed, delay]);
  const translateX = anim.interpolate({ inputRange: [0,1], outputRange: [0,16] });
  return (
    <Animated.View style={[style, { transform: [{ translateX }, { scale }] }]}>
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
    loop.start(); return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={{ position: "absolute", right: 18, top: 18, transform: [{ scale }] }}>
      <LinearGradient colors={["#FFD67A", "#FFA94D"]} start={{ x: 0.1, y: 0.1 }} end={{ x: 0.9, y: 0.9 }} style={{ width: 72, height: 72, borderRadius: 36 }}/>
      <View style={{ position: "absolute", width: 120, height: 120, borderRadius: 60, backgroundColor: "rgba(255, 196, 77, 0.28)", top: -24, left: -24 }}/>
    </Animated.View>
  );
}

/* ===== Main ===== */
export default function SpinWheelThemed() {
  const navigation = useNavigation();
  const rotate = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);

  // Result modal
  const [result, setResult] = useState(null);
  const scaleIn = useRef(new Animated.Value(0.8)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;

  // Sounds
  const tickSound = useRef(null);
  const winSound = useRef(null);
  const lastTickIndex = useRef(-1);

  useEffect(() => {
    (async () => {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true, allowsRecordingIOS: false,
        staysActiveInBackground: false, shouldDuckAndroid: true, playThroughEarpieceAndroid: false,
      });
      const [tickObj, winObj] = await Promise.all([
        Audio.Sound.createAsync(require("../assets/sounds/tick.mp3")),
        Audio.Sound.createAsync(require("../assets/sounds/win.mp3")),
      ]);
      tickSound.current = tickObj.sound; winSound.current = winObj.sound;
      await tickSound.current.setStatusAsync({ volume: 0.75 });
      await winSound.current.setStatusAsync({ volume: 0.95 });
    })();
    return () => {
      rotate.removeAllListeners();
      tickSound.current?.unloadAsync();
      winSound.current?.unloadAsync();
    };
  }, []);

  // Wheel slices
  const slices = useMemo(() => {
    const sweep = 360 / SEGMENTS;
    return new Array(SEGMENTS).fill(0).map((_, i) => {
      const start = -90 + i * sweep, end = start + sweep;
      return { i, start, end, centerAngle: start + sweep / 2, color: COLORS[i % COLORS.length], prize: PRIZES[i] };
    });
  }, []);

  // tick per segment pass
  useEffect(() => {
    const sweep = 360 / SEGMENTS;
    const id = rotate.addListener(async ({ value }) => {
      const a = ((value % 360) + 360) % 360;
      const idx = Math.floor(((a + sweep / 2) % 360) / sweep);
      if (idx !== lastTickIndex.current) {
        lastTickIndex.current = idx;
        try { await tickSound.current?.replayAsync(); } catch {}
      }
    });
    return () => rotate.removeListener(id);
  }, []);

  const openResult = (prize) => {
    setResult(prize);
    scaleIn.setValue(0.8); fadeIn.setValue(0);
    Animated.parallel([
      Animated.spring(scaleIn, { toValue: 1, useNativeDriver: true }),
      Animated.timing(fadeIn, { toValue: 1, duration: 180, useNativeDriver: true }),
    ]).start();
  };

  const spin = async () => {
    if (spinning) return;
    setSpinning(true);

    const targetIndex = Math.floor(Math.random() * SEGMENTS);
    const sweep = 360 / SEGMENTS;
    const rounds = 6;
    const targetAngle = targetIndex * sweep + sweep / 2;
    const endDeg = rounds * 360 + targetAngle;

    lastTickIndex.current = -1;
    rotate.setValue(0);

    Animated.timing(rotate, {
      toValue: endDeg, duration: 4500, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }).start(async () => {
      setSpinning(false);
      const prize = PRIZES[(SEGMENTS - (targetIndex % SEGMENTS)) % SEGMENTS];
      try { await winSound.current?.replayAsync(); } catch {}
      openResult(prize);
    });
  };

  const rotateDeg = rotate.interpolate({ inputRange: [0,360], outputRange: ["0deg","360deg"] });

  return (
    <SafeAreaView style={styles.safe}>
      {/* SKY */}
      <View style={styles.skyWrap}>
        <LinearGradient colors={[THEME.sky1, THEME.sky2, THEME.sky3]} start={{ x:0.5, y:0 }} end={{ x:0.5, y:1 }} style={StyleSheet.absoluteFill}/>
        <Sun />
        <Cloud style={{ position:"absolute", left: 16, top: 24 }} scale={1} speed={9000}/>
        <Cloud style={{ position:"absolute", left:120, top: 58 }} scale={0.8} speed={11000} delay={600}/>
        <Cloud style={{ position:"absolute", right:90, top: 48 }} scale={0.9} speed={10000} delay={300}/>
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Feather name="x" size={18} color="#2a2048" />
        </TouchableOpacity>
      </View>

      {/* CARD (วงล้อในกรอบเดียวกับ DailyLoginDetail) */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>วงล้อเสี่ยงโชค</Text>
        <Text style={styles.cardSub}>หมุนลุ้นเหรียญ ตั๋วสุ่ม หรือโบนัสพิเศษ</Text>

        {/* ล้อ + ขอบ */}
        <View style={{ alignItems:"center", justifyContent:"center", marginTop: 6 }}>
          {/* เข็ม */}
          <View style={styles.pointerWrap}>
            <View style={styles.pointerShadow} />
            <Feather name="triangle" size={28} color="#1C1240" style={{ transform: [{ rotate: "180deg" }] }}/>
          </View>
          {/* ขอบ 2 ชั้น */}
          <View style={styles.rimOuter}/>
          <View style={styles.rimInner}/>

          {/* วงล้อ + รูปของรางวัล (ไม่มีพื้นขาว) */}
          <Animated.View style={{ transform: [{ rotate: rotateDeg }] }}>
            <Svg width={SIZE} height={SIZE}>
              <G>
                {slices.map((s) => (
                  <Path key={`seg-${s.i}`} d={createArcPath(CENTER, CENTER, RADIUS, s.start, s.end)} fill={s.color}/>
                ))}
                <Circle cx={CENTER} cy={CENTER} r={18} fill="#fff" stroke="#E2E3F0" strokeWidth={2}/>
              </G>
            </Svg>
            {slices.map((s) => {
              const iconR = RADIUS * 0.66;
              const pos = polarToCartesian(CENTER, CENTER, iconR, s.centerAngle);
              return (
                <Image key={`img-${s.i}`} source={s.prize.img}
                  style={{ position:"absolute", left: pos.x - 26, top: pos.y - 26, width: 52, height: 52, resizeMode:"contain" }}/>
              );
            })}
          </Animated.View>
        </View>

        {/* ปุ่มหมุน 3D */}
        <TouchableOpacity activeOpacity={0.9} onPress={spin} disabled={spinning} style={[styles.btnWrap, spinning && { opacity: 0.7 }]}>
          <LinearGradient colors={THEME.btnGrad} start={{ x: 0.2, y: 0 }} end={{ x: 1, y: 1 }} style={styles.btnGradient}/>
          <View style={styles.btnTopShine}/>
          <Text style={styles.btnText}>{spinning ? "กำลังหมุน..." : "หมุนเลย!"}</Text>
        </TouchableOpacity>

        {/* ข้อความชี้แจง */}
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>หมุนฟรีวันละครั้ง • เติมครบ 299฿ เพิ่มโอกาสรางวัลใหญ่</Text>
        </View>
      </View>

      {/* RESULT MODAL */}
      <Modal visible={!!result} transparent animationType="none" onRequestClose={() => setResult(null)}>
        <View style={styles.modalOverlay}>
          <Animated.View style={[styles.modalCard, { opacity: fadeIn, transform: [{ scale: scaleIn }] }]}>
            <View style={styles.modalHero}>
              {result?.img && <Image source={result.img} style={{ width: 88, height: 88, resizeMode: "contain" }}/>}
            </View>
            <Text style={styles.modalTitle}>ยินดีด้วย!</Text>
            <Text style={styles.modalBig}>{result?.label || ""}</Text>
            <Text style={styles.modalSub}>{result?.detail || ""}</Text>
            <Pressable style={({ pressed }) => [styles.modalBtn, pressed && { transform: [{ scale: 0.98 }] }]} onPress={() => setResult(null)}>
              <LinearGradient colors={THEME.btnGrad} start={{ x: 0.2, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFillObject}/>
              <Text style={styles.modalBtnText}>รับรางวัล</Text>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ===== Styles (แมทช์ DailyLoginDetail) ===== */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent", paddingHorizontal: 12, paddingTop: 8 },

  skyWrap: {
    height: SKY_H,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    marginBottom: 10,
  },
  cloudBall: { backgroundColor: "rgba(255,255,255,0.95)" },
  closeBtn: {
    position: "absolute", right: 12, top: 12, width: 32, height: 32, borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.9)", alignItems: "center", justifyContent: "center",
  },

  card: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    padding: 14,
    marginTop: -30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  cardTitle: { color: THEME.textMain, fontSize: 18, fontWeight: "900" },
  cardSub: { color: THEME.textSub, opacity: 0.8, marginTop: 2, marginBottom: 10 },

  rimOuter: {
    position: "absolute",
    width: SIZE + 18, height: SIZE + 18, borderRadius: (SIZE + 18) / 2,
    backgroundColor: "#ffffff", borderWidth: 2, borderColor: "#E2E3F0",
    shadowColor: "#6A5AE0", shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 5,
  },
  rimInner: {
    position: "absolute",
    width: SIZE + 6, height: SIZE + 6, borderRadius: (SIZE + 6) / 2,
    borderWidth: 4, borderColor: "rgba(106,90,224,0.18)",
  },

  pointerWrap: { position: "absolute", top: 8, zIndex: 10, alignItems: "center", justifyContent: "center" },
  pointerShadow: { position: "absolute", width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(0,0,0,0.06)", top: -8, zIndex: -1 },

  btnWrap: {
    marginTop: 16, height: 48, minWidth: 180, alignSelf: "center",
    borderRadius: 999, overflow: "hidden", alignItems: "center", justifyContent: "center",
    shadowColor: "#FFC081", shadowOpacity: 0.5, shadowRadius: 14, shadowOffset: { width: 0, height: 8 }, elevation: 6,
    borderWidth: 1, borderColor: "rgba(255,192,129,0.6)",
  },
  btnGradient: { ...StyleSheet.absoluteFillObject, borderRadius: 999 },
  btnTopShine: { position: "absolute", top: 0, left: 0, right: 0, height: 16, borderTopLeftRadius: 999, borderTopRightRadius: 999, backgroundColor: "rgba(255,255,255,0.35)" },
  btnText: { color: "#1C1240", fontWeight: "900", fontSize: 15 },

  infoRow: {
    marginTop: 10,
    padding: 10,
    borderRadius: 14,
    backgroundColor: "rgba(138, 109, 255, 0.09)",
    borderWidth: 1,
    borderColor: "rgba(138, 109, 255, 0.25)",
    alignItems: "center",
  },
  infoText: { color: "#3B2C73", fontWeight: "800", fontSize: 12.5 },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", padding: 20 },
  modalCard: {
    width: "90%", borderRadius: 24, paddingTop: 18, paddingBottom: 16, paddingHorizontal: 18,
    backgroundColor: "#FFFFFF", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 8, alignItems: "center",
  },
  modalHero: { width: 96, height: 96, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  modalTitle: { fontSize: 18, fontWeight: "900", color: "#1C1240", marginTop: 4 },
  modalBig: { fontSize: 36, fontWeight: "900", color: "#E24D2B", marginTop: 4 },
  modalSub: { fontSize: 13.5, color: "#6F6C8F", marginTop: 6, textAlign: "center" },
  modalBtn: {
    marginTop: 14, width: 180, height: 46, borderRadius: 999, overflow: "hidden",
    alignItems: "center", justifyContent: "center", shadowColor: "#FFC081", shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 6 },
  },
  modalBtnText: { color: "#1C1240", fontWeight: "900", fontSize: 16 },
});
