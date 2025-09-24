import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import firebase from "firebase/compat/app";
import "firebase/compat/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCm1pKyklDjPDQRe9d6cLlR5nFdUJkDXqY",
  authDomain: "tallalla.com",
  projectId: "tallalla-e2c19",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "593133769364"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const PhoneLogin = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationId, setVerificationId] = useState(null);
  const [otp, setOtp] = useState("");
  const recaptchaVerifier = React.useRef(null);

  const sendVerification = async () => {
    try {
      const phoneProvider = new firebase.auth.PhoneAuthProvider();
      const verificationId = await phoneProvider.verifyPhoneNumber(
        phoneNumber,
        recaptchaVerifier.current
      );
      setVerificationId(verificationId);
      Alert.alert("รหัส OTP ถูกส่งไปยังหมายเลขของคุณ");
    } catch (error) {
      Alert.alert("เกิดข้อผิดพลาด", error.message);
    }
  };

  const confirmCode = async () => {
    try {
      const credential = firebase.auth.PhoneAuthProvider.credential(
        verificationId,
        otp
      );
      await firebase.auth().signInWithCredential(credential);
      Alert.alert("ล็อกอินสำเร็จ!");
    } catch (error) {
      Alert.alert("OTP ไม่ถูกต้อง");
    }
  };

  return (
    <View style={styles.container}>
      <FirebaseRecaptchaVerifierModal ref={recaptchaVerifier} firebaseConfig={firebaseConfig} />
      <Text style={styles.title}>เข้าสู่ระบบด้วยเบอร์โทรศัพท์</Text>
      <TextInput
  placeholder="กรอกเบอร์โทร เช่น 0812345678"
  onChangeText={(text) => setPhoneNumber("+66" + text.slice(1))} // แปลง 0xxxxxxxxx เป็น +66xxxxxxxxx
  keyboardType="phone-pad"
  maxLength={10}
  style={styles.input}
/>
      <TouchableOpacity style={styles.button} onPress={sendVerification}>
        <Text style={styles.buttonText}>ส่ง OTP</Text>
      </TouchableOpacity>
      {verificationId && (
        <>
          <TextInput
            placeholder="กรอกรหัส OTP"
            onChangeText={setOtp}
            keyboardType="number-pad"
            style={styles.input}
          />
          <TouchableOpacity style={styles.button} onPress={confirmCode}>
            <Text style={styles.buttonText}>ยืนยัน OTP</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { color:"#fff",fontSize: 18, fontWeight: "bold", marginBottom: 20 },
  input: { width: "220",color:"#fff", padding: 10,backgroundColor: "#000", fontSize: 22, borderColor:"#aaa",borderWidth: 1, borderRadius: 10, marginBottom: 15 , textAlign: "center" },
  button: { backgroundColor: "#FFA500", padding: 10, borderRadius: 5, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 16 }
});

export default PhoneLogin;
