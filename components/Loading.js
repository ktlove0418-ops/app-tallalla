import React, { useEffect } from "react";
import { View, Text, Image } from "react-native";
import { uiStyle } from "../assets/styles/uiStyle";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";

const logo = require("../assets/img/logo-preview-colorful.png");

export default function Loading() {
  const navigation = useNavigation();

  useEffect(() => {
    setTimeout(() => {
      navigation.replace("Home");
    }, 3000);
  }, []);

  return (
    <View style={uiStyle.container}>
      <Image source={logo} style={uiStyle.img} />
      <Text style={{ fontWeight: "900", fontSize: 32 }}>Welcome To Tallalla</Text>
      <StatusBar style="auto" />
    </View>
  );
}
