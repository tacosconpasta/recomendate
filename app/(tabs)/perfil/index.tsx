import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, ProfilePicture } from "../../../components";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

const ORANGE = "#F06A35";
const GRAY = "#8A8A8E";

const MOCK_RECOMMENDATIONS = [
  {
    id: '101',
    tmdb_id: 27205,
    tipo: 'pelicula',
    comentario: '¡Increíble de principio a fin! Te vuela la cabeza.',
    visibilidad: 'seguidores',
    created_at: '2026-07-15T10:00:00Z',
    poster_url: ''
  },
  {
    id: '102',
    tmdb_id: 1399,
    tipo: 'serie',
    comentario: 'La mejor serie, aunque el final me decepcionó un poco.',
    visibilidad: 'solo_destinatarios',
    created_at: '2026-07-10T14:30:00Z',
    poster_url: ''
  }
];

// Perfil: datos personales, círculo, recomendaciones publicadas y sesión.
export default function Perfil() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const fullName = user ? `${user.nombre} ${user.apellido}` : undefined;

  const handleLogout = async () => {
    await logout();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/(auth)/login");
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topHeader}>
            <Text style={styles.headerTitle}>Perfil</Text>
          </View>

          <View style={styles.center}>
            <Pressable style={styles.avatarContainer} onPress={() => router.push("/perfil/image")}>
              <View style={styles.avatarOuter}>
                <ProfilePicture name={fullName} size={90} />
              </View>
              <View style={styles.editBadge}>
                <Ionicons name="pencil" size={12} color="#FFF" />
              </View>
            </Pressable>
            <Text style={styles.name}>{fullName ?? "Invitado"}</Text>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>1,089</Text>
              <Text style={styles.statLabel}>Seguidores</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>275</Text>
              <Text style={styles.statLabel}>Seguidos</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>10</Text>
              <Text style={styles.statLabel}>Recomendaciones</Text>
            </View>
          </View>

          <Button
            text="Editar perfil"
            variant="secondary"
            size="small"
            onPress={() => router.push("/perfil/edit")}
          />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mi círculo</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.circleList}>
              {[1, 2, 3, 4, 5].map(id => (
                <View key={id} style={styles.circleItem}>
                  <View style={styles.circlePlaceholder} />
                </View>
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Pressable style={styles.sectionHeader} onPress={() => router.push("/perfil/recommendations")}>
              <Text style={styles.sectionTitle}>Últimas recomendaciones</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.MUTED_FOREGROUND} />
            </Pressable>
            <View style={styles.historyList}>
              {MOCK_RECOMMENDATIONS.map(rec => (
                <View key={rec.id} style={styles.historyCard}>
                  <View style={[styles.historyPoster, styles.historyPosterPlaceholder]}>
                    <Ionicons name="image-outline" size={28} color={COLORS.MUTED_FOREGROUND} />
                  </View>
                  <View style={styles.historyInfo}>
                    <View style={styles.historyHeader}>
                      <Text style={styles.historyType}>{rec.tipo === 'pelicula' ? 'Película' : 'Serie'}</Text>
                      <Text style={styles.historyDate}>{new Date(rec.created_at).toLocaleDateString()}</Text>
                    </View>
                    <Text style={styles.historyComment} numberOfLines={3}>{rec.comentario}</Text>
                    <Text style={styles.historyVisibility}>
                      {rec.visibilidad === 'seguidores' ? '👁️ Seguidores' : '🔒 Solo destinatarios'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <Button
            text="Cerrar sesión"
            variant="outline"
            onPress={handleLogout}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_20,
  },
  topHeader: {
    alignItems: "center",
    marginBottom: spacingVariables.PADDING_10,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: "#000",
  },
  center: {
    alignItems: "center",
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
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 10,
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
    marginTop: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_10,
  },
  sectionTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacingVariables.PADDING_5,
  },
  circleList: {
    gap: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_5,
  },
  circleItem: {
    alignItems: "center",
    width: 60,
  },
  circlePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.MUTED,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  historyList: {
    gap: spacingVariables.PADDING_15,
  },
  historyCard: {
    flexDirection: "row",
    backgroundColor: COLORS.CARD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_LG,
    overflow: "hidden",
  },
  historyPoster: {
    width: 80,
    height: 120,
    backgroundColor: COLORS.MUTED,
  },
  historyPosterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInfo: {
    flex: 1,
    padding: spacingVariables.PADDING_15,
    justifyContent: "space-between",
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingVariables.PADDING_5,
  },
  historyType: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
  },
  historyDate: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
  historyComment: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    lineHeight: 20,
    marginVertical: spacingVariables.PADDING_5,
  },
  historyVisibility: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: spacingVariables.PADDING_5,
  },
});
