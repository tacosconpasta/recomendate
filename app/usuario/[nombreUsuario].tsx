import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Popup, ProfilePicture, RecomendacionCard } from "../../components";
import { ApiError } from "../../lib/api/client";
import { dejarDeSeguir, obtenerPerfil, PerfilResponse, seguir } from "../../lib/api/profile";
import {
  marcarInteres,
  obtenerRecomendacionesDeUsuario,
  obtenerRecomendacionesRecibidas,
  quitarInteres,
  RecomendacionResponse,
} from "../../lib/api/recomendaciones";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

const GRAY = "#8A8A8E";

// Tamaño de página de las recomendaciones del perfil.
const PAGE_RECS = 10;

// Mini-pestañas del perfil. Lo central de la aplicación es ver lo que le
// recomiendan a la persona, así que "Recibidas" es la vista principal y lo que
// ella publica queda como vista secundaria (al estilo de la pestaña de
// etiquetados de un perfil).
type TabRecs = "recibidas" | "publicadas";

// Perfil de otro usuario. A diferencia del perfil propio, no permite editar ni
// cambiar la foto: muestra los datos públicos y el botón de seguir/dejar de seguir.
export default function UsuarioPerfil() {
  const router = useRouter();
  const params = useLocalSearchParams<{ nombreUsuario: string }>();
  const nombreUsuario = params.nombreUsuario;

  const [perfil, setPerfil] = useState<PerfilResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [procesando, setProcesando] = useState(false);

  // Recomendaciones de la mini-pestaña activa del perfil.
  const [tab, setTab] = useState<TabRecs>("recibidas");
  const [recomendaciones, setRecomendaciones] = useState<RecomendacionResponse[]>([]);
  const [hasMoreRecs, setHasMoreRecs] = useState(false);
  const [cargandoRecs, setCargandoRecs] = useState(true);

  const pedirPagina = (destino: TabRecs, offset: number) =>
    destino === "recibidas"
      ? obtenerRecomendacionesRecibidas(nombreUsuario, PAGE_RECS, offset)
      : obtenerRecomendacionesDeUsuario(nombreUsuario, PAGE_RECS, offset);

  const cargarRecomendaciones = async (destino: TabRecs) => {
    setCargandoRecs(true);
    setRecomendaciones([]);
    try {
      const pagina = await pedirPagina(destino, 0);
      setRecomendaciones(pagina.items);
      setHasMoreRecs(pagina.hasMore);
    } catch {
      // El perfil sigue siendo útil sin la lista; se muestra el estado vacío.
      setRecomendaciones([]);
      setHasMoreRecs(false);
    } finally {
      setCargandoRecs(false);
    }
  };

  const cargarMasRecomendaciones = async () => {
    if (!hasMoreRecs || cargandoRecs) return;

    setCargandoRecs(true);
    try {
      const pagina = await pedirPagina(tab, recomendaciones.length);
      setRecomendaciones((prev) => [...prev, ...pagina.items]);
      setHasMoreRecs(pagina.hasMore);
    } catch {
      // Se puede reintentar con el mismo botón.
    } finally {
      setCargandoRecs(false);
    }
  };

  const cambiarTab = (destino: TabRecs) => {
    if (destino === tab) return;
    setTab(destino);
    cargarRecomendaciones(destino);
  };

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const p = await obtenerPerfil(nombreUsuario);
        if (active) setPerfil(p);
      } catch (e) {
        if (active) setError(e instanceof ApiError ? e.message : "No se pudo cargar el perfil.");
      } finally {
        if (active) setLoading(false);
      }
    })();

    setTab("recibidas");
    cargarRecomendaciones("recibidas");

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nombreUsuario]);

  // Sigue/deja de seguir con actualización optimista del botón y del contador de
  // seguidores. El backend devuelve el estado y el total autoritativos.
  const alternarSeguir = async () => {
    if (!perfil || procesando) return;

    const original = perfil;
    const seguiaAntes = perfil.meSigue;

    setPerfil({
      ...perfil,
      meSigue: !seguiaAntes,
      seguidoresCount: perfil.seguidoresCount + (seguiaAntes ? -1 : 1),
    });
    setProcesando(true);

    try {
      const resp = seguiaAntes
        ? await dejarDeSeguir(perfil.nombreUsuario)
        : await seguir(perfil.nombreUsuario);

      setPerfil((prev) =>
        prev ? { ...prev, meSigue: resp.siguiendo, seguidoresCount: resp.seguidoresCount } : prev,
      );
    } catch (e) {
      setPerfil(original);
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo actualizar el seguimiento.");
    } finally {
      setProcesando(false);
    }
  };

  // Alterna "me interesa" sobre una tarjeta de la lista, con actualización
  // optimista y reversión ante error.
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

  if (loading) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    );
  }

  if (!perfil) {
    return (
      <View style={styles.screen}>
        <StatusBar style="dark" />
        <SafeAreaView style={styles.flex}>
          <View style={styles.header}>
            <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={8}>
              <Ionicons name="chevron-back" size={24} color={COLORS.FOREGROUND} />
            </Pressable>
          </View>
          <View style={styles.centered}>
            <Ionicons name="person-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
            <Text style={styles.errorText}>{error ?? "No se pudo cargar el perfil."}</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const fullName = `${perfil.nombre} ${perfil.apellido}`;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton} hitSlop={8}>
            <Ionicons name="chevron-back" size={24} color={COLORS.FOREGROUND} />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>@{perfil.nombreUsuario}</Text>
          <View style={styles.backButton} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.center}>
            <View style={styles.avatarOuter}>
              <ProfilePicture uri={perfil.fotoPerfilUrl} name={fullName} size={90} />
            </View>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.username}>@{perfil.nombreUsuario}</Text>
            {perfil.biografia ? <Text style={styles.bio}>{perfil.biografia}</Text> : null}
          </View>

          {!perfil.esMio && (
            <Button
              text={perfil.meSigue ? "Siguiendo" : "Seguir"}
              variant={perfil.meSigue ? "outline" : "primary"}
              onPress={alternarSeguir}
              disabled={procesando}
            />
          )}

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

          <View style={styles.section}>
            <View style={styles.tabsRow}>
              <Pressable
                style={[styles.tabBtn, tab === "recibidas" && styles.tabBtnActiva]}
                onPress={() => cambiarTab("recibidas")}
                accessibilityRole="button"
                accessibilityState={{ selected: tab === "recibidas" }}
              >
                <Ionicons
                  name="gift-outline"
                  size={15}
                  color={tab === "recibidas" ? COLORS.PRIMARY : COLORS.MUTED_FOREGROUND}
                />
                <Text style={[styles.tabText, tab === "recibidas" && styles.tabTextActiva]}>
                  Recibidas
                </Text>
              </Pressable>

              <Pressable
                style={[styles.tabBtn, tab === "publicadas" && styles.tabBtnActiva]}
                onPress={() => cambiarTab("publicadas")}
                accessibilityRole="button"
                accessibilityState={{ selected: tab === "publicadas" }}
              >
                <Ionicons
                  name="megaphone-outline"
                  size={15}
                  color={tab === "publicadas" ? COLORS.PRIMARY : COLORS.MUTED_FOREGROUND}
                />
                <Text style={[styles.tabText, tab === "publicadas" && styles.tabTextActiva]}>
                  Publicadas
                </Text>
              </Pressable>
            </View>

            {recomendaciones.map((rec) => (
              <RecomendacionCard
                key={rec.id}
                recomendacion={rec}
                //En "Publicadas" el autor es el dueño del perfil: la firma sobra
                mostrarFirma={tab === "recibidas"}
                onPress={() => router.push(`/recomendacion/${rec.id}`)}
                onPressUsuario={(usuario) => router.push(`/usuario/${usuario}`)}
                onToggleInteres={() => alternarInteres(rec)}
              />
            ))}

            {cargandoRecs && (
              <ActivityIndicator color={COLORS.PRIMARY} style={styles.recsLoader} />
            )}

            {!cargandoRecs && recomendaciones.length === 0 && (
              <Text style={styles.placeholderText}>
                {tab === "recibidas"
                  ? `Todavía nadie le ha recomendado nada a ${perfil.nombre}.`
                  : `${perfil.nombre} aún no ha publicado recomendaciones.`}
              </Text>
            )}

            {hasMoreRecs && !cargandoRecs && (
              <Button
                text="Ver más"
                variant="outline"
                size="small"
                onPress={cargarMasRecomendaciones}
              />
            )}
          </View>
        </ScrollView>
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
  centered: {
    flex: 1,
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingTop: spacingVariables.PADDING_10,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_40,
    gap: spacingVariables.PADDING_20,
  },
  center: {
    alignItems: "center",
  },
  avatarOuter: {
    padding: 3,
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginBottom: 15,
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
  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  recsLoader: {
    marginVertical: spacingVariables.PADDING_10,
  },

  tabsRow: {
    flexDirection: "row",
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: 3,
    gap: 3,
  },

  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacingVariables.PADDING_10,
    borderRadius: radiusVariables.RADIUS_MD,
  },

  tabBtnActiva: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  tabText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  tabTextActiva: {
    color: COLORS.PRIMARY,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },
});
