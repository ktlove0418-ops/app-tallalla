// components/FloatingPartyBar.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { usePartySession } from "../contexts/PartySessionContext";

const COLOR = {
  bg1: "#6A5AE0",
  bg2: "#7AD3FF",
  chip: "rgba(255,255,255,0.18)",
  text: "#0D063A",
};

export default function FloatingPartyBar() {
  const navigation = useNavigation();
  const { session, restore, toggleMute, endSession } = usePartySession();

  if (!session.active || !session.minimized) return null;

  const goBackToRoom = () => {
    restore();
    if (session.type === "chat") {
      navigation.navigate("ChatRoom", { chatId: session.id, name: session.title });
    } else {
      navigation.navigate("PartyRoomSolo", { roomId: session.id, title: session.title });
    }
  };

  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      <TouchableOpacity activeOpacity={0.95} onPress={goBackToRoom} style={styles.touch}>
        <LinearGradient colors={["#B37CFF", "#7AD3FF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          {/* ไอคอนห้อง */}
          <View style={styles.leftIcon}>
            {session.type === "chat" ? (
              <Feather name="message-circle" size={18} color={COLOR.text} />
            ) : (
              <MaterialCommunityIcons name="microphone-variant" size={20} color={COLOR.text} />
            )}
          </View>

          {/* ชื่อห้อง */}
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.title}>
              {session.title || (session.type === "chat" ? "ห้องแชท" : "ห้องคาราโอเกะ")}
            </Text>
            <Text numberOfLines={1} style={styles.subText}>
              แตะเพื่อกลับเข้าห้อง
            </Text>
          </View>

          {/* ปุ่มควบคุมด่วน */}
          <View style={styles.actions} pointerEvents="box-none">
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={(e) => {
                e.stopPropagation();
                toggleMute();
              }}
              style={styles.chip}
            >
              {session.type === "chat" ? (
                <Feather name="bell-off" size={16} color={COLOR.text} />
              ) : session.muted ? (
                <Feather name="mic-off" size={16} color={COLOR.text} />
              ) : (
                <Feather name="mic" size={16} color={COLOR.text} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={(e) => {
                e.stopPropagation();
                endSession();
              }}
              style={[styles.chip, { backgroundColor: "rgba(255,255,255,0.9)" }]}
            >
              <Feather name="x" size={16} color="#D10F3A" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: Platform.OS === "ios" ? 92 : 82, // ลอยเหนือ Tab Bar
  },
  touch: { borderRadius: 14, overflow: "hidden" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  leftIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    marginRight: 10,
  },
  title: { color: "#0D063A", fontWeight: "900", fontSize: 14 },
  subText: { color: "#0D063A", opacity: 0.7, fontSize: 11, marginTop: 2 },
  actions: { flexDirection: "row", alignItems: "center", gap: 8, marginLeft: 10 },
  chip: {
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.75)",
  },
});
