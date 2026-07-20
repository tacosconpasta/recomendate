import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { SearchBar } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";

// Búsqueda de personas. La búsqueda de contenido (películas y series) vive en
// Crear, porque el único motivo para buscar un título es recomendarlo. Aquí solo
// se buscan usuarios a quienes seguir: las cuentas son públicas y seguir es una
// acción directa, sin solicitudes ni aprobaciones.
export default function Buscar() {
  const [query, setQuery] = useState("");

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.title}>Buscar personas</Text>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar por nombre o usuario..."
          />

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.placeholderText}>
              Aquí aparecerán los usuarios que coincidan con tu búsqueda, cada
              uno con su botón para seguir. Seguir es inmediato: no hay
              solicitudes ni aprobaciones.
            </Text>
          </ScrollView>
        </View>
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
    flex: 1,
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_15,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
