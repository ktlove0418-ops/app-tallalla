import React from "react";
import { View, Text, Button } from "react-native";

export default function CreatePartyScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10 }}>
        สร้างห้องปาร์ตี้ 🎉
      </Text>
      <Button title="กลับไป Community" onPress={() => navigation.goBack()} />
    </View>
  );
}
