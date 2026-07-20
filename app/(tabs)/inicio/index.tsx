import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

//Muro principal: recomendaciones recientes y publicaciones del círculo.
export default function Inicio() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Recomendate</Text>
            <Button
              text="+ Crear"
              size="small"
              onPress={() => router.navigate("/crear")}
            />
          </View>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>
              Recomendaciones recientes
            </Text>
            <Text style={styles.placeholderText}>
              Aquí aparecerán las últimas películas y series que te recomendó
              tu círculo.
            </Text>
          </View>

          <View style={styles.placeholderCard}>
            <Text style={styles.placeholderTitle}>
              Publicaciones del círculo
            </Text>
            <Text style={styles.placeholderText}>
              El muro con las tarjetas de películas, series y botones de
              interacción se construirá cuando el API esté disponible.
            </Text>
          </View>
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
});
