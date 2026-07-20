import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable, Modal, Image } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, RadioGroup, SearchBar } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";
import { radiusVariables } from "../../../styles/variables/radius";

type RecType = {
  id: string;
  title: string;
  tipo: string;
  comentario: string;
  visibilidad: string;
  created_at: string;
};

const PRIVACY_OPTIONS = [
  { label: "Público", value: "publico" },
  { label: "Solo amigos", value: "solo_amigos" },
  { label: "Privado", value: "privado" },
];

const MOCK_RECS: RecType[] = [
  {
    id: "101",
    title: "Inception",
    tipo: "pelicula",
    comentario: "¡Increíble de principio a fin! Te vuela la cabeza.",
    visibilidad: "seguidores",
    created_at: "2026-07-15T10:00:00Z",
  },
  {
    id: "102",
    title: "Game of Thrones",
    tipo: "serie",
    comentario: "La mejor serie, aunque el final me decepcionó un poco.",
    visibilidad: "solo_destinatarios",
    created_at: "2026-07-10T14:30:00Z",
  },
  {
    id: "103",
    title: "Breaking Bad",
    tipo: "serie",
    comentario: "Obra maestra absoluta de principio a fin.",
    visibilidad: "publico",
    created_at: "2026-07-05T09:00:00Z",
  },
];

export default function Recommendations() {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRec, setSelectedRec] = useState<RecType | null>(null);
  const [newVisibility, setNewVisibility] = useState("");

  const filteredRecs = searchQuery.trim()
    ? MOCK_RECS.filter(r => r.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : MOCK_RECS;

  const handleOpenModal = (rec: RecType) => {
    setSelectedRec(rec);
    setNewVisibility(rec.visibilidad);
  };

  const handleCloseModal = () => {
    setSelectedRec(null);
  };

  const handleSave = () => {
    console.log(`Guardar ${selectedRec?.title} con visibilidad ${newVisibility}`);
    handleCloseModal();
  };

  const getVisibilityLabel = (v: string) => {
    switch (v) {
      case "seguidores": return "Solo amigos";
      case "solo_destinatarios": return "Privado";
      case "publico": return "Público";
      default: return v;
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.titleRow}>
            <Pressable onPress={() => router.back()} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={COLORS.FOREGROUND} />
            </Pressable>
            <Text style={styles.title}>Mis recomendaciones</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.searchContainer}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar recomendación..."
            />
          </View>
        </View>

        {/* Lista */}
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.listContainer}>
            {filteredRecs.map((rec) => (
              <View key={rec.id} style={styles.card}>
                <View style={[styles.poster, styles.posterPlaceholder]}>
                  <Ionicons name="image-outline" size={28} color={COLORS.MUTED_FOREGROUND} />
                </View>

                <View style={styles.infoContainer}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{rec.title}</Text>
                  <Text style={styles.cardType}>{rec.tipo === "pelicula" ? "Película" : "Serie"}</Text>
                  <Text style={styles.cardComment} numberOfLines={2}>{rec.comentario}</Text>

                  <View style={{ flex: 1 }} />

                  <Pressable
                    style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                    onPress={() => handleOpenModal(rec)}
                  >
                    <Ionicons name="eye-outline" size={16} color={COLORS.PRIMARY} />
                    <Text style={styles.actionButtonText}>{getVisibilityLabel(rec.visibilidad)}</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Modal Inferior para Cambiar Privacidad */}
      <Modal
        visible={!!selectedRec}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleCloseModal} />

          <View style={styles.modalContent}>
            {selectedRec && (
              <>
                <View style={styles.modalHeaderInfo}>
                  <View style={[styles.modalPoster, styles.posterPlaceholder]}>
                    <Ionicons name="image-outline" size={28} color={COLORS.MUTED_FOREGROUND} />
                  </View>
                  <View style={styles.modalTextInfo}>
                    <Text style={styles.modalTitle} numberOfLines={2}>{selectedRec.title}</Text>
                    <Text style={styles.modalSubtitle}>{selectedRec.tipo === "pelicula" ? "Película" : "Serie"}</Text>
                    <Text style={styles.modalComment} numberOfLines={2}>{selectedRec.comentario}</Text>
                  </View>
                </View>

                <Text style={styles.privacyLabel}>Privacidad:</Text>

                <RadioGroup
                  options={PRIVACY_OPTIONS}
                  value={newVisibility === "seguidores" ? "solo_amigos" : newVisibility === "solo_destinatarios" ? "privado" : newVisibility}
                  onChange={setNewVisibility}
                />

                <View style={styles.modalFooter}>
                  <View style={{ flex: 1 }}>
                    <Button text="Cancelar" variant="secondary" onPress={handleCloseModal} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button text="Guardar" variant="primary" onPress={handleSave} />
                  </View>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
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
  headerContainer: {
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_10,
    backgroundColor: COLORS.BACKGROUND,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_10,
    marginBottom: spacingVariables.PADDING_10,
  },
  backBtn: {
    padding: 8,
  },
  title: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  searchContainer: {
    paddingHorizontal: spacingVariables.PADDING_20,
  },
  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
  },
  listContainer: {
    gap: spacingVariables.PADDING_10,
  },

  /* Card */
  card: {
    flexDirection: "row",
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_MD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_15,
  },
  poster: {
    width: 80,
    height: 120,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },
  posterPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  infoContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  cardType: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
    marginTop: 2,
  },
  cardComment: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 4,
    lineHeight: 18,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: "rgba(13, 148, 136, 0.1)",
    alignSelf: "flex-start",
  },
  actionButtonPressed: {
    backgroundColor: "rgba(13, 148, 136, 0.2)",
  },
  actionButtonText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.PRIMARY,
  },

  /* Modal */
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: radiusVariables.RADIUS_XL,
    borderTopRightRadius: radiusVariables.RADIUS_XL,
    padding: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_40,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  modalHeaderInfo: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_15,
    marginBottom: spacingVariables.PADDING_20,
  },
  modalPoster: {
    width: 70,
    height: 100,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },
  modalTextInfo: {
    flex: 1,
    justifyContent: "center",
  },
  modalTitle: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  modalComment: {
    fontSize: fontSizes.FONT_SIZE_13,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    lineHeight: 18,
  },
  privacyLabel: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_15,
  },
  modalFooter: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_10,
    marginTop: spacingVariables.PADDING_20,
  },
});
