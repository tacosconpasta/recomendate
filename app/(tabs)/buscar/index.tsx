import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Popup, ProfilePicture, SearchBar } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import { buscarUsuarios, dejarDeSeguir, seguir, UsuarioResumen } from "../../../lib/api/profile";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";

// Mínimo de caracteres para lanzar la búsqueda (coincide con el backend).
const MIN_CARACTERES = 2;
// Espera tras dejar de escribir antes de consultar, para no pegarle al servidor
// en cada tecla.
const DEBOUNCE_MS = 300;

// Búsqueda de personas con sugerencias en vivo. La búsqueda de contenido vive en
// Crear; aquí solo se buscan usuarios a quienes seguir (seguimiento inmediato).
export default function Buscar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [resultados, setResultados] = useState<UsuarioResumen[]>([]);
  const [buscando, setBuscando] = useState(false);
  // Error de la búsqueda: se muestra inline (no intrusivo).
  const [errorBusqueda, setErrorBusqueda] = useState<string | null>(null);
  // Error de una acción deliberada (seguir/dejar de seguir): se muestra en Popup.
  const [error, setError] = useState<string | null>(null);

  const termino = query.trim();

  // Busca con debounce cada vez que cambia el término. El flag `cancelado` evita
  // que una respuesta vieja pise a una más nueva.
  useEffect(() => {
    if (termino.length < MIN_CARACTERES) {
      setResultados([]);
      setBuscando(false);
      setErrorBusqueda(null);
      return;
    }

    setBuscando(true);
    setErrorBusqueda(null);
    let cancelado = false;

    const temporizador = setTimeout(async () => {
      try {
        const pagina = await buscarUsuarios(termino);
        if (!cancelado) setResultados(pagina.items);
      } catch {
        // Mensaje genérico e inline: el detalle del backend (p. ej. un 404 de
        // ruta) no es significativo para el usuario que está buscando.
        if (!cancelado) {
          setResultados([]);
          setErrorBusqueda("No se pudo completar la búsqueda. Intenta de nuevo.");
        }
      } finally {
        if (!cancelado) setBuscando(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      cancelado = true;
      clearTimeout(temporizador);
    };
  }, [termino]);

  // Alterna seguir/dejar de seguir con actualización optimista y reversión ante error.
  const alternarSeguir = async (usuario: UsuarioResumen) => {
    const seguiaAntes = usuario.meSigue;

    setResultados((prev) =>
      prev.map((u) => (u.id === usuario.id ? { ...u, meSigue: !seguiaAntes } : u)),
    );

    try {
      if (seguiaAntes) await dejarDeSeguir(usuario.nombreUsuario);
      else await seguir(usuario.nombreUsuario);
    } catch (e) {
      setResultados((prev) =>
        prev.map((u) => (u.id === usuario.id ? { ...u, meSigue: seguiaAntes } : u)),
      );
      setError(e instanceof ApiError ? e.message : "No se pudo actualizar el seguimiento.");
    }
  };

  const renderContenido = () => {
    if (termino.length < MIN_CARACTERES) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>
            Busca personas por su nombre o nombre de usuario.
          </Text>
        </View>
      );
    }

    if (buscando && resultados.length === 0) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (errorBusqueda && resultados.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="cloud-offline-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>{errorBusqueda}</Text>
        </View>
      );
    }

    if (resultados.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>
            No hemos encontrado a nadie con ese nombre de usuario.
          </Text>
        </View>
      );
    }

    return (
      <FlatList
        data={resultados}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable
              style={styles.rowTappable}
              onPress={() => router.push(`/usuario/${item.nombreUsuario}`)}
            >
              <ProfilePicture uri={item.fotoPerfilUrl} name={`${item.nombre} ${item.apellido}`} size={48} />
              <View style={styles.rowInfo}>
                <Text style={styles.rowName} numberOfLines={1}>
                  {item.nombre} {item.apellido}
                </Text>
                <Text style={styles.rowUsername} numberOfLines={1}>@{item.nombreUsuario}</Text>
              </View>
            </Pressable>
            <Button
              text={item.meSigue ? "Siguiendo" : "Seguir"}
              variant={item.meSigue ? "outline" : "primary"}
              size="small"
              onPress={() => alternarSeguir(item)}
              style={styles.rowButton}
            />
          </View>
        )}
      />
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.header}>
          <Text style={styles.title}>Buscar personas</Text>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar por nombre o usuario..."
          />
        </View>

        <View style={styles.content}>{renderContenido()}</View>
      </SafeAreaView>

      <Popup
        visible={error !== null}
        title="Atención"
        message={error ?? undefined}
        variant="error"
        onClose={() => setError(null)}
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
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_15,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  content: {
    flex: 1,
    marginTop: spacingVariables.PADDING_15,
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

  listContent: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_10,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  rowTappable: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_15,
  },

  rowInfo: {
    flex: 1,
  },

  rowName: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  rowUsername: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 2,
  },

  rowButton: {
    minWidth: 96,
  },
});
