import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal as RNModal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Modal, Popup, RadioGroup, SearchBar } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import {
  actualizarRecomendacion,
  eliminarRecomendacion,
  obtenerRecomendacionesDeUsuario,
  RecomendacionResponse,
  Visibilidad,
} from "../../../lib/api/recomendaciones";
import { useAuth } from "../../../lib/auth/AuthContext";
import { ContenidoTmdb, obtenerContenido } from "../../../lib/tmdb";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

// Visibilidad real de una recomendación (columna `visibilidad`): solo dos modos.
const VISIBILITY_OPTIONS = [
  { label: "Mis seguidores", value: "seguidores" },
  { label: "Solo destinatarios", value: "solo_destinatarios" },
];

// Gestión de las recomendaciones enviadas (las que el usuario le ha hecho a
// otros; no confundir con las que recibe, que viven en su perfil público):
// lista completa con buscador local, cambio de visibilidad y eliminación.
export default function Recommendations() {
  const router = useRouter();
  const { user } = useAuth();

  const [recomendaciones, setRecomendaciones] = useState<RecomendacionResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  // Contenidos de TMDB resueltos por clave "tipo:tmdbId" para título y portada.
  const [contenidos, setContenidos] = useState<Record<string, ContenidoTmdb | null>>({});

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRec, setSelectedRec] = useState<RecomendacionResponse | null>(null);
  const [newVisibility, setNewVisibility] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [recAEliminar, setRecAEliminar] = useState<RecomendacionResponse | null>(null);

  const cargar = useCallback(async () => {
    if (!user) return;

    setCargando(true);
    setErrorCarga(null);
    try {
      // Sobre el perfil propio el backend devuelve todas las recomendaciones.
      const pagina = await obtenerRecomendacionesDeUsuario(user.nombreUsuario, 50, 0);
      setRecomendaciones(pagina.items);
    } catch (e) {
      setErrorCarga(e instanceof ApiError ? e.message : "No se pudieron cargar tus recomendaciones.");
    } finally {
      setCargando(false);
    }
  }, [user]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Resolver título y portada de cada contenido para render y buscador local.
  useEffect(() => {
    recomendaciones.forEach((rec) => {
      const clave = `${rec.tipo}:${rec.tmdbId}`;
      if (clave in contenidos) return;

      obtenerContenido(rec.tmdbId, rec.tipo).then((contenido) =>
        setContenidos((prev) => ({ ...prev, [clave]: contenido })),
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recomendaciones]);

  const tituloDe = (rec: RecomendacionResponse) =>
    contenidos[`${rec.tipo}:${rec.tmdbId}`]?.titulo
      || (rec.tipo === "pelicula" ? "Película" : "Serie");

  const termino = searchQuery.trim().toLowerCase();
  const filteredRecs = termino
    ? recomendaciones.filter(
        (rec) =>
          tituloDe(rec).toLowerCase().includes(termino)
          || rec.comentario.toLowerCase().includes(termino),
      )
    : recomendaciones;

  const handleOpenModal = (rec: RecomendacionResponse) => {
    setSelectedRec(rec);
    setNewVisibility(rec.visibilidad);
  };

  const handleCloseModal = () => {
    setSelectedRec(null);
  };

  const handleSave = async () => {
    if (!selectedRec || !newVisibility || guardando) return;

    setGuardando(true);
    try {
      const actualizada = await actualizarRecomendacion(selectedRec.id, {
        comentario: selectedRec.comentario,
        visibilidad: newVisibility as Visibilidad,
      });
      setRecomendaciones((prev) =>
        prev.map((r) => (r.id === actualizada.id ? actualizada : r)),
      );
      handleCloseModal();
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo cambiar la visibilidad.");
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async () => {
    const objetivo = recAEliminar;
    if (!objetivo) return;

    setRecAEliminar(null);
    try {
      await eliminarRecomendacion(objetivo.id);
      setRecomendaciones((prev) => prev.filter((r) => r.id !== objetivo.id));
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo eliminar la recomendación.");
    }
  };

  const getVisibilityLabel = (v: string) =>
    v === "seguidores" ? "Seguidores" : "Solo destinatarios";

  const renderPoster = (rec: RecomendacionResponse, estilo: object) => {
    const contenido = contenidos[`${rec.tipo}:${rec.tmdbId}`];

    if (contenido?.posterUrl) {
      return <Image source={{ uri: contenido.posterUrl }} style={estilo} />;
    }

    return (
      <View style={[estilo, styles.posterPlaceholder]}>
        <Ionicons name="image-outline" size={28} color={COLORS.MUTED_FOREGROUND} />
      </View>
    );
  };

  const renderLista = () => {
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

    if (filteredRecs.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="film-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>
            {recomendaciones.length === 0
              ? "Aún no le has recomendado nada a nadie."
              : "Ninguna recomendación coincide con la búsqueda."}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.listContainer}>
        {filteredRecs.map((rec) => (
          <View key={rec.id} style={styles.card}>
            {renderPoster(rec, styles.poster)}

            <View style={styles.infoContainer}>
              <Pressable onPress={() => router.push(`/recomendacion/${rec.id}`)}>
                <Text style={styles.cardTitle} numberOfLines={2}>{tituloDe(rec)}</Text>
                <Text style={styles.cardType}>
                  {rec.tipo === "pelicula" ? "Película" : "Serie"}
                </Text>
                <Text style={styles.cardComment} numberOfLines={2}>{rec.comentario}</Text>
              </Pressable>

              <View style={styles.statsRow}>
                <View style={styles.stat}>
                  <Ionicons name="heart-outline" size={14} color={COLORS.MUTED_FOREGROUND} />
                  <Text style={styles.statText}>{rec.interesesCount}</Text>
                </View>
                <View style={styles.stat}>
                  <Ionicons name="chatbubble-outline" size={13} color={COLORS.MUTED_FOREGROUND} />
                  <Text style={styles.statText}>{rec.comentariosCount}</Text>
                </View>
              </View>

              <View style={{ flex: 1 }} />

              <View style={styles.actionsRow}>
                <Pressable
                  style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                  onPress={() => handleOpenModal(rec)}
                  accessibilityRole="button"
                >
                  <Ionicons name="eye-outline" size={16} color={COLORS.PRIMARY} />
                  <Text style={styles.actionButtonText}>{getVisibilityLabel(rec.visibilidad)}</Text>
                </Pressable>

                <Pressable
                  onPress={() => setRecAEliminar(rec)}
                  hitSlop={8}
                  accessibilityRole="button"
                >
                  <Ionicons name="trash-outline" size={18} color={COLORS.DESTRUCTIVE} />
                </Pressable>
              </View>
            </View>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.titleRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={COLORS.FOREGROUND} />
            </Pressable>
            <Text style={styles.title}>Recomendaciones enviadas</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.searchContainer}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar recomendación..."
            />
          </View>
        </View>

        {/* Lista */}
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {renderLista()}
        </ScrollView>
      </SafeAreaView>

      {/* Modal Inferior para Cambiar Privacidad */}
      <RNModal
        visible={!!selectedRec}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleCloseModal} />

          <View style={styles.modalContent}>
            {selectedRec && (
              <>
                <View style={styles.modalHeaderInfo}>
                  {renderPoster(selectedRec, styles.modalPoster)}
                  <View style={styles.modalTextInfo}>
                    <Text style={styles.modalTitle} numberOfLines={2}>
                      {tituloDe(selectedRec)}
                    </Text>
                    <Text style={styles.modalSubtitle}>
                      {selectedRec.tipo === "pelicula" ? "Película" : "Serie"}
                    </Text>
                    <Text style={styles.modalComment} numberOfLines={2}>
                      {selectedRec.comentario}
                    </Text>
                  </View>
                </View>

                <Text style={styles.privacyLabel}>Visibilidad:</Text>

                <RadioGroup
                  options={VISIBILITY_OPTIONS}
                  value={newVisibility}
                  onChange={setNewVisibility}
                />

                <View style={styles.modalFooter}>
                  <View style={{ flex: 1 }}>
                    <Button text="Cancelar" variant="secondary" onPress={handleCloseModal} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button
                      text={guardando ? "Guardando..." : "Guardar"}
                      variant="primary"
                      disabled={guardando}
                      onPress={handleSave}
                    />
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </RNModal>

      {/* Confirmación de borrado */}
      <Modal
        visible={recAEliminar !== null}
        title="¿Eliminar recomendación?"
        onClose={() => setRecAEliminar(null)}
        confirmText="Eliminar"
        destructive
        onConfirm={handleEliminar}
      >
        <Text style={styles.modalComment}>
          Se quitará de los muros y perfiles. Las listas de quienes la guardaron
          no se modifican.
        </Text>
      </Modal>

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
  headerContainer: {
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_10,
    backgroundColor: COLORS.BACKGROUND,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_10,
    marginBottom: spacingVariables.PADDING_10,
  },
  backBtn: {
    padding: 8,
  },
  title: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  searchContainer: {
    paddingHorizontal: spacingVariables.PADDING_20,
  },
  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    flexGrow: 1,
  },
  listContainer: {
    gap: spacingVariables.PADDING_10,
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

  /* Card */
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_MD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_15,
  },
  poster: {
    width: 80,
    height: 120,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },
  posterPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  infoContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  cardType: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
    marginTop: 2,
  },
  cardComment: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 4,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
    marginTop: 6,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  statText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacingVariables.PADDING_10,
    marginTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
    alignSelf: "flex-start",
  },
  actionButtonPressed: {
    backgroundColor: COLORS.INPUT,
  },
  actionButtonText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.PRIMARY,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: COLORS.OVERLAY,
  },
  modalBackdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: radiusVariables.RADIUS_XL,
    borderTopRightRadius: radiusVariables.RADIUS_XL,
    padding: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_40,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  modalHeaderInfo: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_15,
    marginBottom: spacingVariables.PADDING_20,
  },
  modalPoster: {
    width: 70,
    height: 100,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },
  modalTextInfo: {
    flex: 1,
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  modalComment: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    lineHeight: 18,
  },
  privacyLabel: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_15,
  },
  modalFooter: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_10,
    marginTop: spacingVariables.PADDING_20,
  },
});
