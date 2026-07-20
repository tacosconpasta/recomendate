import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, RadioGroup, TextField } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

const PRIVACY_OPTIONS = [
  { label: "Público", value: "publico" },
  { label: "Solo mi círculo", value: "circulo" },
  { label: "Privado", value: "privado" },
];

//Crear recomendación: selección de contenido, destinatarios, comentario,
//privacidad y publicación.
export default function Crear() {
  const [comentario, setComentario] = useState("");
  const [privacidad, setPrivacidad] = useState<string | null>("circulo");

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

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Película o serie</Text>
            <Text style={styles.placeholderText}>
              El buscador de contenido para seleccionar qué recomendar se
              conectará al API.
            </Text>
          </View>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>Destinatarios</Text>
            <Text style={styles.placeholderText}>
              Aquí seleccionarás a una o varias personas de tu círculo.
            </Text>
          </View>

          <TextField
            label="Comentario"
            placeholder="¿Por qué la recomiendas?"
            multiline
            numberOfLines={4}
            value={comentario}
            onChangeText={setComentario}
          />

          <View style={styles.privacySection}>
            <Text style={styles.sectionLabel}>Privacidad</Text>
            <RadioGroup
              options={PRIVACY_OPTIONS}
              value={privacidad}
              onChange={setPrivacidad}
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

  placeholderCard: {
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_5,
  },

  placeholderTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  privacySection: {
    gap: spacingVariables.PADDING_10,
  },

  sectionLabel: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
  },
});
