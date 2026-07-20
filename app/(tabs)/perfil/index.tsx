import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Modal, ProfilePicture } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { obtenerMiPerfil, obtenerSeguidos, PerfilResponse, UsuarioResumen } from "../../../lib/api/profile";
import { useAuth } from "../../../lib/auth/AuthContext";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

const ORANGE = "#F06A35";
const GRAY = "#8A8A8E";

// Perfil propio: datos personales y contadores desde GET /profile, más el
// círculo (a quienes sigo) desde GET /profile/{usuario}/seguidos.
export default function Perfil() {
  const router = useRouter();
  const { logout } = useAuth();

  const [perfil, setPerfil] = useState<PerfilResponse | null>(null);
  const [circulo, setCirculo] = useState<UsuarioResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmarCierre, setConfirmarCierre] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const p = await obtenerMiPerfil();
      setPerfil(p);

      // El círculo (a quienes sigo) es secundario: si falla, no bloquea el perfil.
      try {
        const seguidos = await obtenerSeguidos(p.nombreUsuario);
        setCirculo(seguidos.items);
      } catch {
        setCirculo([]);
      }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo cargar el perfil.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Recargar el perfil cada vez que la pantalla toma foco (p. ej. al volver de
  // editar el perfil o cambiar la foto). Mientras recarga con un perfil ya
  // cargado, se mantiene el contenido visible en lugar del spinner.
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const handleLogout = async () => {
    setConfirmarCierre(false);
    await logout();
    if (router.canDismiss()) {
      router.dismissAll();
    }
    router.replace("/(auth)/login");
  };

  if (loading && !perfil) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    );
  }

  if (!perfil) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <StatusBar style="dark" />
        <Text style={styles.errorText}>{error ?? "No se pudo cargar el perfil."}</Text>
        <Button
          text="Reintentar"
          variant="secondary"
          size="small"
          onPress={cargar}
        />
      </View>
    );
  }

  const fullName = `${perfil.nombre} ${perfil.apellido}`;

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
            <Pressable
              onPress={() => setConfirmarCierre(true)}
              style={styles.logoutButton}
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              hitSlop={8}
            >
              <Ionicons name="log-out-outline" size={24} color={COLORS.DESTRUCTIVE} />
            </Pressable>
          </View>

          <View style={styles.center}>
            <Pressable style={styles.avatarContainer} onPress={() => router.push("/perfil/image")}>
              <View style={styles.avatarOuter}>
                <ProfilePicture uri={perfil.fotoPerfilUrl} name={fullName} size={90} />
              </View>
              <View style={styles.editBadge}>
                <Ionicons name="pencil" size={12} color="#FFF" />
              </View>
            </Pressable>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.username}>@{perfil.nombreUsuario}</Text>
            {perfil.biografia ? (
              <Text style={styles.bio}>{perfil.biografia}</Text>
            ) : null}
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{perfil.seguidoresCount}</Text>
              <Text style={styles.statLabel}>Seguidores</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{perfil.seguidosCount}</Text>
              <Text style={styles.statLabel}>Seguidos</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.statBox}>
              <Text style={styles.statNum}>{perfil.recomendacionesCount}</Text>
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
            {circulo.length > 0 ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.circleList}>
                {circulo.map((u) => (
                  <View key={u.id} style={styles.circleItem}>
                    <ProfilePicture uri={u.fotoPerfilUrl} name={`${u.nombre} ${u.apellido}`} size={60} />
                    <Text style={styles.circleName} numberOfLines={1}>{u.nombre}</Text>
                  </View>
                ))}
              </ScrollView>
            ) : (
              <Text style={styles.placeholderText}>Aún no sigues a nadie.</Text>
            )}
          </View>

          {/* "Enviadas" y no "mis recomendaciones": lo que el usuario le ha
              recomendado a otros, para no confundirlo con las que recibe. */}
          <View style={styles.section}>
            <Pressable style={styles.sectionHeader} onPress={() => router.push("/perfil/recommendations")}>
              <Text style={styles.sectionTitle}>Recomendaciones enviadas</Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.MUTED_FOREGROUND} />
            </Pressable>
            <Text style={styles.placeholderText}>
              {perfil.recomendacionesCount > 0
                ? `Has enviado ${perfil.recomendacionesCount} recomendación(es) a otras personas.`
                : "Aún no le has recomendado nada a nadie."}
            </Text>
          </View>

        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={confirmarCierre}
        title="¿Cerrar sesión?"
        confirmText="Cerrar sesión"
        cancelText="Cancelar"
        destructive
        onConfirm={handleLogout}
        onClose={() => setConfirmarCierre(false)}
      >
        <Text style={styles.logoutModalText}>
          Se cerrará tu sesión en este dispositivo.
        </Text>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
    paddingHorizontal: spacingVariables.PADDING_20,
  },
  errorText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacingVariables.PADDING_10,
  },
  logoutButton: {
    padding: 4,
  },
  logoutModalText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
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
  username: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 2,
  },
  bio: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    textAlign: "center",
    marginTop: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_10,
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
    width: 64,
    gap: spacingVariables.PADDING_5,
  },
  circleName: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    maxWidth: 64,
  },
  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
