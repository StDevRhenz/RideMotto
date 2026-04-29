import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  View,
  TextInput,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  RefreshControl
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { RootStackParams } from "../../navigation/navigation.type";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { removeUserSession, getUserSession } from "../../utils/authStorage";
import Cancel from "../../../assets/icons/cancel.svg";
import Edit from "../../../assets/icons/edit.svg";
import Rhenz from '../../../assets/images/rhenz.jpeg';
import Logout from '../../../assets/icons/logout.svg'
import { refreshTokenRequest, updateUserRequest, verifyTokenRequest } from "../../services/authService";
import { useAuthStore } from '../../store/useAuthStore';
import IP_ADDRESS from "../../api/IpAddress";
import { getAllUserInfoRequests } from "../../services/authService";

import * as ImagePicker from 'expo-image-picker';

const BASE_URL = `${IP_ADDRESS}`;


const CustomerProfile = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParams>>();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const logoutStore = useAuthStore(state => state.logout);
  const [refreshing, setRefreshing] = useState(false);

  const [editData, setEditData] = useState({
    user_id: "",
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    address: "",
    image_url: "",
    confirmPassword: "",
    password: "",
  });

  const onRefresh = async () => {
    setRefreshing(true);
    try {      
      await fetchUserInfo();
    } catch (error) {
      console.log("Refresh error:", error);
    } finally {
      setRefreshing(false); 
    }
  };

  const fetchUserInfo = async () => {
    try {
      const currentUser = useAuthStore.getState().user;
      if (!currentUser?.user_id) return logoutStore();

      const result = await getAllUserInfoRequests({ user_id: Number(currentUser.user_id) });

      // console.log("Hello maniga", result.user)
      if (result?.user) {
        setUser({
          ...result.user,
          token: currentUser.token,
          refreshToken: currentUser.refreshToken,
        });
      }

    } catch (error) {
      console.log("Fetch user info error:", error);
      logoutStore();
    }
  };

  useEffect(() => {
    if (isEditing && user) {
      setEditData({
        user_id: user.user_id ?? "",
        firstname: user.firstname ?? "",
        lastname: user.lastname ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
        address: user.address ?? "",
        image_url: user.image_url ?? "",
        password: "",
        confirmPassword: "",
      });
    }
  }, [isEditing, user]);

  useFocusEffect(
    useCallback(() => {
      setIsEditing(false);
    }, [])
  );

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) return Alert.alert("Permission required!");

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });

      if (result.canceled) return;

      const asset = result.assets?.[0];
      if (!asset?.uri) return;

      setEditData({ ...editData, image_url: asset.uri });
    } catch (err) {
      Alert.alert("Error", "Failed to pick image.");
    }
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert("Error", "User information not available.");
      return;
    }

    // Trim inputs
    const trimmedData = {
      ...editData,
      firstname: editData.firstname.trim(),
      lastname: editData.lastname.trim(),
      email: editData.email.trim(),
      phone: editData.phone.trim(),
      address: editData.address.trim(),
    };


    const emptyFields = [];
    if (!trimmedData.firstname) emptyFields.push("First Name");
    if (!trimmedData.lastname) emptyFields.push("Last Name");
    if (!trimmedData.email) emptyFields.push("Email");

    if (emptyFields.length > 0) {
      Alert.alert(
        "Required Fields",
        `Please fill in the following required field(s): ${emptyFields.join(", ")}`
      );
      return;
    }

    setLoading(true);
    try {
      const result = await updateUserRequest(trimmedData);
      const currentUser = useAuthStore.getState().user;
      if (result.user) {
        setUser({
          ...currentUser,
          ...result.user,
          user_id: result.user.user_id?.toString() ?? "",
        });
        await fetchUserInfo();
        setIsEditing(false);
        Alert.alert("Success", "Profile updated successfully!");
      } else {
        Alert.alert("Update failed", result.message);
      }
    } catch (error) {
      Alert.alert("Error", "Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = () => {
    setLoading(true);
    navigation.navigate('ForgotPassword', {isChangePassword: true,currentEmail: user?.email, } )
    // navigation.navigate('ForgotPassword', {
    //   isChangePassword: true,
    //   currentEmail: user?.email,
    // });
    setTimeout(() => setLoading(false), 500);
  };

  const handleLogout = () => {
    Alert.alert(
      "Log out of your account?",
      "",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "LOG OUT",
          style: "destructive",
          onPress: () => {
            removeUserSession();
            logoutStore();
          }
        }
      ]
    );
  };  

  if (!user) return <ActivityIndicator style={{ flex: 1 }} />;

  return (

    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : 'height'}
    >
      <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      //for Rerfresh of Home
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
        />
      }
      >

      <View style={styles.topRight}>
        <TouchableOpacity onPress={() => setIsEditing(prev => !prev)}>
          {isEditing ? (
            <Cancel width={28} height={28} fill="#ef4444" />
          ) : (
            <Edit width={28} height={28}/>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.avatarContainer}>
        <TouchableOpacity disabled={!isEditing} onPress={pickImage}>
          <Image
            source={
              (isEditing ? editData.image_url : user.image_url)?.startsWith("file://")
                ? { uri: isEditing ? editData.image_url : user.image_url }
                : (isEditing ? editData.image_url : user.image_url)
                ? { uri: `${BASE_URL}${isEditing ? editData.image_url : user.image_url}` }
                : Rhenz
            }
            style={styles.avatar}
          />
        </TouchableOpacity>
      </View>


      {isEditing ? (
        <>
          <View style={styles.row}>
            <View style={[styles.labelContainer, { marginRight: 10 }]}>
              <Text style={styles.label}>First Name</Text>
              <TextInput
                style={styles.input}
                value={editData.firstname}
                onChangeText={text => setEditData({ ...editData, firstname: text })}
                placeholder={user.firstname || "Enter first name"}
                placeholderTextColor="#ACACAC"
              />
            </View>
            <View style={styles.labelContainer}>
              <Text style={styles.label}>Last Name</Text>
              <TextInput
                style={styles.input}
                value={editData.lastname}
                onChangeText={text => setEditData({ ...editData, lastname: text })}
                placeholder={user.lastname || "Enter last name"}
                placeholderTextColor="#ACACAC"
              />
            </View>
          </View>
          {/* Hindi ko alam kung bug ba sya or feature AHAHAHA my backend 
          is not accepting empty string but the good thing here is hindi papayag si app na walang phone number after update profile, 
          it needs kapalitan dun sa phone number */}
          <View style={styles.labelContainerFull}>
            <Text style={styles.label}>Contact Number</Text>
            <TextInput
              style={styles.input}
              value={editData.phone}
              onChangeText={text => setEditData({ ...editData, phone: text })}
              placeholder={user.phone || "Enter contact number"}
              placeholderTextColor="#ACACAC"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.labelContainerFull}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              value={editData.email}
              onChangeText={text => setEditData({ ...editData, email: text })}
              placeholder={user.email || "Enter email"}
              placeholderTextColor="#ACACAC"
            />
          </View>

          <View style={styles.labelContainerFull}>
            <Text style={styles.label}>Address</Text>
            <TextInput
              style={styles.input}
              value={editData.address}
              onChangeText={text => setEditData({ ...editData, address: text })}
              placeholder={user.address || "Enter Address"}
              placeholderTextColor="#ACACAC"
            />
          </View>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.passwordButton} onPress={handleChangePassword}>
            <Text style={styles.passwordText}>--Request Change Password--</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.nameText}>{user.firstname} {user.lastname}</Text>
          <Text style={styles.roleText}>{user.role}</Text>

          <View style={styles.horizontalLine} />

          <View style={styles.section}>
            <Text style={styles.contact}>Contact Details</Text>

            <View style={styles.detailBlock}>
              <Text style={styles.detailTitle}>Phone:</Text>
              <Text style={styles.detailValue}>{user.phone || "Not Provided"}</Text>
            </View>
            <View style={styles.detailBlock}>
              <Text style={styles.detailTitle}>Email:</Text>
              <Text style={styles.detailValue}>{user.email}</Text>
            </View>
            <View style={styles.detailBlock}>
              <Text style={styles.detailTitle}>Address:</Text>
              <Text style={styles.detailValue}>{user.address || "Not Provided"}</Text>
            </View>

            <View style={styles.horizontalLine} />

            <TouchableOpacity
              style={styles.logoutButtonFlat}
              onPress={handleLogout}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#2F398A" />
              ) : (
                <View style={styles.logoutContent}>
                  <Logout width={20} height={20} fill="#2F398A" />
                  <Text style={styles.logoutTextFlat}>Logout</Text>
                </View>
              )}
            </TouchableOpacity> 
            <View style={styles.horizontalLine} />
          </View>
        </>
      )}

      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default CustomerProfile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  horizontalLine: {
    width: "100%",
    height: 1,
    backgroundColor: "#DFE2FF",
    marginVertical: 15,
  },

  horizontalLineEditing: {
    width: "40%",
    height: 1,
    backgroundColor: "#DFE2FF",
    marginVertical: 15,
  },

  topRight: {
    position: "absolute",
    top: 20,
    right: 25,
    zIndex: 10,
  },

  avatarContainer: { 
    marginBottom: 25, 
    alignItems: "center", 
  },
  
  avatar: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    borderWidth: 2, 
    borderColor: "#1e293b"  
  },

  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#cbd5e1",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: { fontSize: 36, color: "#1e293b", fontWeight: "bold" },

  row: {
    flexDirection: "row",
    justifyContent: "center",
    width: "90%",
    marginBottom: 20,
  },
  labelContainer: { flex: 1 },
  labelContainerFull: {
    width: "90%",
    marginBottom: 20,
  },
  label: {
    fontWeight: "500",
    color: "#2F398A",
    marginBottom: 6,
    fontSize: 14,
    fontFamily: 'Inter',
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#2F398A",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#2F398A",
    backgroundColor: "#fff",
    fontFamily: 'Inter',
  },

  saveButton: {
    width: "90%",
    backgroundColor: "#F9833A",
    paddingVertical: 14,
    borderRadius: 10,
    // marginTop: 5,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "600", fontSize: 16, fontFamily: 'Inter' },

  nameText: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#2F398A",
    fontFamily: 'Inter',
  },
  roleText: {
    fontSize: 16,
    color: "#2F398A",
    marginBottom: 20,
    fontFamily: 'Inter',
  },
  section: {
    alignSelf: "flex-start",
    marginTop: 10,
    width: "90%",
  },
  detailBlock: {
    // flexDirection: "row",
    marginBottom: 12,
  },
  detailTitle: {
    color: "#ACACAC",
    fontWeight: "600",
    marginBottom: 4,
    fontSize: 13,
    fontFamily: 'Inter',
  },
  detailValue: {
    color: "#000",
    fontWeight: "400",
    fontSize: 14,
    fontFamily: 'Inter',
  },
  sectionTitle: {
    fontWeight: "bold",
    marginBottom: 5,
    color: "#2F398A",
    fontSize: 16,
    fontFamily: 'Inter',
  },
  contact: {
    fontWeight: "bold",
    // marginBottom: 10,
    color: "#2F398A",
    fontSize: 16,
    fontFamily: 'Inter',
  },

  logoutButtonFlat: {
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  logoutContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
  },
  logoutTextFlat: {
    color: "#2F398A",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
    fontFamily: 'Inter',
  },
  passwordButton:{
    // width: "90%",
    // backgroundColor: "#F9833A",
    
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 5,
    alignItems: "center",
  },

  passwordText: {
    color: "#ACACAC",
    fontSize: 12,
    fontFamily: 'Inter',
  },

  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },
});


