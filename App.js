// App.js
import React, { useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, {
  Defs,
  LinearGradient as SvgLinearGradient,
  RadialGradient,
  Stop,
  Circle,
  Rect,
} from "react-native-svg";

// ---- screens ----
import Home from "./screens/Home";
import SongSelection from "./screens/SongSelection";
import Profile from "./screens/Profile";
import CommunityScreen from "./screens/Community";
import Message from "./screens/Message";
import LoginScreen from "./screens/LoginScreen";
import PartyRoomSolo from "./screens/PartyRoomSolo";
import TopUp from "./screens/TopUp";
import ChatRoom from "./screens/ChatRoom";
import ActivityCenter from "./screens/ActivityCenter";
import DailyLoginDetail from "./screens/DailyLoginDetail";
import DailyTopUpDetail from "./screens/DailyTopUpDetail";
import GiftCenter from "./screens/GiftCenter";
import CreatePartyRoom from "./screens/CreatePartyRoom";
import { PartySessionProvider } from "./contexts/PartySessionContext";
import FloatingPartyBar from "./components/FloatingPartyBar";

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const { width: W, height: H } = Dimensions.get("window");

/* ===================== PASTEL BACKDROP ===================== */
/* ไล่เฉดเหมือนภาพตัวอย่าง: ด้านบนม่วงฟ้า -> ชมพูอ่อน -> พีชครีมด้านล่าง */
const PASTEL_BG = ["#EEF1FF", "#F2EEFF", "#FFEFF4", "#FFE7DA"]; // top -> bottom
const PASTEL_LOC = [0, 0.45, 0.78, 1];

/* แถบล่างโทนสว่าง */
const NAV_BG = ["rgba(255,255,255,0.92)", "rgba(246,243,255,0.92)"];
const BTN_BG = ["#7C83FF", "#9B7BFF"]; // ปุ่มกลางยังดูเด่นบนพื้นสว่าง

/* กลางจอโทนชมพูอ่อน (เงาสลัว ๆ) */
const CENTER_PINK_INTENSITY = 0.18;
const CENTER_PINK_RADIUS = 0.45;

/* ===================== FAB (ปุ่มกลาง) ===================== */
const BUTTON_SIZE = 72;
const R = BUTTON_SIZE / 2;
const ICON_SIZE = Math.round(BUTTON_SIZE * 0.8);

const Sparkles = ({ size = BUTTON_SIZE }) => {
  const r = size / 2;
  const op1 = useRef(new Animated.Value(0.35)).current;
  const op2 = useRef(new Animated.Value(0.25)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(op1, { toValue: 0.9, duration: 1600, useNativeDriver: true }),
        Animated.timing(op1, { toValue: 0.25, duration: 1600, useNativeDriver: true }),
      ])
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(op2, { toValue: 0.85, duration: 1600, delay: 800, useNativeDriver: true }),
        Animated.timing(op2, { toValue: 0.2, duration: 1600, useNativeDriver: true }),
      ])
    ).start();
  }, [op1, op2]);

  return (
    <>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: op1 }]} pointerEvents="none">
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="sparkA" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle cx={r * 0.55} cy={r * 0.42} r={1.8} fill="url(#sparkA)" />
          <Circle cx={r * 1.35} cy={r * 0.55} r={1.4} fill="url(#sparkA)" />
          <Circle cx={r * 0.9} cy={r * 0.85} r={1.6} fill="url(#sparkA)" />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: op2 }]} pointerEvents="none">
        <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
          <Defs>
            <RadialGradient id="sparkB" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#E9E9FF" stopOpacity="0.8" />
              <Stop offset="1" stopColor="#E9E9FF" stopOpacity="0" />
            </RadialGradient>
          </Defs>
        </Svg>
      </Animated.View>
    </>
  );
};

const CustomTabButton = ({ onPress }) => (
  <TouchableOpacity style={styles.customButtonContainer} onPress={onPress} activeOpacity={0.92}>
    <LinearGradient colors={BTN_BG} start={{ x: 0.12, y: 0 }} end={{ x: 0.9, y: 1 }} style={styles.customButton}>
      <Svg width={BUTTON_SIZE} height={BUTTON_SIZE} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <SvgLinearGradient id="bevelGrad" x1="0" y1="0" x2="0" y2={BUTTON_SIZE}>
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
            <Stop offset="36%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <Stop offset="60%" stopColor="#000000" stopOpacity="0.0" />
            <Stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </SvgLinearGradient>
          <RadialGradient id="innerShade" cx="50%" cy="44%" rx="62%" ry="62%">
            <Stop offset="60%" stopColor="#000" stopOpacity="0" />
            <Stop offset="100%" stopColor="#000" stopOpacity="0.18" />
          </RadialGradient>
          <RadialGradient id="topGlow" cx="50%" cy="12%" r="46%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
            <Stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.07" />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={R} cy={R} r={R - 1.5} stroke="url(#bevelGrad)" strokeWidth={3} fill="none" />
        <Circle cx={R} cy={R} r={R} fill="url(#innerShade)" />
        <Circle cx={R} cy={R} r={R} fill="url(#topGlow)" />
      </Svg>

      <Sparkles />
      <MaterialCommunityIcons name="microphone-variant" size={ICON_SIZE} color="#FFFFFF" style={{ opacity: 0.95 }} />
    </LinearGradient>
  </TouchableOpacity>
);

/* ====== Soft ambient lights (ปรับให้เข้ากับพื้นหลังสว่าง) ====== */
const SoftLights = () => (
  <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
    <Defs>
      <RadialGradient id="glowCool" cx="18%" cy="10%" r="55%">
        <Stop offset="0" stopColor="#CFE4FF" stopOpacity="0.22" />
        <Stop offset="1" stopColor="#000000" stopOpacity="0" />
      </RadialGradient>

      <RadialGradient id="centerPink" cx="50%" cy="46%" r={`${CENTER_PINK_RADIUS * 100}%`}>
        <Stop offset="0" stopColor="#FFDDF1" stopOpacity={CENTER_PINK_INTENSITY + 0.08} />
        <Stop offset="60%" stopColor="#FFDDF1" stopOpacity={CENTER_PINK_INTENSITY * 0.55} />
        <Stop offset="100%" stopColor="#FFDDF1" stopOpacity="0" />
      </RadialGradient>

      <RadialGradient id="glowWarm" cx="86%" cy="82%" r="48%">
        <Stop offset="0" stopColor="#FFE6D1" stopOpacity="0.18" />
        <Stop offset="1" stopColor="#000000" stopOpacity="0" />
      </RadialGradient>

      {/* vignette บาง ๆ */}
      <RadialGradient id="vignette" cx="50%" cy="50%" r="85%">
        <Stop offset="0.7" stopColor="#000" stopOpacity="0" />
        <Stop offset="1" stopColor="#000" stopOpacity="0.08" />
      </RadialGradient>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#glowCool)" />
    <Rect width="100%" height="100%" fill="url(#centerPink)" />
    <Rect width="100%" height="100%" fill="url(#glowWarm)" />
    <Rect width="100%" height="100%" fill="url(#vignette)" />
  </Svg>
);

function BottomTabNavigator() {
  return (
    <Tab.Navigator
      sceneContainerStyle={{ backgroundColor: "transparent" }}
      screenOptions={({ route }) => ({
        tabBarShowLabel: true,
        tabBarLabel:
          route.name === "SongSelection"
            ? () => null
            : ({ focused }) => {
                const map = { Home: "หน้าแรก", CommunityScreen: "ชุมชน", Message: "ข้อความ", Profile: "โปรไฟล์" };
                return <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{map[route.name]}</Text>;
              },
        tabBarIcon: ({ color, size }) => {
          const map = { Home: "home", CommunityScreen: "users", Message: "message-circle", Profile: "user" };
          if (route.name === "SongSelection") return null;
          return <Feather name={map[route.name]} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#6A5AE0",
        tabBarInactiveTintColor: "#9AA3C7",
        tabBarLabelPosition: "below-icon",
        tabBarLabelStyle: { marginBottom: 6 },
        tabBarStyle: {
          position: "absolute",
          height: 74,
          paddingTop: 4,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
        },
        tabBarBackground: () => (
          <LinearGradient
            colors={NAV_BG}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        ),
        headerShown: false,
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="CommunityScreen" component={CommunityScreen} />
      <Tab.Screen
        name="SongSelection"
        component={SongSelection}
        options={{ tabBarButton: (props) => <CustomTabButton {...props} /> }}
      />
      <Tab.Screen name="Message" component={Message} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <LinearGradient
      colors={PASTEL_BG}
      locations={PASTEL_LOC}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={{ flex: 1 }}
    >
      <SoftLights />
      <PartySessionProvider>
        <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, background: "transparent" } }}>
          <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
            <Stack.Screen name="Main" component={BottomTabNavigator} />
            <Stack.Screen name="LoginScreen" component={LoginScreen} />
            <Stack.Screen name="PartyRoomSolo" component={PartyRoomSolo} />
            <Stack.Screen name="TopUp" component={TopUp} />
            <Stack.Screen name="ChatRoom" component={ChatRoom} />
            <Stack.Screen name="ActivityCenter" component={ActivityCenter} />
            <Stack.Screen name="DailyLoginDetail" component={DailyLoginDetail} />
            <Stack.Screen name="DailyTopUpDetail" component={DailyTopUpDetail} />
            <Stack.Screen name="GiftCenter" component={GiftCenter} />
            <Stack.Screen name="CreatePartyRoom" component={CreatePartyRoom} />
          </Stack.Navigator>
          <FloatingPartyBar />
        </NavigationContainer>
      </PartySessionProvider>
    </LinearGradient>
  );
}

/* ===================== Styles ===================== */
const styles = StyleSheet.create({
  tabLabel: {
    fontSize: 11,
    color: "#9AA3C7",
    fontWeight: "700",
  },
  tabLabelActive: { color: "#6A5AE0" },

  customButtonContainer: {
    top: -15,
    justifyContent: "center",
    alignItems: "center",
  },
  customButton: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: R,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#6F79FF",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
});
