import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal as RNModal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BuscadorContenidoModal,
  Button,
  ProfilePicture,
  Popup,
  RadioGroup,
  SearchBar,
  TextField,
} from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { buscarUsuarios, UsuarioResumen } from "../../../lib/api/profile";
import {
  COMENTARIO_MAX,
  COMENTARIO_MIN,
  crearRecomendacion,
  Visibilidad,
} from "../../../lib/api/recomendaciones";
import { ContenidoTmdb, isTmdbConfigured } from "../../../lib/tmdb";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

// Visibilidad de una recomendación (columna `visibilidad` en `recomendaciones`):
// 'seguidores' la ve todo tu círculo; 'solo_destinatarios' solo las personas
// que registres como destinatarios.
const VISIBILITY_OPTIONS = [
  { label: "Mis seguidores", value: "seguidores" },
  { label: "Solo destinatarios", value: "solo_destinatarios" },
];

// Mínimo de caracteres y espera de tipeo para las búsquedas de los modales.
const MIN_CARACTERES = 2;
const DEBOUNCE_MS = 300;

// Crear recomendación: se elige el contenido buscándolo en TMDB (el tipo sale
// del media_type del resultado, nunca lo escribe el usuario), los
// destinatarios, el comentario y la visibilidad.
export default function Crear() {
  const router = useRouter();
  // Dentro de un Modal el SafeAreaView no aplica los insets (el modal monta su
  // propia jerarquía de vistas), así que se aplican a mano.
  const insets = useSafeAreaInsets();

  const [contenido, setContenido] = useState<ContenidoTmdb | null>(null);
  const [destinatarios, setDestinatarios] = useState<UsuarioResumen[]>([]);
  const [comentario, setComentario] = useState("");
  const [visibilidad, setVisibilidad] = useState<string | null>("seguidores");
  const [publicando, setPublicando] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  // Modal de búsqueda de contenido en TMDB (componente compartido).
  const [modalContenido, setModalContenido] = useState(false);

  // Modal de selección de destinatarios.
  const [modalDestinatarios, setModalDestinatarios] = useState(false);
  const [queryUsuarios, setQueryUsuarios] = useState("");
  const [resultadosUsuarios, setResultadosUsuarios] = useState<UsuarioResumen[]>([]);
  const [buscandoUsuarios, setBuscandoUsuarios] = useState(false);

  const soloDestinatarios = visibilidad === "solo_destinatarios";

  // Búsqueda de personas con debounce mientras se escribe en el modal.
  useEffect(() => {
    const termino = queryUsuarios.trim();
    if (!modalDestinatarios || termino.length < MIN_CARACTERES) {
      setResultadosUsuarios([]);
      setBuscandoUsuarios(false);
      return;
    }

    setBuscandoUsuarios(true);
    let cancelado = false;

    const temporizador = setTimeout(async () => {
      try {
        const pagina = await buscarUsuarios(termino);
        if (!cancelado) setResultadosUsuarios(pagina.items);
      } catch {
        if (!cancelado) setResultadosUsuarios([]);
      } finally {
        if (!cancelado) setBuscandoUsuarios(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [queryUsuarios, modalDestinatarios]);

  const alternarDestinatario = (usuario: UsuarioResumen) => {
    setDestinatarios((prev) =>
      prev.some((u) => u.id === usuario.id)
        ? prev.filter((u) => u.id !== usuario.id)
        : [...prev, usuario],
    );
  };

  const comentarioValido = comentario.trim().length >= COMENTARIO_MIN;
  const puedePublicar =
    contenido !== null
    && comentarioValido
    && (!soloDestinatarios || destinatarios.length > 0)
    && !publicando;

  const publicar = async () => {
    if (!contenido || !puedePublicar) return;

    setPublicando(true);
    try {
      const creada = await crearRecomendacion({
        tmdbId: contenido.tmdbId,
        tipo: contenido.tipo,
        comentario: comentario.trim(),
        visibilidad: (visibilidad ?? "seguidores") as Visibilidad,
        destinatarios: destinatarios.map((u) => u.id),
      });

      // Limpiar el formulario y llevar al detalle de lo publicado.
      setContenido(null);
      setDestinatarios([]);
      setComentario("");
      setVisibilidad("seguidores");
      router.push(`/recomendacion/${creada.id}`);
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo publicar la recomendación.");
    } finally {
      setPublicando(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Crear recomendación</Text>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Película o serie</Text>
            <Pressable
              style={styles.pickerField}
              onPress={() => setModalContenido(true)}
              accessibilityRole="button"
            >
              {contenido ? (
                <>
                  {contenido.posterUrl ? (
                    <Image source={{ uri: contenido.posterUrl }} style={styles.posterMini} />
                  ) : (
                    <View style={[styles.posterMini, styles.posterPlaceholder]}>
                      <Ionicons name="film-outline" size={16} color={COLORS.MUTED_FOREGROUND} />
                    </View>
                  )}
                  <View style={styles.seleccionInfo}>
                    <Text style={styles.seleccionTitulo} numberOfLines={1}>
                      {contenido.titulo}
                    </Text>
                    <Text style={styles.seleccionSub}>
                      {contenido.tipo === "pelicula" ? "Película" : "Serie"}
                      {contenido.anio ? ` · ${contenido.anio}` : ""}
                    </Text>
                  </View>
                  <Ionicons name="swap-horizontal" size={18} color={COLORS.MUTED_FOREGROUND} />
                </>
              ) : (
                <>
                  <Ionicons name="search" size={18} color={COLORS.MUTED_FOREGROUND} />
                  <Text style={styles.pickerPlaceholder}>Buscar película o serie...</Text>
                </>
              )}
            </Pressable>
            <Text style={styles.helperText}>
              {isTmdbConfigured
                ? "Los resultados vienen de TMDB; el tipo (película o serie) se toma del contenido elegido."
                : "Configura EXPO_PUBLIC_TMDB_API_KEY para poder buscar contenidos."}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Destinatarios</Text>
            <Pressable
              style={styles.pickerField}
              onPress={() => setModalDestinatarios(true)}
              accessibilityRole="button"
            >
              <Ionicons name="people-outline" size={18} color={COLORS.MUTED_FOREGROUND} />
              <Text style={styles.pickerPlaceholder}>
                {destinatarios.length > 0
                  ? `${destinatarios.length} persona(s) seleccionada(s)`
                  : "Elegir personas de tu círculo..."}
              </Text>
            </Pressable>

            {destinatarios.length > 0 && (
              <View style={styles.chips}>
                {destinatarios.map((usuario) => (
                  <Pressable
                    key={usuario.id}
                    style={styles.chip}
                    onPress={() => alternarDestinatario(usuario)}
                    accessibilityRole="button"
                  >
                    <Text style={styles.chipText}>@{usuario.nombreUsuario}</Text>
                    <Ionicons name="close" size={14} color={COLORS.MUTED_FOREGROUND} />
                  </Pressable>
                ))}
              </View>
            )}

            {soloDestinatarios && (
              <Text style={styles.helperText}>
                Con visibilidad "Solo destinatarios" debes elegir al menos una
                persona.
              </Text>
            )}
          </View>

          <TextField
            label="Comentario"
            placeholder="¿Por qué la recomiendas?"
            multiline
            numberOfLines={4}
            value={comentario}
            onChangeText={setComentario}
            maxLength={COMENTARIO_MAX}
            helperText={`Entre ${COMENTARIO_MIN} y ${COMENTARIO_MAX} caracteres.`}
          />

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Visibilidad</Text>
            <RadioGroup
              options={VISIBILITY_OPTIONS}
              value={visibilidad}
              onChange={setVisibilidad}
            />
          </View>

          <Button
            text={publicando ? "Publicando..." : "Publicar"}
            disabled={!puedePublicar}
            onPress={publicar}
          />
        </ScrollView>
      </SafeAreaView>

      {/* Búsqueda de contenido en TMDB (componente compartido con Listas) */}
      <BuscadorContenidoModal
        visible={modalContenido}
        onClose={() => setModalContenido(false)}
        onSelect={(elegido) => {
          setContenido(elegido);
          setModalContenido(false);
        }}
      />

      {/* Modal de selección de destinatarios */}
      <RNModal
        visible={modalDestinatarios}
        animationType="slide"
        onRequestClose={() => setModalDestinatarios(false)}
      >
        <View style={[styles.modalScreen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Destinatarios</Text>
            <Pressable onPress={() => setModalDestinatarios(false)} hitSlop={8}>
              <Ionicons name="close" size={24} color={COLORS.FOREGROUND} />
            </Pressable>
          </View>

          <View style={styles.modalSearch}>
            <SearchBar
              value={queryUsuarios}
              onChangeText={setQueryUsuarios}
              placeholder="Buscar por nombre o usuario..."
            />
          </View>

          {buscandoUsuarios ? (
            <ActivityIndicator color={COLORS.PRIMARY} style={styles.modalLoader} />
          ) : (
            <FlatList
              data={resultadosUsuarios}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.modalList}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.modalEmpty}>
                  {queryUsuarios.trim().length < MIN_CARACTERES
                    ? "Escribe al menos 2 caracteres."
                    : "No hemos encontrado a nadie con ese nombre."}
                </Text>
              }
              renderItem={({ item }) => {
                const seleccionado = destinatarios.some((u) => u.id === item.id);
                return (
                  <Pressable
                    style={styles.resultadoRow}
                    onPress={() => alternarDestinatario(item)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: seleccionado }}
                  >
                    <ProfilePicture
                      uri={item.fotoPerfilUrl}
                      name={`${item.nombre} ${item.apellido}`}
                      size={44}
                    />
                    <View style={styles.seleccionInfo}>
                      <Text style={styles.seleccionTitulo} numberOfLines={1}>
                        {item.nombre} {item.apellido}
                      </Text>
                      <Text style={styles.seleccionSub}>@{item.nombreUsuario}</Text>
                    </View>
                    <Ionicons
                      name={seleccionado ? "checkmark-circle" : "ellipse-outline"}
                      size={24}
                      color={seleccionado ? COLORS.PRIMARY : COLORS.BORDER}
                    />
                  </Pressable>
                );
              }}
            />
          )}

          <View style={styles.modalFooter}>
            <Button
              text={`Listo (${destinatarios.length})`}
              onPress={() => setModalDestinatarios(false)}
            />
          </View>
        </View>
      </RNModal>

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
    gap: spacingVariables.PADDING_20,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  section: {
    gap: spacingVariables.PADDING_10,
  },

  sectionLabel: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
  },

  pickerField: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
    backgroundColor: COLORS.MUTED,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_LG,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_15,
  },

  pickerPlaceholder: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.PLACEHOLDER,
  },

  helperText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  posterMini: {
    width: 32,
    height: 48,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.INPUT,
  },

  posterPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },

  seleccionInfo: {
    flex: 1,
  },

  seleccionTitulo: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  seleccionSub: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 2,
  },

  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacingVariables.PADDING_5,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_FULL,
    paddingHorizontal: spacingVariables.PADDING_10,
    paddingVertical: 6,
  },

  chipText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
  },

  /* Modales de búsqueda */
  modalScreen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_15,
    paddingBottom: spacingVariables.PADDING_10,
  },

  modalTitle: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  modalSearch: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_10,
  },

  modalLoader: {
    marginTop: spacingVariables.PADDING_30,
  },

  modalList: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_10,
  },

  modalEmpty: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
    marginTop: spacingVariables.PADDING_30,
  },

  resultadoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  modalFooter: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingVertical: spacingVariables.PADDING_10,
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
  },
});
