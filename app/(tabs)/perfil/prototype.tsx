import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Image, Pressable, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";
import { Button } from "../../../components";

// -- PROTOTYPE NOTES --
// This is a throwaway prototype to visualize the two states of the Profile UI 
// (Own Profile vs Public Profile) using the Vibrant & Block-based design system.
// Run this by navigating to /perfil/prototype in your app.

const { width } = Dimensions.get("window");
const COLUMN_COUNT = 3;
const POSTER_SPACING = 4;
// Calcula el ancho exacto para 3 columnas descontando paddings y espacios
const POSTER_WIDTH = (width - spacingVariables.PADDING_20 * 2 - POSTER_SPACING * (COLUMN_COUNT - 1)) / COLUMN_COUNT;

// Mock Data
const MOCK_USER = {
  name: "Alexis",
  username: "@alexis_movies",
  bio: "Cine, palomitas y cero snobismo. 🍿🎬",
  followers: 124,
  following: 89,
};

const MOCK_MOVIES = [
  "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dENHA.jpg",
  "https://image.tmdb.org/t/p/w500/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg",
  "https://image.tmdb.org/t/p/w500/d5iIlFn5s0ImszYzBPb8SPCPb1s.jpg",
  "https://image.tmdb.org/t/p/w500/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
  "https://image.tmdb.org/t/p/w500/wKIjI8QZUNk1JdUS1i59Gz5GzG0.jpg",
  "https://image.tmdb.org/t/p/w500/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
];

export default function ProfilePrototype() {
  const [activeVariant, setActiveVariant] = useState<"OWN" | "PUBLIC">("OWN");
  
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      
      <SafeAreaView style={styles.flex} edges={['top']}>
        {activeVariant === "OWN" ? <OwnProfile /> : <PublicProfile />}
      </SafeAreaView>

      {/* Floating Bottom Bar for Prototype Switching */}
      <View style={styles.prototypeBar}>
        <Pressable 
          style={[styles.protoBtn, activeVariant === "OWN" && styles.protoBtnActive]}
          onPress={() => setActiveVariant("OWN")}
        >
          <Text style={styles.protoBtnText}>Perfil Propio</Text>
        </Pressable>
        <Pressable 
          style={[styles.protoBtn, activeVariant === "PUBLIC" && styles.protoBtnActive]}
          onPress={() => setActiveVariant("PUBLIC")}
        >
          <Text style={styles.protoBtnText}>Perfil Público</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ProfileHeader({ isOwn }: { isOwn: boolean }) {
  return (
    <View style={styles.headerBlock}>
      <View style={styles.headerTop}>
        <View style={styles.avatarPlaceholder}>
          <Text style={styles.avatarLetter}>{MOCK_USER.name.charAt(0)}</Text>
        </View>
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{MOCK_USER.followers}</Text>
            <Text style={styles.statLabel}>Seguidores</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{MOCK_USER.following}</Text>
            <Text style={styles.statLabel}>Seguidos</Text>
          </View>
        </View>
      </View>

      <Text style={styles.name}>{MOCK_USER.name}</Text>
      <Text style={styles.username}>{MOCK_USER.username}</Text>
      <Text style={styles.bio}>{MOCK_USER.bio}</Text>

      <View style={styles.actionRow}>
        {isOwn ? (
          <Button text="Editar Perfil" variant="secondary" onPress={() => {}} style={styles.fullWidthButton} />
        ) : (
          <Button text="Seguir usuario" variant="primary" onPress={() => {}} style={styles.fullWidthButton} />
        )}
      </View>
    </View>
  );
}

function OwnProfile() {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <ProfileHeader isOwn={true} />
      
      <View style={styles.settingsBlock}>
        <Text style={styles.sectionTitle}>Ajustes de Cuenta</Text>
        
        <Pressable style={styles.settingItem}>
          <Text style={styles.settingText}>Notificaciones</Text>
        </Pressable>
        <Pressable style={styles.settingItem}>
          <Text style={styles.settingText}>Privacidad</Text>
        </Pressable>
        
        {/* We use an existing Button component, assuming it supports variant="outline" or similar. */}
        <View style={styles.logoutWrapper}>
          <Button text="Cerrar sesión" variant="outline" onPress={() => {}} />
        </View>
      </View>
    </ScrollView>
  );
}

function PublicProfile() {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      <ProfileHeader isOwn={false} />
      
      <View style={styles.gridContainer}>
        <Text style={styles.sectionTitle}>Recomendaciones ({MOCK_MOVIES.length})</Text>
        <View style={styles.grid}>
          {MOCK_MOVIES.map((url, i) => (
            <Pressable key={i} style={styles.posterWrapper}>
              <Image source={{ uri: url }} style={styles.poster} />
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Background inspired by UI-UX Vibrant theme (Light Rose)
  screen: { flex: 1, backgroundColor: "#FFF1F2" }, 
  flex: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_20,
    paddingBottom: 140, // space for proto bar
    gap: spacingVariables.PADDING_30,
  },
  
  // Header (Block-based vibrant style)
  headerBlock: {
    backgroundColor: "#FFFFFF",
    borderRadius: radiusVariables.RADIUS_XL,
    padding: spacingVariables.PADDING_20,
    borderWidth: 2,
    borderColor: "#FECDD3", 
    // Hard shadow characteristic of brutalist/vibrant modern UI
    shadowColor: "#E11D48",
    shadowOffset: { width: 4, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 8,
  },
  headerTop: { flexDirection: "row", alignItems: "center", marginBottom: spacingVariables.PADDING_20 },
  avatarPlaceholder: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: "#E11D48", // Primary Rose
    justifyContent: "center", alignItems: "center",
    borderWidth: 3, borderColor: "#FFFFFF"
  },
  avatarLetter: {
    fontSize: 36, fontFamily: fontFamilies.FONT_BOLD, color: "#FFFFFF",
  },
  statsContainer: { flex: 1, flexDirection: "row", justifyContent: "space-evenly" },
  statBox: { alignItems: "center" },
  statNumber: { fontSize: fontSizes.FONT_SIZE_24, fontFamily: fontFamilies.FONT_BOLD, color: "#881337" },
  statLabel: { fontSize: fontSizes.FONT_SIZE_12, fontFamily: fontFamilies.FONT_REGULAR, color: "#FB7185" },
  
  name: { fontSize: fontSizes.FONT_SIZE_24, fontFamily: fontFamilies.FONT_BOLD, color: "#881337" },
  username: { fontSize: fontSizes.FONT_SIZE_14, fontFamily: fontFamilies.FONT_SEMIBOLD, color: "#E11D48", marginBottom: spacingVariables.PADDING_10 },
  bio: { fontSize: fontSizes.FONT_SIZE_14, fontFamily: fontFamilies.FONT_REGULAR, color: "#881337", marginBottom: spacingVariables.PADDING_20 },
  
  actionRow: { flexDirection: "row", marginTop: spacingVariables.PADDING_10 },
  fullWidthButton: { flex: 1 },
  
  // Own Profile specific
  settingsBlock: { gap: spacingVariables.PADDING_15 },
  sectionTitle: { fontSize: fontSizes.FONT_SIZE_20, fontFamily: fontFamilies.FONT_BOLD, color: "#881337", marginBottom: spacingVariables.PADDING_10 },
  settingItem: {
    backgroundColor: "#FFFFFF",
    padding: spacingVariables.PADDING_20,
    borderRadius: radiusVariables.RADIUS_LG,
    borderWidth: 2, borderColor: "#FECDD3",
  },
  settingText: { fontSize: fontSizes.FONT_SIZE_16, fontFamily: fontFamilies.FONT_SEMIBOLD, color: "#881337" },
  logoutWrapper: { marginTop: spacingVariables.PADDING_20 },

  // Public Profile specific
  gridContainer: { flex: 1 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: POSTER_SPACING },
  posterWrapper: { 
    width: POSTER_WIDTH, 
    aspectRatio: 2/3, 
    backgroundColor: "#FECDD3", 
    borderRadius: radiusVariables.RADIUS_SM, 
    overflow: "hidden" 
  },
  poster: { width: "100%", height: "100%" },

  // Prototype Switcher Bar
  prototypeBar: {
    position: "absolute", bottom: 30, left: 20, right: 20,
    backgroundColor: "#881337", borderRadius: radiusVariables.RADIUS_FULL,
    flexDirection: "row", padding: 6,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 10,
  },
  protoBtn: { flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: radiusVariables.RADIUS_FULL },
  protoBtnActive: { backgroundColor: "#E11D48" },
  protoBtnText: { color: "#FFF", fontFamily: fontFamilies.FONT_BOLD, fontSize: fontSizes.FONT_SIZE_14 }
});
