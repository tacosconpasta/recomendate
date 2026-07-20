import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, RadioGroup, TextField } from "../../../components";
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

// Límites del comentario según la restricción de la base de datos.
const COMENTARIO_MIN = 10;
const COMENTARIO_MAX = 500;

// Crear recomendación: se elige el contenido (buscándolo aquí, ya que
// recomendarlo es el único motivo para buscarlo), los destinatarios, el
// comentario y la visibilidad.
export default function Crear() {
  const [comentario, setComentario] = useState("");
  const [visibilidad, setVisibilidad] = useState<string | null>("seguidores");

  const soloDestinatarios = visibilidad === "solo_destinatarios";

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
            <Pressable style={styles.pickerField}>
              <Ionicons
                name="search"
                size={18}
                color={COLORS.MUTED_FOREGROUND}
              />
              <Text style={styles.pickerPlaceholder}>
                Buscar película o serie...
              </Text>
            </Pressable>
            <Text style={styles.helperText}>
              Los resultados vienen de TMDB; el tipo (película o serie) se toma
              del contenido elegido.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Destinatarios</Text>
            <Pressable style={styles.pickerField}>
              <Ionicons
                name="people-outline"
                size={18}
                color={COLORS.MUTED_FOREGROUND}
              />
              <Text style={styles.pickerPlaceholder}>
                Elegir personas de tu círculo...
              </Text>
            </Pressable>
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

          <Button text="Publicar" disabled onPress={() => {}} />
        </ScrollView>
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
});
