import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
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
import { Button, Popup, RecomendacionCard } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { contarNoLeidas } from "../../../lib/api/notificaciones";
import {
  marcarInteres,
  obtenerFeed,
  quitarInteres,
  RecomendacionResponse,
} from "../../../lib/api/recomendaciones";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";

// Tamaño de página del feed (scroll infinito con hasMore).
const PAGE = 10;

//Muro principal: recomendaciones del círculo y las dirigidas al usuario.
export default function Inicio() {
  const router = useRouter();

  const [recomendaciones, setRecomendaciones] = useState<RecomendacionResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  // Error de carga del feed: se muestra inline (no intrusivo).
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  // Error de una acción deliberada (interés): se muestra en Popup.
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  // Badge de la campanita de notificaciones.
  const [noLeidas, setNoLeidas] = useState(0);

  const cargar = useCallback(async (refrescar = false) => {
    if (refrescar) setRefrescando(true);
    setErrorCarga(null);

    // El contador de la campanita es secundario: si falla, no afecta al muro.
    contarNoLeidas()
      .then((r) => setNoLeidas(r.noLeidasCount))
      .catch(() => {});

    try {
      const pagina = await obtenerFeed(PAGE, 0);
      setRecomendaciones(pagina.items);
      setHasMore(pagina.hasMore);
    } catch (e) {
      setErrorCarga(e instanceof ApiError ? e.message : "No se pudo cargar el muro.");
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  // Recargar al volver a la pestaña, para reflejar publicaciones nuevas.
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const cargarMas = async () => {
    if (!hasMore || cargandoMas || cargando) return;

    setCargandoMas(true);
    try {
      const pagina = await obtenerFeed(PAGE, recomendaciones.length);
      setRecomendaciones((prev) => [...prev, ...pagina.items]);
      setHasMore(pagina.hasMore);
    } catch {
      // El scroll infinito reintenta solo al volver a llegar al final.
    } finally {
      setCargandoMas(false);
    }
  };

  // Alterna "me interesa" con actualización optimista; el backend devuelve el
  // estado y contador autoritativos, y ante error se revierte.
  const alternarInteres = async (recomendacion: RecomendacionResponse) => {
    const interesabaAntes = recomendacion.meInteresa;

    const aplicar = (meInteresa: boolean, interesesCount: number) =>
      setRecomendaciones((prev) =>
        prev.map((r) => (r.id === recomendacion.id ? { ...r, meInteresa, interesesCount } : r)),
      );

    aplicar(!interesabaAntes, recomendacion.interesesCount + (interesabaAntes ? -1 : 1));

    try {
      const resp = interesabaAntes
        ? await quitarInteres(recomendacion.id)
        : await marcarInteres(recomendacion.id);
      aplicar(resp.meInteresa, resp.interesesCount);
    } catch (e) {
      aplicar(interesabaAntes, recomendacion.interesesCount);
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo actualizar el interés.");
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
        <Ionicons name="film-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
        <Text style={styles.emptyText}>
          Aquí aparecerá lo que le recomienden a las personas que sigues y lo
          que te dediquen a ti. Empieza siguiendo a alguien desde Buscar.
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <FlatList
          data={recomendaciones}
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
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title}>Recomendate</Text>
              <View style={styles.headerAcciones}>
                <Pressable
                  onPress={() => router.push("/notificaciones")}
                  style={styles.campanita}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Notificaciones"
                >
                  <Ionicons name="notifications-outline" size={24} color={COLORS.FOREGROUND} />
                  {noLeidas > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {noLeidas > 9 ? "9+" : noLeidas}
                      </Text>
                    </View>
                  )}
                </Pressable>
                <Button
                  text="+ Crear"
                  size="small"
                  onPress={() => router.navigate("/crear")}
                />
              </View>
            </View>
          }
          ListEmptyComponent={renderVacio()}
          ListFooterComponent={
            cargandoMas ? (
              <ActivityIndicator color={COLORS.PRIMARY} style={styles.footerLoader} />
            ) : null
          }
          renderItem={({ item }) => (
            <RecomendacionCard
              recomendacion={item}
              onPress={() => router.push(`/recomendacion/${item.id}`)}
              onPressUsuario={(nombreUsuario) => router.push(`/usuario/${nombreUsuario}`)}
              onToggleInteres={() => alternarInteres(item)}
            />
          )}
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

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    //Espacio para que el TabBar flotante no tape el contenido
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_15,
    flexGrow: 1,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  headerAcciones: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  campanita: {
    position: "relative",
  },

  badge: {
    position: "absolute",
    top: -4,
    right: -6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.DESTRUCTIVE,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },

  badgeText: {
    fontSize: fontSizes.FONT_SIZE_10,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.DESTRUCTIVE_FOREGROUND,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_40,
    paddingVertical: spacingVariables.PADDING_60,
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
});
