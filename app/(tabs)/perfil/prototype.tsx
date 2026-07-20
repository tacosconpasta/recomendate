import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Image, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { fontFamilies } from "../../../styles/variables/fonts";

const ORANGE = "#F06A35";
const DARK = "#2D2D3A";
const GRAY = "#8A8A8E";

export default function ProfilePrototype() {
  const [activeTab, setActiveTab] = useState<"PROFILE" | "EDIT">("PROFILE");

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.flex} edges={['top']}>
        {activeTab === "PROFILE" ? <ProfileScreen /> : <EditProfileScreen />}
      </SafeAreaView>

      {/* Prototype Switcher */}
      <View style={styles.prototypeBar}>
        <Pressable 
          style={[styles.protoBtn, activeTab === "PROFILE" && styles.protoBtnActive]}
          onPress={() => setActiveTab("PROFILE")}
        >
          <Text style={[styles.protoBtnText, activeTab === "PROFILE" && {color: "#FFF"}]}>Profile</Text>
        </Pressable>
        <Pressable 
          style={[styles.protoBtn, activeTab === "EDIT" && styles.protoBtnActive]}
          onPress={() => setActiveTab("EDIT")}
        >
          <Text style={[styles.protoBtnText, activeTab === "EDIT" && {color: "#FFF"}]}>Edit</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Header({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <Pressable style={styles.backButton}>
        <Ionicons name="chevron-back" size={24} color="#000" />
      </Pressable>
      <Text style={styles.headerTitle}>{title}</Text>
      <View style={{ width: 24 }} /> {/* Spacer */}
    </View>
  );
}

function Avatar() {
  return (
    <View style={styles.avatarContainer}>
      <View style={styles.avatarOuter}>
        <Image 
          source={{ uri: "https://i.pravatar.cc/150?img=11" }} 
          style={styles.avatar} 
        />
      </View>
      <View style={styles.editBadge}>
        <Ionicons name="pencil" size={12} color="#FFF" />
      </View>
    </View>
  );
}

function ProfileScreen() {
  return (
    <View style={styles.flex}>
      <Header title="Profile" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.center}>
          <Avatar />
          <Text style={styles.name}>MD Rafi Islam</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statNum}>1,089</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>275</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.statBox}>
            <Text style={styles.statNum}>10</Text>
            <Text style={styles.statLabel}>Events</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Me</Text>
          <Text style={styles.aboutText}>
            Pellentesque mattis scelerisque aliquam tincidunt lacus. 
            Convallis aliquam tortor et tincidunt cras fringilla aliquet 
            amet. Mauris tempus ultrices fermentum aliquet. Justo 
            tortor amet placerat ornare. Gravida non cursus quis sed 
            ullamcorper eu sed sit. Urna tincidunt morbi netus leo. 
            Metus, scelerisque mauris quis risus leo... <Text style={styles.readMore}>Read More</Text>
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Interest</Text>
          <View style={styles.interestGrid}>
            <InterestPill icon="🏆" label="Design" />
            <InterestPill icon="🍔" label="Food" />
            <InterestPill icon="⚙️" label="Programing" />
            <InterestPill icon="🎵" label="Music" />
            <InterestPill icon="⚽" label="Sports" />
            <InterestPill icon="🎨" label="Art" />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function InterestPill({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillIcon}>{icon}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

function EditProfileScreen() {
  return (
    <View style={styles.flex}>
      <Header title="Edit Profile" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.center}>
          <Avatar />
        </View>
        
        <View style={styles.form}>
          <FormField label="Full Name" value="MD Rafi Islam" />
          <FormField label="Date of Birth" value="18 February, 2001" rightIcon={<Feather name="calendar" size={18} color={GRAY} />} />
          <FormField label="Location" value="Uttara, Dhaka, Bangladesh" rightIcon={<Ionicons name="location-outline" size={20} color={GRAY} />} />
          <FormField label="Interested Event" value="Design; Art; Sports; Programing; Food; Music" rightIcon={<Ionicons name="chevron-down" size={20} color={GRAY} />} />
        </View>

        <Pressable style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>SAVE CHANGES</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

function FormField({ label, value, rightIcon }: { label: string; value: string; rightIcon?: React.ReactNode }) {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.inputBox}>
        <TextInput style={styles.input} value={value} editable={false} />
        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFFFF" },
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: "#000",
  },
  center: {
    alignItems: "center",
    marginTop: 10,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 15,
  },
  avatarOuter: {
    padding: 3,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  editBadge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: ORANGE,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  name: {
    fontSize: 20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: "#000",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    marginTop: 25,
    marginBottom: 30,
  },
  statBox: {
    alignItems: "center",
  },
  statNum: {
    fontSize: 18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: "#000",
  },
  statLabel: {
    fontSize: 12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: GRAY,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: "#E5E5E5",
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: "#000",
    marginBottom: 15,
  },
  aboutText: {
    fontSize: 14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: GRAY,
    lineHeight: 22,
  },
  readMore: {
    color: ORANGE,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },
  interestGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  pillIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  pillLabel: {
    fontSize: 14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: "#333",
  },
  
  // Edit Profile specific
  form: {
    marginTop: 20,
    gap: 20,
  },
  fieldContainer: {},
  fieldLabel: {
    fontSize: 13,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: "#333",
    marginBottom: 8,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: GRAY,
  },
  rightIcon: {
    marginLeft: 10,
  },
  saveBtn: {
    backgroundColor: DARK,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 40,
    shadowColor: DARK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnText: {
    color: "#FFF",
    fontSize: 14,
    fontFamily: fontFamilies.FONT_BOLD,
    letterSpacing: 1,
  },

  prototypeBar: {
    position: "absolute", bottom: 30, left: 60, right: 60,
    backgroundColor: "#FFF", borderRadius: 30,
    flexDirection: "row", padding: 6,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 10,
  },
  protoBtn: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 24 },
  protoBtnActive: { backgroundColor: ORANGE },
  protoBtnText: { color: "#333", fontFamily: fontFamilies.FONT_BOLD, fontSize: 12 }
});
