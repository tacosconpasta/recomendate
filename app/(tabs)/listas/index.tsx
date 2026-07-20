import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Collapsible } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";

//Mis listas: pendientes, vistas y recomendadas por mí.
//Cada elemento mostrará portada, título, estado y quién lo recomendó.
export default function Listas() {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Mis listas</Text>

          <Collapsible title="Pendientes" initiallyOpen>
            <Text style={styles.placeholderText}>
              Películas y series que te recomendaron y aún no has visto.
            </Text>
          </Collapsible>

          <Collapsible title="Vistas">
            <Text style={styles.placeholderText}>
              Todo lo que ya marcaste como visto.
            </Text>
          </Collapsible>

          <Collapsible title="Recomendadas por mí">
            <Text style={styles.placeholderText}>
              Las recomendaciones que has enviado a tu círculo.
            </Text>
          </Collapsible>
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
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_10,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_10,
  },

  placeholderText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
