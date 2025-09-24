// screens/PartyRoomSolo.js
import React, { useEffect, useRef, useState } from "react";
import {
  TouchableWithoutFeedback,
  Keyboard,
  View,
  Text,
  Modal,
  FlatList,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePartySession } from "../contexts/PartySessionContext";

// รูปของขวัญ
import giftImage from "../assets/img/pngtree-purple-treasure-chest-filled-with-gold-ingots-image_1410606-removebg-preview.png";
import giftImage1 from "../assets/img/amass.png";
import giftImage2 from "../assets/img/1672309.png";

const PartyRoomSolo = () => {
  const navigation = useNavigation();
  const { minimize } = usePartySession();
  const insets = useSafeAreaInsets(); // ✅ ใช้เฉพาะ paddingTop ป้องกันชนขอบบน

  // state พื้นฐาน
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSendButton, setShowSendButton] = useState(false);
  const [isFinesh, setIsFinesh] = useState(true);

  const scrollViewRef = useRef(null);

  // โฆษณา/ประกาศวน
  const ads = ["โปรโมชั่นพิเศษ!", "ช่วงเวลา Lv X2!", "ดวลไมค์🎤", "แนะนำเกมใหม่!"];
  const [adIndex, setAdIndex] = useState(0);

  // modal flags
  const [modalVisible, setModalVisible] = useState(false);
  const [modalGift, setModalGift] = useState(false);
  const [modalVolume, setModalVolume] = useState(false);
  const [modalSetting, setModalSetting] = useState(false);
  const [modalProfile, setModalProfile] = useState(false);

  // เพลง/แท็บ
  const songs = [
    { id: "1", title: "เพลงที่ 1", photo: require("../assets/img/logo-preview-colorful.png") },
    { id: "2", title: "เพลงที่ 2", photo: require("../assets/img/logo-preview-colorful.png") },
    { id: "3", title: "เพลงที่ 3", photo: require("../assets/img/logo-preview-colorful.png") },
    { id: "4", title: "เพลงที่ 4", photo: require("../assets/img/logo-preview-colorful.png") },
  ];
  const requestedSongs = [
    { id: "1", title: "เลือกแล้ว 1" },
    { id: "2", title: "เลือกแล้ว 2" },
  ];
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("สมุดเพลง");

  const filteredSongs = songs.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredRequestedSongs = requestedSongs.filter((s) =>
    s.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ของขวัญ
  const dataGift = [
    { id: "1", title: "หัวใจ", value: "1", img: require("../assets/img/gifts/heartBox.png") },
    { id: "2", title: "ดอกไม้", value: "20", img: require("../assets/img/gifts/flower.png") },
    { id: "3", title: "เบียร์", value: "50", img: require("../assets/img/gifts/beer.png") },
    { id: "4", title: "ไอศกรีม", value: "100", img: require("../assets/img/gifts/ivu.png") },
  ];
  const [selectedGift, setSelectedGift] = useState(null);

  // พรีเซ็ตข้อความ
  const commentsForm = [
    { id: "1", text: "สวัสดี" },
    { id: "2", text: "ชอบมาก" },
    { id: "3", text: "เพราะมาก" },
    { id: "4", text: "ขออีก" },
    { id: "5a", text: "เสียงไพเราะ" },
    { id: "5b", text: "เสียงดีจริง" },
    { id: "7", text: "นึกว่าต้นฉบับ" },
  ];

  // พื้นหลัง/เวที

  const vatiBasic1 =
    "https://png.pngtree.com/thumb_back/fh260/background/20241210/pngtree-stage-lights-spotlights-on-the-scene-blue-and-red-night-club-image_16742376.jpg";
  const vati1 =
    "https://img.freepik.com/free-vector/realistic-3d-podium-background_23-2149166921.jpg";
  const vati2 =
    "https://img.freepik.com/premium-vector/stage-podium-with-lighting-stage-podium-scene-with-award-ceremony-blue-background-vector-illustration_3482-4453.jpg?semt=ais_hybrid";
  const vati3 =
    "https://img.freepik.com/premium-vector/stage-podium-with-lighting-stage-podium-scene-with-award-ceremony-blue-background-vector-illustration_3482-315.jpg?semt=ais_hybrid";
  const vati4 =
    "https://img.freepik.com/premium-vector/show-light-stage-podium-scene-with-award-ceremony-blue-background_3482-1787.jpg";
  const vati5 =
    "https://img.freepik.com/premium-vector/stage-podium-with-lighting-stage-podium-scene-with-award-ceremony-purple-background-vector-illustration_3482-3175.jpg";
  const vatiRock1 =
    "https://png.pngtree.com/background/20230401/original/pngtree-dark-stage-lighting-picture-image_2248024.jpg";
  const vatiRock2 =
    "https://img.freepik.com/premium-photo/surface-empty-dark-podium-with-pink-purple-lights-3d-render_314485-1207.jpg?semt=ais_hybrid";
  const vatiRock3 =
    "https://wallpapers.com/images/hd/stage-background-gq5woqi2j7n2zext.jpg";
  const vatiRock4 =
    "https://static.vecteezy.com/system/resources/thumbnails/022/009/725/small/music-night-party-background-illustration-ai-generative-free-photo.jpg";
  const vatiLv3 =
    "https://t3.ftcdn.net/jpg/07/72/34/58/360_F_772345846_zEVlMWIpo99zDdX5omqEuxqiXWZ5HHe2.jpg";
  const vatiLv4 =
    "https://t4.ftcdn.net/jpg/05/54/67/29/360_F_554672900_SS6IaLKfcDsKdfUAVE4MyfLwqP6B2Wxi.jpg";
  const vatiLv5 =
    "https://www.shutterstock.com/image-vector/colorful-dance-floor-music-stage-600nw-2104366796.jpg";
  const vatiLv6 = require("../assets/img/vatiDark.jpg");
  const vatiAni = require("../assets/img/vatiDark.gif");
  const d69S0r0bUCcBjoVNfZ = "https://tallalla.com/veti/d69S0r0bUCcBjoVNfZ.gif";
  const vatiLv7 =
    "https://www.shutterstock.com/image-vector/music-stage-dance-floor-disco-600nw-2335235505.jpg";
  const vatiEDM1 =
    "https://images.unsplash.com/photo-1574155376612-bfa4ed8aabfd?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bmlnaHRjbHVifGVufDB8fDB8fHww";


  // effects
  useEffect(() => {
    const t = setInterval(() => setAdIndex((p) => (p + 1) % ads.length), 3000);
    return () => clearInterval(t);
  }, [ads.length]);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [comments]);

  // handlers
  const addComment = () => {
    if (!newComment.trim()) return;
    setComments((prev) => [...prev, { text: newComment.trim() }]);
    setNewComment("");
    setShowSendButton(false);
    setIsTyping(false);
  };

  const quickComment = (txt) => setComments((prev) => [...prev, { text: txt }]);

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        setIsTyping(false);
        setModalGift(false);
        setModalProfile(false);
        setModalSetting(false);
        setModalVisible(false);
        setShowSendButton(false);
      }}
    >
      {/* ✅ ไม่ใช้ SafeAreaView อีกต่อไป — ใส่เฉพาะ paddingTop เท่ากับ insets.top */}
      <View style={[styles.safe, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.roomTitleContainer}>
            <TouchableOpacity style={styles.addButton} onPress={() => alert("เพิ่มสมาชิกในห้อง")}>
              <Feather name="plus" size={20} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.roomTitle}>ห้องปาร์ตี้ Solo</Text>
          </View>

          <View style={styles.profileContainer}>
            <View style={styles.profileTitleContainer}>
              {[1, 2, 3].map((i) => (
                <TouchableOpacity key={i} onPress={() => setModalProfile(true)}>
                  <Image source={{ uri: `https://i.pravatar.cc/100?img=${i}` }} style={styles.profileImage} />
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.moreButton} onPress={() => navigation.goBack()}>
                <Feather name="more-horizontal" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* หุบจอ -> mini session */}
          <TouchableOpacity
            onPress={() => {
              minimize();
              navigation.goBack();
            }}
            style={styles.navBtn}
          >
            <Feather name="minimize-2" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* รางวัล + ป้ายประกาศ */}
        <View style={styles.rewardAdContainer}>
          <View style={styles.rewardBox}>
            <Image source={giftImage} style={styles.giftBoxImage} />
            <Image source={giftImage1} style={styles.giftBoxImage2} />
            <Image source={giftImage2} style={styles.giftBoxImage3} />
          </View>

        <TouchableOpacity style={styles.adCard} onPress={() => navigation.navigate("Home")}>
            <Text style={styles.adText}>{ads[adIndex]}</Text>
          </TouchableOpacity>
        </View>

        {/* เวทีร้องเพลง */}
        <View style={styles.stageContainer}>
          {isFinesh ? (
            <>
              <Image source={{ uri: vatiRock4 }} style={styles.stageBackground} resizeMode="cover" />
              <Image source={{ uri: d69S0r0bUCcBjoVNfZ }} style={styles.stageBackgroundFn} resizeMode="contain" />
            </>
          ) : (
            <Image source={vatiLv6} style={styles.stageBackground} resizeMode="cover" />
          )}

          <TouchableOpacity style={styles.micContainer} onPress={() => setModalVisible(true)} activeOpacity={0.9}>
            <Entypo name="modern-mic" size={30} color="#ccc" />
            <Text style={styles.micText}>ร้องเพลง</Text>
          </TouchableOpacity>
        </View>

        {/* แถวโปรไฟล์เล็ก */}
        <View style={styles.profileRow}>
          {[1, 2, 3, 4].map((i) => (
            <TouchableOpacity key={i} onPress={() => setModalProfile(true)}>
              <Image
                source={{ uri: `https://i.pravatar.cc/100?img=${i}` }}
                style={[styles.profileImageSmall, i === 1 && { borderWidth: 2, borderColor: "#FF6481" }]}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* คอมเมนต์ */}
        <ScrollView style={styles.commentContainer} ref={scrollViewRef}>
          {comments.map((c, idx) => (
            <View key={`${c.text}-${idx}`} style={styles.comment}>
              <Image source={{ uri: "https://i.pravatar.cc/100?img=1" }} style={styles.profileImage} />
              <Text style={styles.commentText}>{c.text}</Text>
            </View>
          ))}
        </ScrollView>

        {/* แถบล่าง */}
        <View style={styles.bottomContainer}>
          <View style={styles.inputContainer}>
            <TouchableOpacity style={styles.selectSongButton} onPress={() => setModalVisible(true)}>
              <MaterialCommunityIcons name="music-note-plus" size={26} color="#fff" />
            </TouchableOpacity>

            {!isTyping && (
              <TouchableOpacity
                style={styles.chatButton}
                onPress={() => {
                  setIsTyping(true);
                  setShowSendButton(true);
                }}
              >
                <Feather name="message-circle" size={22} color="#fff" />
              </TouchableOpacity>
            )}

            {isTyping && (
              <>
                <View style={styles.textDrag}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {commentsForm.map((cm) => (
                      <TouchableOpacity key={cm.id} onPress={() => quickComment(cm.text)}>
                        <Text style={styles.commentDrag}>{cm.text}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <TextInput
                  style={styles.commentInput}
                  value={newComment}
                  onChangeText={setNewComment}
                  placeholder="พิมพ์ข้อความ"
                  placeholderTextColor="#888"
                  onSubmitEditing={addComment}
                  returnKeyType="send"
                />

                <TouchableOpacity style={styles.emojiButton} onPress={addComment}>
                  <Feather name="smile" size={20} color="#ccc" />
                </TouchableOpacity>
              </>
            )}
          </View>

          {showSendButton && (
            <TouchableOpacity style={styles.sendButton} onPress={addComment} activeOpacity={0.9}>
              <Feather name="send" size={20} color="#fff" />
            </TouchableOpacity>
          )}

          {!isTyping && (
            <>
              {modalVolume ? (
                <TouchableOpacity style={styles.volumeButton} onPress={() => setModalVolume(false)}>
                  <Feather name="volume-2" size={22} color="#FF4081" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={styles.volumeButtonAlt} onPress={() => setModalVolume(true)}>
                  <Feather name="volume-x" size={22} color="#fff" />
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.settingButton} onPress={() => setModalSetting(true)}>
                <Feather name="grid" size={22} color="#FF4081" />
              </TouchableOpacity>

              <TouchableOpacity style={styles.sendGiftFab} onPress={() => setModalGift(true)}>
                <Feather name="gift" size={24} color="yellow" />
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* ===== Modals (ไม่ยุ่งกับ SafeArea เพื่อไม่ให้ตำแหน่งเพี้ยน) ===== */}

        {/* Profile */}
        <Modal animationType="slide" transparent visible={modalProfile} onRequestClose={() => setModalProfile(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeBar} onPress={() => setModalProfile(false)} />
              <Text style={styles.modalTitleTxt}>Profile</Text>
              <Text style={{ color: "#fff" }}>รายละเอียดโปรไฟล์…</Text>
            </View>
          </View>
        </Modal>

        {/* เลือกเพลง */}
        <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeBar} onPress={() => setModalVisible(false)} />

              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tab, activeTab === "สมุดเพลง" && styles.activeTab]}
                  onPress={() => setActiveTab("สมุดเพลง")}
                >
                  <Text style={styles.tabText}>สมุดเพลง</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, activeTab === "เพลงที่ขอ" && styles.activeTab]}
                  onPress={() => setActiveTab("เพลงที่ขอ")}
                >
                  <Text style={styles.tabText}>เพลงที่ขอ</Text>
                </TouchableOpacity>
              </View>

              {activeTab === "สมุดเพลง" ? (
                <>
                  <View style={{ width: "100%" }}>
                    <Feather name="search" size={18} color="#fff" style={styles.searchIcon} />
                    <TextInput
                      style={styles.searchInput}
                      placeholder="ค้นหาเพลง..."
                      placeholderTextColor="#ccc"
                      value={searchQuery}
                      onChangeText={setSearchQuery}
                    />
                  </View>

                  <FlatList
                    data={filteredSongs}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                      <TouchableOpacity style={styles.songRow} onPress={() => alert(`เลือก ${item.title}`)}>
                        <Image source={item.photo} style={styles.photoSongImage} />
                        <Text style={styles.songTitle}>{item.title}</Text>
                        <Feather name="play" size={16} color="#FF4D4F" />
                      </TouchableOpacity>
                    )}
                  />
                </>
              ) : (
                <FlatList
                  data={filteredRequestedSongs}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={styles.songItem}>
                      <Text style={{ color: "#fff" }}>{item.title}</Text>
                    </View>
                  )}
                />
              )}
            </View>
          </View>
        </Modal>

        {/* มอบของขวัญ */}
        <Modal animationType="slide" transparent visible={modalGift} onRequestClose={() => setModalGift(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeBar} onPress={() => setModalGift(false)} />
              <Text style={styles.modalTitleTxt}>มอบของขวัญ</Text>

              <FlatList
                data={dataGift}
                keyExtractor={(item) => item.id}
                numColumns={4}
                contentContainerStyle={styles.giftList}
                columnWrapperStyle={{ gap: 6 }}
                renderItem={({ item }) => {
                  const isSelected = selectedGift === item.id;
                  return (
                    <TouchableOpacity
                      style={[styles.giftItem, isSelected && styles.giftItemActive]}
                      onPress={() => setSelectedGift(item.id)}
                      activeOpacity={0.9}
                    >
                      <Image source={item.img} style={styles.giftImage} />
                      <Text style={styles.giftTitle}>{item.title}</Text>
                    </TouchableOpacity>
                  );
                }}
              />
            </View>

            {/* แถบส่งของขวัญให้ใคร */}
            <View style={styles.bottomContainer}>
              <View style={[styles.inputContainer, { justifyContent: "flex-start" }]}>
                <Image source={{ uri: "https://i.pravatar.cc/100?img=1" }} style={styles.profileImage} />
                <Text style={{ color: "#fff", marginLeft: 10 }}>Name</Text>
              </View>
              <TouchableOpacity
                style={[styles.sendButton, { position: "relative", right: 0, backgroundColor: "#FF4081" }]}
                onPress={() => {
                  if (!selectedGift) return alert("เลือกรายการของขวัญก่อน");
                  alert(`ส่งของขวัญ: ${selectedGift}`);
                  setModalGift(false);
                }}
              >
                <Feather name="send" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* ตั้งค่าห้อง */}
        <Modal animationType="slide" transparent visible={modalSetting} onRequestClose={() => setModalSetting(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity style={styles.closeBar} onPress={() => setModalSetting(false)} />
              <Text style={styles.modalTitleTxt}>ตั้งค่าห้อง</Text>
              <Text style={{ color: "#fff" }}>ตั้งค่าอื่น ๆ …</Text>
            </View>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#000333" },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: "#000",
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  roomTitleContainer: { flexDirection: "row", alignItems: "center" },
  roomTitle: { fontSize: 14, fontWeight: "bold", color: "#FF4081", marginLeft: 6 },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
  },
  moreButton: {
    width: 28,
    height: 28,
    marginLeft: 6,
    borderRadius: 14,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
  },
  profileContainer: { flexDirection: "row" },
  profileTitleContainer: { flexDirection: "row", alignItems: "center" },
  profileImage: { width: 24, height: 24, borderRadius: 12, marginLeft: 5 },

  rewardAdContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    alignItems: "center",
  },
  rewardBox: {
    width: "58%",
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  giftBoxImage: { width: 40, height: 30, marginRight: 8 },
  giftBoxImage2: { width: 40, height: 40, marginHorizontal: 4 },
  giftBoxImage3: { width: 32, height: 32, marginLeft: 5, marginRight: 4 },

  adCard: {
    width: "36%",
    paddingVertical: 10,
    backgroundColor: "#f1f1f1",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  adText: { fontSize: 14, color: "#333", textAlign: "center", fontWeight: "700" },

  stageContainer: {
    width: "100%",
    height: "40%",
    position: "relative",
    marginTop: -6,
    backgroundColor: "#000",
  },
  stageBackground: { width: "100%", height: "100%" },
  stageBackgroundFn: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -6,
    height: "75%",
  },
  micContainer: {
    position: "absolute",
    bottom: 88,
    alignSelf: "center",
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "rgba(0,0,0,0.45)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  micText: { color: "#eee", fontSize: 13, marginTop: 6 },

  profileRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    paddingHorizontal: 6,
    marginTop: 6,
  },
  profileImageSmall: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    margin: 4,
  },

  commentContainer: { flex: 1, marginTop: 6, maxHeight: 260, paddingHorizontal: 12 },
  comment: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 6,
    paddingVertical: 4,
  },
  commentText: { fontSize: 14, color: "#fff", paddingLeft: 6, maxWidth: "80%" },

  bottomContainer: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  inputContainer: { flexDirection: "row", alignItems: "center", flex: 1 },

  selectSongButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },

  textDrag: {
    position: "absolute",
    top: -42,
    left: 0,
    right: 0,
    flexDirection: "row",
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#000",
  },
  commentDrag: { fontSize: 14, color: "#fff", marginRight: 18 },

  commentInput: {
    width: 200,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    color: "#111",
  },
  emojiButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },

  volumeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  volumeButtonAlt: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "red",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  settingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    borderWidth: 1,
    borderColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  sendGiftFab: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#FF4081",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },

  // ===== Modals (คงเดิม, ไม่โดน paddingTop) =====
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  modalContent: {
    width: "100%",
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#222",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "70%",
  },
  closeBar: {
    alignSelf: "center",
    width: "30%",
    height: 4,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 10,
  },
  modalTitleTxt: { color: "#fff", fontSize: 18, fontWeight: "800", marginBottom: 10 },

  tabContainer: { flexDirection: "row", marginBottom: 10 },
  tab: { flex: 1, padding: 10, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "transparent" },
  activeTab: { borderBottomColor: "#ffcc00" },
  tabText: { color: "#fff", fontSize: 16, fontWeight: "800" },

  searchIcon: { position: "absolute", left: 8, top: 10, zIndex: 1 },
  searchInput: {
    width: "100%",
    backgroundColor: "#333",
    color: "#fff",
    borderRadius: 8,
    paddingLeft: 30,
    paddingVertical: 8,
    marginBottom: 10,
    fontSize: 16,
  },

  songRow: {
    width: "100%",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#444",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  photoSongImage: { width: 36, height: 36, borderRadius: 18 },
  songTitle: { color: "#fff", flex: 1 },

  giftList: { alignItems: "center", paddingTop: 6, paddingBottom: 10 },
  giftItem: {
    width: "24%",
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  giftItemActive: { borderWidth: 2, borderColor: "#ffcc00", backgroundColor: "rgba(255,204,0,0.18)" },
  giftImage: { width: 60, height: 60, resizeMode: "contain" },
  giftTitle: { color: "#fff", marginTop: 6, fontSize: 12 },
});

export default PartyRoomSolo;
