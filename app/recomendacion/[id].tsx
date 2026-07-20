import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Modal, Popup, ProfilePicture, RecomendacionCard } from "../../components";
import { ApiError } from "../../lib/api/client";
import { agregarALista } from "../../lib/api/listas";
import {
  comentar,
  ComentarioResponse,
  COMENTARIO_MAX,
  eliminarComentario,
  eliminarRecomendacion,
  marcarInteres,
  marcarVista,
  obtenerComentarios,
  obtenerRecomendacion,
  quitarInteres,
  RecomendacionResponse,
} from "../../lib/api/recomendaciones";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

// Tamaño de página del hilo de comentarios.
const PAGE = 20;

// Detalle de una recomendación: la tarjeta completa con su hilo de comentarios
// y el cuadro para comentar. Si el usuario es destinatario, al abrirla se marca
// como vista; si es el autor, puede eliminarla desde aquí.
export default function DetalleRecomendacion() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const id = Number(params.id);

  const [recomendacion, setRecomendacion] = useState<RecomendacionResponse | null>(null);
  const [comentarios, setComentarios] = useState<ComentarioResponse[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [nuevoComentario, setNuevoComentario] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Confirmaciones de borrado (recomendación propia / comentario propio).
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [comentarioAEliminar, setComentarioAEliminar] = useState<ComentarioResponse | null>(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);

    try {
      const [rec, pagina] = await Promise.all([
        obtenerRecomendacion(id),
        obtenerComentarios(id, PAGE, 0),
      ]);
      setRecomendacion(rec);
      setComentarios(pagina.items);
      setHasMore(pagina.hasMore);

      // Como destinatario, abrir el detalle cuenta como verla.
      if (rec.esParaMi && rec.vistoAt === null) {
        marcarVista(id)
          .then((v) => setRecomendacion((prev) => (prev ? { ...prev, vistoAt: v.vistoAt } : prev)))
          .catch(() => {});
      }
    } catch (e) {
      setErrorCarga(e instanceof ApiError ? e.message : "No se pudo cargar la recomendación.");
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cargarMasComentarios = async () => {
    if (!hasMore || cargandoMas) return;

    setCargandoMas(true);
    try {
      const pagina = await obtenerComentarios(id, PAGE, comentarios.length);
      setComentarios((prev) => [...prev, ...pagina.items]);
      setHasMore(pagina.hasMore);
    } catch {
      // Se reintenta al volver a llegar al final del hilo.
    } finally {
      setCargandoMas(false);
    }
  };

  const alternarInteres = async () => {
    if (!recomendacion) return;

    const original = recomendacion;
    const interesabaAntes = recomendacion.meInteresa;

    setRecomendacion({
      ...recomendacion,
      meInteresa: !interesabaAntes,
      interesesCount: recomendacion.interesesCount + (interesabaAntes ? -1 : 1),
    });

    try {
      const resp = interesabaAntes ? await quitarInteres(id) : await marcarInteres(id);
      setRecomendacion((prev) =>
        prev ? { ...prev, meInteresa: resp.meInteresa, interesesCount: resp.interesesCount } : prev,
      );
    } catch (e) {
      setRecomendacion(original);
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo actualizar el interés.");
    }
  };

  const enviarComentario = async () => {
    const contenido = nuevoComentario.trim();
    if (contenido.length === 0 || enviando) return;

    setEnviando(true);
    try {
      const creado = await comentar(id, contenido);
      setComentarios((prev) => [...prev, creado]);
      setRecomendacion((prev) =>
        prev ? { ...prev, comentariosCount: prev.comentariosCount + 1 } : prev,
      );
      setNuevoComentario("");
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo enviar el comentario.");
    } finally {
      setEnviando(false);
    }
  };

  const confirmarEliminarComentario = async () => {
    const objetivo = comentarioAEliminar;
    if (!objetivo) return;

    setComentarioAEliminar(null);
    try {
      await eliminarComentario(id, objetivo.id);
      setComentarios((prev) => prev.filter((c) => c.id !== objetivo.id));
      setRecomendacion((prev) =>
        prev ? { ...prev, comentariosCount: Math.max(0, prev.comentariosCount - 1) } : prev,
      );
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo eliminar el comentario.");
    }
  };

  // Guarda el contenido de la recomendación en la lista personal, registrando
  // esta recomendación como origen ("recomendada por").
  const guardarEnLista = async () => {
    if (!recomendacion) return;

    try {
      await agregarALista({
        tmdbId: recomendacion.tmdbId,
        tipo: recomendacion.tipo,
        recomendacionOrigenId: recomendacion.id,
      });
      setAviso("Guardada en tu lista.");
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setAviso("Ya está en tu lista.");
      else setErrorAccion(e instanceof ApiError ? e.message : "No se pudo guardar en la lista.");
    }
  };

  const eliminar = async () => {
    setConfirmarEliminar(false);
    try {
      await eliminarRecomendacion(id);
      router.back();
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo eliminar la recomendación.");
    }
  };

  const renderComentario = (comentario: ComentarioResponse) => (
    <View style={styles.comentarioRow}>
      <Pressable
        onPress={() => router.push(`/usuario/${comentario.autor.nombreUsuario}`)}
        accessibilityRole="button"
      >
        <ProfilePicture
          uri={comentario.autor.fotoPerfilUrl}
          name={`${comentario.autor.nombre} ${comentario.autor.apellido}`}
          size={34}
        />
      </Pressable>

      <View style={styles.comentarioBurbuja}>
        <View style={styles.comentarioHeader}>
          <Text style={styles.comentarioAutor} numberOfLines={1}>
            @{comentario.autor.nombreUsuario}
          </Text>
          {comentario.esMio && (
            <Pressable
              onPress={() => setComentarioAEliminar(comentario)}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Ionicons name="trash-outline" size={15} color={COLORS.MUTED_FOREGROUND} />
            </Pressable>
          )}
        </View>
        <Text style={styles.comentarioTexto}>{comentario.contenido}</Text>
      </View>
    </View>
  );

  const renderContenido = () => {
    if (cargando) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (!recomendacion) {
      return (
        <View style={styles.centered}>
          <Ionicons name="film-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>
            {errorCarga ?? "No se pudo cargar la recomendación."}
          </Text>
        </View>
      );
    }

    return (
      <>
        <FlatList
          data={comentarios}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onEndReached={cargarMasComentarios}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <RecomendacionCard
                recomendacion={recomendacion}
                expandible
                onPressUsuario={(nombreUsuario) => router.push(`/usuario/${nombreUsuario}`)}
                onToggleInteres={alternarInteres}
              />
              <Text style={styles.seccionTitulo}>Comentarios</Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>Sé la primera persona en comentar.</Text>
          }
          ListFooterComponent={
            cargandoMas ? (
              <ActivityIndicator color={COLORS.PRIMARY} style={styles.footerLoader} />
            ) : null
          }
          renderItem={({ item }) => renderComentario(item)}
        />

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={nuevoComentario}
            onChangeText={setNuevoComentario}
            placeholder="Escribe un comentario..."
            placeholderTextColor={COLORS.PLACEHOLDER}
            maxLength={COMENTARIO_MAX}
            multiline
          />
          <Pressable
            style={styles.enviarBtn}
            onPress={enviarComentario}
            disabled={enviando || nuevoComentario.trim().length === 0}
            accessibilityRole="button"
          >
            {enviando ? (
              <ActivityIndicator size="small" color={COLORS.PRIMARY_FOREGROUND} />
            ) : (
              <Ionicons name="arrow-up" size={18} color={COLORS.PRIMARY_FOREGROUND} />
            )}
          </Pressable>
        </View>
      </>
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
          <Text style={styles.headerTitle}>Recomendación</Text>
          <View style={styles.headerAcciones}>
            {recomendacion ? (
              <Pressable
                onPress={guardarEnLista}
                style={styles.headerBtn}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Guardar en mi lista"
              >
                <Ionicons name="bookmark-outline" size={20} color={COLORS.FOREGROUND} />
              </Pressable>
            ) : (
              <View style={styles.headerBtn} />
            )}
            {recomendacion?.esMia && (
              <Pressable
                onPress={() => setConfirmarEliminar(true)}
                style={styles.headerBtn}
                hitSlop={8}
                accessibilityRole="button"
              >
                <Ionicons name="trash-outline" size={20} color={COLORS.DESTRUCTIVE} />
              </Pressable>
            )}
          </View>
        </View>

        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {renderContenido()}
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal
        visible={confirmarEliminar}
        title="¿Eliminar recomendación?"
        onClose={() => setConfirmarEliminar(false)}
        confirmText="Eliminar"
        destructive
        onConfirm={eliminar}
      >
        <Text style={styles.modalText}>
          Se quitará de los muros y perfiles. Las listas de quienes la guardaron
          no se modifican.
        </Text>
      </Modal>

      <Modal
        visible={comentarioAEliminar !== null}
        title="¿Eliminar comentario?"
        onClose={() => setComentarioAEliminar(null)}
        confirmText="Eliminar"
        destructive
        onConfirm={confirmarEliminarComentario}
      >
        <Text style={styles.modalText}>Esta acción no se puede deshacer.</Text>
      </Modal>

      <Popup
        visible={aviso !== null}
        title="Listo"
        message={aviso ?? undefined}
        variant="success"
        autoHideMs={2000}
        onClose={() => setAviso(null)}
      />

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
    paddingHorizontal: spacingVariables.PADDING_40,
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

  headerAcciones: {
    flexDirection: "row",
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
    paddingBottom: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_10,
    flexGrow: 1,
  },

  listHeader: {
    gap: spacingVariables.PADDING_15,
    marginBottom: spacingVariables.PADDING_5,
  },

  seccionTitulo: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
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

  comentarioRow: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_10,
    alignItems: "flex-start",
  },

  comentarioBurbuja: {
    flex: 1,
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10,
    gap: 4,
  },

  comentarioHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacingVariables.PADDING_10,
  },

  comentarioAutor: {
    flex: 1,
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.MUTED_FOREGROUND,
  },

  comentarioTexto: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    lineHeight: 20,
  },

  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingVertical: spacingVariables.PADDING_10,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    backgroundColor: COLORS.BACKGROUND,
  },

  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10,
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
  },

  enviarBtn: {
    width: 38,
    height: 38,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  modalText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
