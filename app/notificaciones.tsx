import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Popup, ProfilePicture } from "../components";
import { ApiError } from "../lib/api/client";
import {
  marcarLeida,
  marcarTodasLeidas,
  NotificacionResponse,
  obtenerNotificaciones,
  TipoNotificacion,
} from "../lib/api/notificaciones";
import { COLORS } from "../styles/variables/colors";
import { fontFamilies } from "../styles/variables/fonts";
import { fontSizes } from "../styles/variables/fontSize";
import { radiusVariables } from "../styles/variables/radius";
import { spacingVariables } from "../styles/variables/spacing";

// Tamaño de página de la bandeja (scroll infinito con hasMore).
const PAGE = 20;

// Ícono según el tipo de actividad que generó la notificación.
const ICONOS: Record<TipoNotificacion, keyof typeof Ionicons.glyphMap> = {
  nuevo_seguidor:         "person-add-outline",
  recomendacion_recibida: "gift-outline",
  comentario_nuevo:       "chatbubble-outline",
  interes_nuevo:          "heart-outline",
};

// Fecha corta para cada fila (p. ej. "15 jul").
function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  return fecha.toLocaleDateString("es", { day: "numeric", month: "short" });
}

// Bandeja de notificaciones: la actividad dirigida al usuario (nuevos
// seguidores, recomendaciones recibidas, comentarios e intereses). Tocar una
// la marca como leída y navega a su destino cuando lo tiene.
export default function Notificaciones() {
  const router = useRouter();

  const [notificaciones, setNotificaciones] = useState<NotificacionResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  const hayNoLeidas = notificaciones.some((n) => n.leidaAt === null);

  const cargar = useCallback(async (refrescar = false) => {
    if (refrescar) setRefrescando(true);
    setErrorCarga(null);

    try {
      const pagina = await obtenerNotificaciones(PAGE, 0);
      setNotificaciones(pagina.items);
      setHasMore(pagina.hasMore);
    } catch (e) {
      setErrorCarga(
        e instanceof ApiError ? e.message : "No se pudieron cargar las notificaciones.",
      );
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cargarMas = async () => {
    if (!hasMore || cargandoMas || cargando) return;

    setCargandoMas(true);
    try {
      const pagina = await obtenerNotificaciones(PAGE, notificaciones.length);
      setNotificaciones((prev) => [...prev, ...pagina.items]);
      setHasMore(pagina.hasMore);
    } catch {
      // El scroll infinito reintenta al volver a llegar al final.
    } finally {
      setCargandoMas(false);
    }
  };

  // Tocar una notificación la marca como leída (optimista, sin bloquear la
  // navegación) y abre su destino: la recomendación asociada o, para un nuevo
  // seguidor, el perfil de quien siguió.
  const abrir = (notificacion: NotificacionResponse) => {
    if (notificacion.leidaAt === null) {
      setNotificaciones((prev) =>
        prev.map((n) =>
          n.id === notificacion.id ? { ...n, leidaAt: new Date().toISOString() } : n,
        ),
      );
      marcarLeida(notificacion.id).catch(() => {});
    }

    if (notificacion.recomendacionId !== null) {
      router.push(`/recomendacion/${notificacion.recomendacionId}`);
    } else if (notificacion.tipo === "nuevo_seguidor" && notificacion.actor) {
      router.push(`/usuario/${notificacion.actor.nombreUsuario}`);
    }
  };

  const marcarTodas = async () => {
    const previas = notificaciones;
    setNotificaciones((prev) =>
      prev.map((n) => (n.leidaAt === null ? { ...n, leidaAt: new Date().toISOString() } : n)),
    );

    try {
      await marcarTodasLeidas();
    } catch (e) {
      setNotificaciones(previas);
      setErrorAccion(
        e instanceof ApiError ? e.message : "No se pudieron marcar las notificaciones.",
      );
    }
  };

  const renderVacio = () => {
    if (cargando) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (errorCarga) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="cloud-offline-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>{errorCarga}</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Ionicons name="notifications-off-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
        <Text style={styles.emptyText}>
          Aún no tienes notificaciones. Aquí verás cuando te sigan, te
          recomienden algo o interactúen con tus recomendaciones.
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.headerBtn} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={COLORS.FOREGROUND} />
          </Pressable>
          <Text style={styles.headerTitle}>Notificaciones</Text>
          {hayNoLeidas ? (
            <Pressable
              onPress={marcarTodas}
              style={styles.headerBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Marcar todas como leídas"
            >
              <Ionicons name="checkmark-done-outline" size={22} color={COLORS.PRIMARY} />
            </Pressable>
          ) : (
            <View style={styles.headerBtn} />
          )}
        </View>

        <FlatList
          data={notificaciones}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() => cargar(true)}
              tintColor={COLORS.PRIMARY}
            />
          }
          onEndReached={cargarMas}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={renderVacio()}
          ListFooterComponent={
            cargandoMas ? (
              <ActivityIndicator color={COLORS.PRIMARY} style={styles.footerLoader} />
            ) : null
          }
          renderItem={({ item }) => {
            const noLeida = item.leidaAt === null;
            return (
              <Pressable
                style={({ pressed }) => [
                  styles.row,
                  noLeida && styles.rowNoLeida,
                  pressed && styles.rowPressed,
                ]}
                onPress={() => abrir(item)}
                accessibilityRole="button"
              >
                {item.actor ? (
                  <ProfilePicture
                    uri={item.actor.fotoPerfilUrl}
                    name={`${item.actor.nombre} ${item.actor.apellido}`}
                    size={44}
                  />
                ) : (
                  <View style={styles.iconoCirculo}>
                    <Ionicons
                      name={ICONOS[item.tipo]}
                      size={20}
                      color={COLORS.MUTED_FOREGROUND}
                    />
                  </View>
                )}

                <View style={styles.rowInfo}>
                  <Text
                    style={[styles.mensaje, noLeida && styles.mensajeNoLeida]}
                    numberOfLines={2}
                  >
                    {item.mensaje}
                  </Text>
                  <View style={styles.metaRow}>
                    <Ionicons
                      name={ICONOS[item.tipo]}
                      size={12}
                      color={COLORS.MUTED_FOREGROUND}
                    />
                    <Text style={styles.fecha}>{formatearFecha(item.createdAt)}</Text>
                  </View>
                </View>

                {noLeida && <View style={styles.puntoNoLeida} />}
              </Pressable>
            );
          }}
        />
      </SafeAreaView>

      <Popup
        visible={errorAccion !== null}
        title="Atención"
        message={errorAccion ?? undefined}
        variant="error"
        onClose={() => setErrorAccion(null)}
      />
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingTop: spacingVariables.PADDING_10,
  },

  headerBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_40,
    gap: spacingVariables.PADDING_5,
    flexGrow: 1,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_40,
    gap: spacingVariables.PADDING_15,
  },

  emptyText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
  },

  footerLoader: {
    marginTop: spacingVariables.PADDING_10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_10,
    borderRadius: radiusVariables.RADIUS_LG,
  },

  rowNoLeida: {
    backgroundColor: COLORS.MUTED,
  },

  rowPressed: {
    backgroundColor: COLORS.INPUT,
  },

  iconoCirculo: {
    width: 44,
    height: 44,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.MUTED,
    alignItems: "center",
    justifyContent: "center",
  },

  rowInfo: {
    flex: 1,
  },

  mensaje: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
  },

  mensajeNoLeida: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },

  fecha: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  //Punto que marca las notificaciones sin leer
  puntoNoLeida: {
    width: 9,
    height: 9,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.DESTRUCTIVE,
  },
});
