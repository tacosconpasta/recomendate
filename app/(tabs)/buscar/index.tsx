import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, SearchBar } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";

type SearchMode = "contenido" | "personas";

//Búsqueda con dos pestañas: contenido (películas y series) y personas.
export default function Buscar() {
  const [mode, setMode] = useState<SearchMode>("contenido");
  const [query, setQuery] = useState("");

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.title}>Buscar</Text>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder={
              mode === "contenido"
                ? "Buscar películas y series..."
                : "Buscar personas..."
            }
          />

          <View style={styles.tabsRow}>
            <Button
              text="Contenido"
              size="small"
              variant={mode === "contenido" ? "primary" : "outline"}
              onPress={() => setMode("contenido")}
              style={styles.tabButton}
            />
            <Button
              text="Personas"
              size="small"
              variant={mode === "personas" ? "primary" : "outline"}
              onPress={() => setMode("personas")}
              style={styles.tabButton}
            />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {mode === "contenido" ? (
              <Text style={styles.placeholderText}>
                Aquí se mostrarán los resultados de películas y series con sus
                filtros básicos.
              </Text>
            ) : (
              <Text style={styles.placeholderText}>
                Aquí se mostrarán usuarios, solicitudes de amistad y la opción
                de agregar personas a tu círculo.
              </Text>
            )}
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

  tabsRow: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_10,
  },

  tabButton: {
    flex: 1,
  },

  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
