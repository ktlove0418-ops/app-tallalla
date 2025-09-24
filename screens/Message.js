import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

/* mock data: รายชื่อแชท */
const CHATS = [
  {
    id: "c1",
    name: "Alice🌻",
    avatar: "https://i.pravatar.cc/100?img=10",
    lastMessage: "เจอกันคืนนี้นะ 🎤",
    unread: 2,
    time: "16:20",
  },
  {
    id: "c2",
    name: "♡˗ˏ✎*ೃ˚ :cherries: :;",
    avatar: "https://i.pravatar.cc/100?img=12",
    lastMessage: "โอเค เดี๋ยวส่งลิงก์ห้องให้",
    unread: 0,
    time: "15:58",
  },
  {
    id: "c3",
    name: "Charlie",
    avatar: "https://i.pravatar.cc/100?img=32",
    lastMessage: "เพลงใหม่เพราะมากกก",
    unread: 1,
    time: "13:42",
  },
  {
    id: "c4",
    name: "'*•.¸♡ Name ♡¸.•*'",
    avatar: "https://i.pravatar.cc/100?img=36",
    lastMessage: "รับทราบครับ",
    unread: 0,
    time: "เมื่อวาน",
  },
];

export default function Message() {
  const navigation = useNavigation();
  const [query, setQuery] = useState("");

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? CHATS.filter((c) => c.name.toLowerCase().includes(q)) : CHATS;
  }, [query]);

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() =>
        navigation.navigate("ChatRoom", {
          chatId: item.id,
          name: item.name,
          avatar: item.avatar,
        })
      }
      style={styles.row}
    >
      <View style={styles.avatarWrap}>
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={styles.onlineDot} />
      </View>

      <View style={{ flex: 1 ,color:"#000000"}}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.time}>{item.time}</Text>
        </View>
        <Text style={styles.lastMsg} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>

      {item.unread > 0 && (
        <View style={styles.unread}>
          <Text style={styles.unreadText}>{item.unread}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.safe}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>ข้อความ</Text>
        <TouchableOpacity style={styles.iconBtn}>
          <Feather name="edit-2" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Feather name="search" size={18} color="rgba(255,255,255,0.75)" />
        <TextInput
          placeholder="ค้นหาชื่อหรือข้อความ…"
          placeholderTextColor="rgba(255,255,255,0.5)"
          value={query}
          onChangeText={setQuery}
          style={styles.searchInput}
        />
      </View>

      {/* List */}
      <LinearGradient
        colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.04)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={styles.listWrap}
      >
        <FlatList
          data={data}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <View style={styles.sep} />}
          contentContainerStyle={{ paddingVertical: 6 }}
        />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "transparent", paddingHorizontal: 12 },
  headerRow: {
    paddingTop: 8,
    paddingBottom: 6,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { color: "#fff", fontSize: 22, fontWeight: "900" },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },

  searchBox: {
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    marginBottom: 10,
  },
  searchInput: { flex: 1, color: "#fff", paddingVertical: 8 },

  listWrap: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 8,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#fff",
    marginBottom: 6
  },
  avatarWrap: { width: 56, height: 56, borderRadius: 28, overflow: "hidden" },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  onlineDot: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#2AF598",
    borderWidth: 2,
    borderColor: "#1E144F",
  },

  nameRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  name: { color: "#000", fontSize: 16, fontWeight: "800", flex: 1, marginRight: 8 },
  time: { color: "rgba(255,255,255,0.7)", fontSize: 12 },
  lastMsg: { color: "rgba(136, 125, 125, 0.9)", marginTop: 4 },

  unread: {
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(254, 3, 3, 0.9)"
  },
  unreadText: { color: "#fff", fontWeight: "900", fontSize: 12 },

  sep: { height: 1, backgroundColor: "rgba(255,255,255,0.08)" },
});
