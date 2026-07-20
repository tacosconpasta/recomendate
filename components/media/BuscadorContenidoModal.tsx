import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { buscarContenido, ContenidoTmdb, isTmdbConfigured } from "../../lib/tmdb";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";
import SearchBar from "../input/SearchBar";

export type BuscadorContenidoModalProps = {
  visible: boolean;
  onClose: () => void;
  //Contenido elegido de los resultados; el llamador decide qué hacer con él
  onSelect: (contenido: ContenidoTmdb) => void;
};

// Mínimo de caracteres y espera de tipeo antes de consultar TMDB.
const MIN_CARACTERES = 2;
const DEBOUNCE_MS = 300;

// Modal de pantalla completa para buscar películas y series en TMDB. El tipo
// de cada resultado sale del media_type de la búsqueda, nunca lo escribe el
// usuario. Compartido por Crear (elegir qué recomendar) y Listas (agregar a
// mano un contenido a la lista).
export default function BuscadorContenidoModal({
  visible,
  onClose,
  onSelect,
}: BuscadorContenidoModalProps) {
  // Dentro de un Modal el SafeAreaView no aplica los insets (el modal monta su
  // propia jerarquía de vistas), así que se aplican a mano.
  const insets = useSafeAreaInsets();

  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState<ContenidoTmdb[]>([]);
  const [buscando, setBuscando] = useState(false);

  // Búsqueda con debounce mientras se escribe.
  useEffect(() => {
    const termino = query.trim();
    if (!visible || termino.length < MIN_CARACTERES) {
      setResultados([]);
      setBuscando(false);
      return;
    }

    setBuscando(true);
    let cancelado = false;

    const temporizador = setTimeout(async () => {
      const encontrados = await buscarContenido(termino);
      if (!cancelado) {
        setResultados(encontrados);
        setBuscando(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [query, visible]);

  const elegir = (contenido: ContenidoTmdb) => {
    setQuery("");
    onSelect(contenido);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Buscar contenido</Text>
          <Pressable onPress={onClose} hitSlop={8} accessibilityRole="button">
            <Ionicons name="close" size={24} color={COLORS.FOREGROUND} />
          </Pressable>
        </View>

        <View style={styles.search}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Película o serie..."
          />
        </View>

        {buscando ? (
          <ActivityIndicator color={COLORS.PRIMARY} style={styles.loader} />
        ) : (
          <FlatList
            data={resultados}
            keyExtractor={(item) => `${item.tipo}:${item.tmdbId}`}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.empty}>
                {!isTmdbConfigured
                  ? "Configura EXPO_PUBLIC_TMDB_API_KEY para buscar en TMDB."
                  : query.trim().length < MIN_CARACTERES
                    ? "Escribe al menos 2 caracteres."
                    : "Sin resultados para esa búsqueda."}
              </Text>
            }
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => elegir(item)}
                accessibilityRole="button"
              >
                {item.posterUrl ? (
                  <Image source={{ uri: item.posterUrl }} style={styles.poster} />
                ) : (
                  <View style={[styles.poster, styles.posterPlaceholder]}>
                    <Ionicons name="film-outline" size={18} color={COLORS.MUTED_FOREGROUND} />
                  </View>
                )}
                <View style={styles.info}>
                  <Text style={styles.titulo} numberOfLines={2}>{item.titulo}</Text>
                  <Text style={styles.sub}>
                    {item.tipo === "pelicula" ? "Película" : "Serie"}
                    {item.anio ? ` · ${item.anio}` : ""}
                  </Text>
                </View>
              </Pressable>
            )}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_15,
    paddingBottom: spacingVariables.PADDING_10,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  search: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_10,
  },

  loader: {
    marginTop: spacingVariables.PADDING_30,
  },

  list: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_10,
  },

  empty: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
    marginTop: spacingVariables.PADDING_30,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  poster: {
    width: 44,
    height: 66,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },

  posterPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },

  info: {
    flex: 1,
  },

  titulo: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  sub: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 2,
  },
});
