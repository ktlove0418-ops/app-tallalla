import { StyleSheet } from "react-native";

export const uiStyle = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
  },
  img: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  banner: {
    width: "90%",
    height: 150,
    resizeMode: "contain",
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#333",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  homeContent: {
    resizeMode: "contain",
    marginTop: 40,
  },
  button: {
    backgroundColor: "#ff5733",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 25,
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
  },
  backButton: {
    position: "absolute",
    top: 10,   // ปรับตำแหน่งด้านบน
    left: 10,  // ปรับตำแหน่งด้านขวา
    backgroundColor: "gray",
    padding: 10,
    borderRadius: 5,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
