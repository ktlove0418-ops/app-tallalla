import React, { useState } from 'react';
import { View, Text, Modal, Button, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

const SongListModal = () => {
  const [modalVisible, setModalVisible] = useState(false);
  
  const songs = [
    { id: '1', title: 'เพลงที่ 1' },
    { id: '2', title: 'เพลงที่ 2' },
    { id: '3', title: 'เพลงที่ 3' },
    { id: '4', title: 'เพลงที่ 4' },
  ];

  return (
    <View >
      {/* <Button title="แสดงรายการเพลง" onPress={() => setModalVisible(true)} /> */}
      <TouchableOpacity style={styles.selectSongButton} onPress={() => setModalVisible(true)} >
            {/* <Entypo name="mic" size={30} color="white" /> */}
            {/* <FontAwesome6 name="microphone-lines" size={30} color="#ccc" /> */}
            <MaterialCommunityIcons name="music-note-plus" size={30} color="#fff" />
            {/* <MaterialIcons name="queue-music" size={30} color="#fff" /> list song */}
          </TouchableOpacity>
      
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>รายการเพลง</Text>
            <FlatList
              data={songs}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.songItem}>
                  <Text style={{color:"#fff"}}>{item.title}</Text>
                </TouchableOpacity>
              )}
            />
            <Button title="ปิด" onPress={() => setModalVisible(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: "100%",
    padding: 20,
    backgroundColor: '#222',
    borderRadius: 0,
    alignItems: 'center',
    bottom:0,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color:"#fff",
  },
  songItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    width: '100%',
    alignItems: 'center',
    justifyContent: 'start',
  },
  selectSongButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#FF4081",
    justifyContent: "center",
    alignItems: "center",
    left:-10,
  },
});

export default SongListModal;
