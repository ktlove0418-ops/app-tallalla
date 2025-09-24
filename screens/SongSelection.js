import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  SafeAreaView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

// ตัวอย่างข้อมูล (คุณสามารถเปลี่ยนเป็นข้อมูลจริงได้)
const SONGS = [
  { id: "1", title: "เพลง 1 - ศิลปิน A", tag: "ฮิต" },
  { id: "2", title: "เพลง 2 - ศิลปิน B", tag: "ตามกระแส" },
  { id: "3", title: "เพลง 3 - ศิลปิน C", tag: "ฮิต" },
  { id: "4", title: "เพลง 4 - ศิลปิน D", tag: "ที่เคยเลือก" },
  { id: "5", title: "เพลง 5 - ศิลปิน E", tag: "ตามกระแส" },
  { id: "6", title: "เพลง 6 - ศิลปิน F", tag: "ที่เคยเลือก" },
];

const TABS = [
  { key: "ฮิต", label: "เพลงฮิต" },
  { key: "ตามกระแส", label: "ตามกระแส" },
  { key: "ที่เคยเลือก", label: "ที่เคยเลือก" },
];

export default function SongSelection() {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState(TABS[0].key);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  const data = useMemo(() => {
    const byTab = SONGS.filter((s) => s.tag === activeTab);
    if (!query.trim()) return byTab;
    const q = query.trim().toLowerCase();
    return byTab.filter((s) => s.title.toLowerCase().includes(q));
  }, [activeTab, query]);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* แถบบน: Back / Title / Search */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="ย้อนกลับ"
          >
            <Feather name="chevron-left" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.title}>เลือกเพลงของคุณ</Text>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => setSearchOpen((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel="ค้นหาเพลง"
          >
            <Feather name="search" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* ช่องค้นหา (พับ/กางได้) */}
        {searchOpen && (
          <View style={styles.searchBox}>
            <Feather name="search" size={18} color="#fff" style={{ marginRight: 8 }} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="ค้นหาเพลงหรือศิลปิน…"
              placeholderTextColor="rgba(255,255,255,0.7)"
              style={styles.searchInput}
              selectionColor="#fff"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => setQuery("")}>
                <Feather name="x" size={18} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* แท็บ */}
        <View style={styles.tabsRow}>
          {TABS.map((t) => {
            const active = t.key === activeTab;
            return (
              <TouchableOpacity
                key={t.key}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setActiveTab(t.key)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* รายการเพลง */}
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.songItem}
              onPress={() => {
                // TODO: ไปหน้าเล่นคาราโอเกะ/รายละเอียดเพลง
                // navigation.navigate("Player", { songId: item.id })
              }}
            >
              <Feather name="music" size={18} color="#fff" />
              <Text style={styles.songText}>{item.title}</Text>
              <Feather name="chevron-right" size={18} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>ไม่พบเพลงที่ตรงกับการค้นหา</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "transparent", // ให้ SafeArea โปร่งใสด้วย
  },
  container: {
    flex: 1,
    backgroundColor: "transparent", // ⭐ โปร่งใสเพื่อใช้พื้นหลังไล่สีจาก App.js
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  title: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
  },
  tabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  tabPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.12)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  tabPillActive: {
    backgroundColor: "rgba(255,255,255,0.22)",
    borderColor: "rgba(255,255,255,0.45)",
  },
  tabText: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#fff",
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.18)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    marginBottom: 10,
  },
  songText: {
    flex: 1,
    color: "#fff",
    fontSize: 16,
  },
  emptyText: {
    textAlign: "center",
    color: "rgba(255,255,255,0.8)",
    marginTop: 24,
  },
});
