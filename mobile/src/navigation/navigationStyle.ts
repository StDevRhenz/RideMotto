import { StyleSheet } from "react-native";

export const navigationStyle = StyleSheet.create({
  navigation: {
    backgroundColor: "#2F398A",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute", // para di mag-overlay
    borderTopWidth: 0, // Pang alis ng white lines
    elevation: 0, // remove shadow sa Android
  },

  mechNavigation: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    position: "absolute", // para di mag-overlay
    borderTopWidth: 0, // Pang alis ng white lines
    elevation: 0, // remove shadow sa Android
    paddingBottom: 5,
  },


});

export const tabBarColors = {
  active: "#FFB856",
  inactive: "#020B5C",
};

export const MechtabBarColors = {
  active: "#F9833A",
  inactive: "#2F398A",
};

export default navigationStyle;
