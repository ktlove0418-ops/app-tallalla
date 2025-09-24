// screens/Community.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  ImageBackground,
  FlatList,
  Dimensions,
  SafeAreaView,
  Platform,
} from "react-native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage"; // ✅ ใช้เช็คสถานะล็อกอิน

const Tab = createMaterialTopTabNavigator();
const { width: SCREEN_WIDTH } = Dimensions.get("window");

/* ---------- mock data ---------- */
const banners = [
  { id: "b1", title: "กิจกรรม COVER NIGHT", img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2000&auto=format&fit=crop" },
  { id: "b2", title: "แข่งร้อง Duet",       img: "https://images.unsplash.com/photo-1507878866276-a947ef722fee?q=80&w=2000&auto=format&fit=crop" },
  { id: "b3", title: "แจกของรางวัลใหญ่!",   img: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=2000&auto=format&fit=crop" },
];

const livePeople = Array.from({ length: 14 }, (_, i) => ({
  id: `live-${i + 1}`,
  name: `Live ${i + 1}`,
  avatar: `https://i.pravatar.cc/150?img=${(i % 70) + 1}`,
  cover: `https://picsum.photos/seed/live-${i + 1}/600/400`,
}));

const roomsAll = Array.from({ length: 36 }, (_, i) => {
  const types = ["ktv", "solo", "chat"];
  const t = types[i % types.length];
  return { id: `room-${i + 1}`, name: `${t.toUpperCase()} Room ${i + 1}`, type: t, cover: `https://picsum.photos/seed/room-${i + 1}/600/400` };
});

const historyRooms = Array.from({ length: 28 }, (_, i) => ({
  id: `hist-${i + 1}`, name: `เคยเข้าล่าสุด ${i + 1}`, cover: `https://picsum.photos/seed/hist-${i + 1}/600/400`,
}));

/* ---------- small UI parts ---------- */
const SectionHeader = ({ title, rightText, onRightPress, style }) => (
  <View style={[styles.sectionHeader, style]}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {!!rightText && (
      <TouchableOpacity onPress={onRightPress} hitSlop={{ top:6, bottom:6, left:6, right:6 }}>
        <Text style={styles.sectionMore}>{rightText}</Text>
      </TouchableOpacity>
    )}
  </View>
);

/* Banner: auto slide */
const BannerCarousel = () => {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length) setIndex(viewableItems[0].index ?? 0);
  }).current;
  const viewCfg = useRef({ viewAreaCoveragePercentThreshold: 60 });

  useEffect(() => {
    const t = setInterval(() => {
      const next = (index + 1) % banners.length;
      setIndex(next);
      ref.current?.scrollToIndex({ index: next, animated: true });
    }, 3000);
    return () => clearInterval(t);
  }, [index]);

  return (
    <View>
      <FlatList
        ref={ref}
        data={banners}
        keyExtractor={(i) => i.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        removeClippedSubviews={false}
        renderItem={({ item }) => (
          <ImageBackground source={{ uri: item.img }} style={styles.banner} imageStyle={styles.bannerImg}>
            <LinearGradient
              colors={["rgba(0,0,0,0.5)", "rgba(0,0,0,0.05)", "rgba(0,0,0,0.55)"]}
              start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={StyleSheet.absoluteFill}
            />
            <Text style={styles.bannerTitle} numberOfLines={1}>{item.title}</Text>
          </ImageBackground>
        )}
        viewabilityConfig={viewCfg.current}
        onViewableItemsChanged={onViewableItemsChanged}
      />
      <View style={styles.dotsRow}>
        {banners.map((_, i) => <View key={i} style={[styles.dot, i === index && styles.dotActive]} />)}
      </View>
    </View>
  );
};

/* Room card */
const RoomCard = ({ item, onPress }) => (
  <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
    <ImageBackground source={{ uri: item.cover }} style={styles.cardBg} imageStyle={styles.cardImg}>
      <LinearGradient colors={["rgba(0,0,0,0.0)", "rgba(0,0,0,0.55)"]} start={{x:0.5,y:0}} end={{x:0.5,y:1}} style={styles.cardShade} />
      <View style={styles.cardLabelRow}>
        <Feather name="music" size={14} color="#fff" />
        <Text style={styles.cardLabel} numberOfLines={1}>{item.name}</Text>
      </View>
    </ImageBackground>
  </TouchableOpacity>
);

/* Grid list – ใช้เป็นตัวเลื่อนหลักของแท็บ (ไม่ฝังใน ScrollView) */
const RoomList = ({ data, emptyText = "ยังไม่มีรายการ" }) => {
  return (
    <FlatList
      style={{ flex: 1 }}
      data={data}
      keyExtractor={(it) => it.id}
      numColumns={2}
      initialNumToRender={8}
      columnWrapperStyle={{ gap: 10 }}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16, paddingTop: 6 }}
      ListEmptyComponent={<Text style={styles.emptyText}>{emptyText}</Text>}
      renderItem={({ item }) => <RoomCard item={item} onPress={() => {}} />}
      removeClippedSubviews={false}
    />
  );
};

/* Live people */
const LiveAvatar = ({ person }) => (
  <View style={styles.liveCell}>
    <Image source={{ uri: person.avatar }} style={styles.liveAvatar} />
    <View style={styles.liveBadge}><Text style={styles.liveBadgeText}>LIVE</Text></View>
    <Text style={styles.liveName} numberOfLines={1}>{person.name}</Text>
  </View>
);

const LiveGridAll = ({ data }) => (
  <FlatList
    style={{ flex: 1 }}
    data={data}
    keyExtractor={(it) => it.id}
    numColumns={3}
    initialNumToRender={12}
    columnWrapperStyle={{ gap: 10 }}
    contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16, paddingTop: 6 }}
    renderItem={({ item }) => <LiveAvatar person={item} />}
    ListEmptyComponent={<Text style={styles.emptyText}>ยังไม่มีใครไลฟ์อยู่ตอนนี้</Text>}
    removeClippedSubviews={false}
  />
);

/* ---------- Tabs content (แต่ละแท็บของใครของมัน) ---------- */
function RecommendedTab() {
  const ktvRooms  = useMemo(() => roomsAll.filter((r) => r.type === "ktv").slice(0, 6), []);
  const soloRooms = useMemo(() => roomsAll.filter((r) => r.type === "solo").slice(0, 6), []);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 16 }} nestedScrollEnabled>
      <View style={{ paddingTop: 6 }}><BannerCarousel /></View>

      <SectionHeader title="กำลังไลฟ์อยู่ตอนนี้" rightText="ดูทั้งหมด" onRightPress={() => {}} style={{ paddingHorizontal: 12 }} />
      <View style={styles.liveWrap4}>
        {livePeople.slice(0,4).map((p) => <LiveAvatar key={p.id} person={p} />)}
      </View>

      <SectionHeader title="ห้องปาร์ตี้ KTV" style={{ paddingHorizontal: 12, marginTop: 8 }} />
      <View style={styles.wrapGrid}>
        {ktvRooms.map((r) => <RoomCard key={r.id} item={r} onPress={() => {}} />)}
      </View>

      <SectionHeader title="ห้องปาร์ตี้ Solo" style={{ paddingHorizontal: 12, marginTop: 4 }} />
      <View style={styles.wrapGrid}>
        {soloRooms.map((r) => <RoomCard key={r.id} item={r} onPress={() => {}} />)}
      </View>
    </ScrollView>
  );
}

const LiveTab  = () => (
  <View style={{ flex:1 }}>
    <SectionHeader title="คนที่กำลังไลฟ์สดอยู่" style={{ paddingHorizontal:12, marginTop:6 }} />
    <LiveGridAll data={livePeople} />
  </View>
);

const KtvTab   = () => (<RoomList data={roomsAll.filter((r)=>r.type==="ktv")}  emptyText="ยังไม่มีห้อง KTV" />);
const SoloTab  = () => (<RoomList data={roomsAll.filter((r)=>r.type==="solo")} emptyText="ยังไม่มีห้อง Solo" />);
const ChatTab  = () => (<RoomList data={roomsAll.filter((r)=>r.type==="chat")} emptyText="ยังไม่มีห้องแชท" />);
const HistoryTab = () => (<RoomList data={historyRooms.slice(0,20)} emptyText="ยังไม่มีประวัติ" />);

/* ---------- header: friends + create room ---------- */
function CustomHeader() {
  const navigation = useNavigation();

  // ✅ เช็คล็อกอินจาก AsyncStorage (ปรับคีย์ตามระบบจริงของคุณ)
  const handleCreatePress = async () => {
    try {
      const token = await AsyncStorage.getItem("authToken");
      if (token) {
        navigation.navigate("CreatePartyRoom");
      } else {
        navigation.navigate("LoginScreen", { redirectTo: "CreatePartyRoom" });
      }
    } catch (e) {
      console.warn("Auth check failed:", e);
      navigation.navigate("LoginScreen", { redirectTo: "CreatePartyRoom" });
    }
  };

  const friends = [
    { id: 1, name: "Alice",   avatar: "https://i.pravatar.cc/100?img=1" },
    { id: 2, name: "Bob",     avatar: "https://i.pravatar.cc/100?img=2" },
    { id: 3, name: "Charlie", avatar: "https://i.pravatar.cc/100?img=3" },
    { id: 4, name: "David",   avatar: "https://i.pravatar.cc/100?img=4" },
    { id: 5, name: "Eva",     avatar: "https://i.pravatar.cc/100?img=5" },
    { id: 6, name: "Frank",   avatar: "https://i.pravatar.cc/100?img=6" },
    { id: 7, name: "Grace",   avatar: "https://i.pravatar.cc/100?img=7" },
  ];

  return (
    <View style={styles.headerWrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.friendsRow}>
        {/* 🔥 ปุ่มสร้างห้อง: เช็คล็อกอินก่อน */}
        <TouchableOpacity style={styles.createRoomButton} onPress={handleCreatePress}>
          <LinearGradient colors={["#7C4DFF","#B37CFF"]} start={{x:0,y:0}} end={{x:1,y:1}} style={styles.createRoomGrad}>
            <Feather name="plus" size={28} color="#fff" />
          </LinearGradient>
          <Text style={styles.friendName}>สร้างห้อง</Text>
        </TouchableOpacity>

        {friends.map((f) => (
          <View key={f.id} style={styles.friendItem}>
            <View style={styles.friendAvatarWrap}>
              <Image source={{ uri: f.avatar }} style={styles.avatar} />
              <View style={styles.onlineDot} />
            </View>
            <Text style={styles.friendName} numberOfLines={1}>{f.name}</Text>
          </View>
        ))}

        <TouchableOpacity style={[styles.friendItem,{ marginRight:12 }]} onPress={() => {}}>
          <View style={[styles.friendAvatarWrap,{ backgroundColor:"rgba(255,255,255,0.12)" }]}>
            <Feather name="chevron-right" size={20} color="#fff" />
          </View>
          <Text style={styles.friendName}>เพิ่มเติม</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ---------- main ---------- */
export default function Community() {
  return (
    <SafeAreaView style={styles.safe}>
      <CustomHeader />
      <View style={{ flex: 1 }}>
        <Tab.Navigator
          initialRouteName="แนะนำ"
          sceneContainerStyle={{ backgroundColor: "transparent", flex: 1 }}
          detachInactiveScreens={false}
          screenOptions={{
            swipeEnabled: true,
            lazy: false,
            initialLayout: { width: SCREEN_WIDTH },
            tabBarActiveTintColor: "#6A5AE0",
            tabBarInactiveTintColor: "rgba(76, 102, 162, 0.65)",
            tabBarLabelStyle: { fontSize: 14, fontWeight: "800", textTransform: "none" },
            tabBarStyle: { backgroundColor: "transparent", elevation: 0, shadowOpacity: 0, marginHorizontal: 8, marginTop: 6 },
            tabBarIndicatorStyle: { backgroundColor: "#6A5AE0", height: 3, borderRadius: 3 },
            tabBarScrollEnabled: true,
            tabBarItemStyle: { width: "auto", paddingHorizontal: 12 },
            tabBarPressColor: "rgba(255,255,255,0.1)",
          }}
        >
          <Tab.Screen name="แนะนำ"  component={RecommendedTab} />
          <Tab.Screen name="Live"   component={LiveTab} />
          <Tab.Screen name="KTV"    component={KtvTab} />
          <Tab.Screen name="Solo"   component={SoloTab} />
          <Tab.Screen name="Chat"   component={ChatTab} />
          <Tab.Screen name="ประวัติ" component={HistoryTab} />
        </Tab.Navigator>
      </View>
    </SafeAreaView>
  );
}

/* ---------- styles ---------- */
const CARD_W = (SCREEN_WIDTH - 12 * 2 - 10) / 2;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent", paddingTop: Platform.OS === "android" ? 10 : 0 },

  /* header */
  headerWrap: { paddingTop: 6, marginBottom: 6 },
  friendsRow: { paddingLeft: 12, paddingRight: 6, alignItems: "center", gap: 10 },
  createRoomButton: { alignItems: "center", marginRight: 4 },
  createRoomGrad: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  friendItem: { alignItems: "center", width: 64 },
  friendAvatarWrap: { width: 60, height: 60, borderRadius: 30, overflow: "hidden", alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.08)" },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  onlineDot: { position: "absolute", right: 2, bottom: 2, width: 12, height: 12, borderRadius: 6, backgroundColor: "#2AF598", borderWidth: 2, borderColor: "#1E144F" },
  friendName: { fontSize: 12, marginTop: 6, color: "#fff", opacity: 0.9 },

  /* banner */
  banner: { width: SCREEN_WIDTH, height: 160, justifyContent: "flex-end" },
  bannerImg: { resizeMode: "cover" },
  bannerTitle: { color: "#fff", fontSize: 18, fontWeight: "800", paddingHorizontal: 14, paddingVertical: 10 },
  dotsRow: { position: "absolute", bottom: 10, alignSelf: "center", flexDirection: "row", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "rgba(255,255,255,0.35)" },
  dotActive: { backgroundColor: "#fff" },

  /* live */
  liveWrap4: { paddingHorizontal: 12, paddingTop: 4, flexDirection: "row", justifyContent: "space-between", gap: 10, flexWrap: "wrap" },
  liveCell: { width: (SCREEN_WIDTH - 12 * 2 - 10 * 3) / 4, alignItems: "center" },
  liveAvatar: { width: (SCREEN_WIDTH - 12 * 2 - 10 * 3) / 4, height: (SCREEN_WIDTH - 12 * 2 - 10 * 3) / 4, borderRadius: 14 },
  liveBadge: { position: "absolute", left: 6, top: 6, backgroundColor: "#FF004D", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  liveBadgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  liveName: { color: "#6A5AE0", fontSize: 12, marginTop: 6, opacity: 0.9 },

  /* empty */
  emptyText: { textAlign: "center", color: "rgba(255,255,255,0.85)", marginTop: 16 },

  /* room card/grid */
  wrapGrid: {
    paddingHorizontal: 12,
    paddingTop: 6,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
  },
  card: { width: CARD_W, height: CARD_W * 0.72, borderRadius: 14, overflow: "hidden", backgroundColor: "rgba(255,255,255,0.06)", borderWidth: 1, borderColor: "rgba(255,255,255,0.1)", marginBottom: 10 },
  cardBg: { flex: 1, justifyContent: "flex-end" },
  cardImg: { borderRadius: 14 },
  cardShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 56, borderBottomLeftRadius: 14, borderBottomRightRadius: 14 },
  cardLabelRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 10, paddingVertical: 8 },
  cardLabel: { flex: 1, color: "#fff", fontSize: 13.5, fontWeight: "700" },

  /* section header */
  sectionHeader: { paddingHorizontal: 12, paddingTop: 6, paddingBottom: 4, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  sectionTitle: { color: "#fff", fontSize: 16, fontWeight: "800" },
  sectionMore: { color: "rgba(255,255,255,0.85)", fontSize: 12, fontWeight: "700" },
});
