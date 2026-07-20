import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable, Modal, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ListItemCard, Button, SearchBar } from "../../../components";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { spacingVariables } from "../../../styles/variables/spacing";
import { radiusVariables } from "../../../styles/variables/radius";

type ItemType = {
  id: string;
  imageUrl: string;
  title: string;
  status: string;
  recommendedBy: string;
};

// Mock Data
const PENDIENTES: ItemType[] = [
  {
    id: "1",
    imageUrl: "",
    title: "The Shawshank Redemption",
    status: "Pendiente",
    recommendedBy: "Carlos Ruiz",
  },
  {
    id: "2",
    imageUrl: "",
    title: "The Godfather",
    status: "Pendiente",
    recommendedBy: "María González",
  }
];

const VISTAS: ItemType[] = [
  {
    id: "3",
    imageUrl: "",
    title: "Spider-Man: Into the Spider-Verse",
    status: "Vista",
    recommendedBy: "Juan Pérez",
  }
];

const RECOMENDADAS: ItemType[] = [
  {
    id: "4",
    imageUrl: "",
    title: "The Lord of the Rings: The Return of the King",
    status: "Recomendada",
    recommendedBy: "Tú",
  }
];

// El estado de una entrada de lista solo puede ser 'pendiente' o 'vista'
// (restricción de `listas_usuarios`). "Recomendadas" no es un estado: son las
// recomendaciones que el propio usuario publicó, por eso no se cambia su estado.
const STATUS_OPTIONS = ["Pendiente", "Vista"];
const TABS = ["Pendientes", "Vistas", "Recomendadas"];

export default function Listas() {

  const [activeTab, setActiveTab] = useState<string>("Pendientes");
  const [selectedItem, setSelectedItem] = useState<ItemType | null>(null);
  const [newStatus, setNewStatus] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const handleOpenModal = (item: ItemType) => {
    setSelectedItem(item);
    setNewStatus(item.status);
  };

  const handleCloseModal = () => {
    setSelectedItem(null);
  };

  const handleSaveStatus = () => {
    console.log(`Guardar ${selectedItem?.title} como ${newStatus}`);
    handleCloseModal();
  };

  const rawList = activeTab === "Pendientes" ? PENDIENTES : activeTab === "Vistas" ? VISTAS : RECOMENDADAS;
  const currentList = searchQuery.trim()
    ? rawList.filter(item => item.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : rawList;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        {/* Header y Pestañas */}
        <View style={styles.headerContainer}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Mis listas</Text>
          </View>

          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsContainer}
          >
            {TABS.map(tab => (
              <Button
                key={tab}
                text={tab}
                variant={activeTab === tab ? "primary" : "ghost"}
                size="small"
                onPress={() => setActiveTab(tab)}
                style={activeTab !== tab ? styles.tabButtonInactive : undefined}
              />
            ))}
          </ScrollView>

          <View style={styles.searchContainer}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar en mis listas..."
            />
          </View>
        </View>

        {/* Lista de Contenido Dinámica */}
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.listContainer}>
            {currentList.map((item) => (
              <ListItemCard
                key={item.id}
                imageUrl={item.imageUrl}
                title={item.title}
                status={item.status}
                recommendedBy={item.recommendedBy}
                onChangeStatus={
                  activeTab === "Recomendadas"
                    ? undefined
                    : () => handleOpenModal(item)
                }
              />
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>

      {/* Modal Inferior para Cambiar Estado */}
      <Modal
        visible={!!selectedItem}
        transparent={true}
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={handleCloseModal} />
          
          <View style={styles.modalContent}>
            {selectedItem && (
              <>
                <View style={styles.modalHeaderInfo}>
                  {selectedItem.imageUrl ? (
                    <Image source={{ uri: selectedItem.imageUrl }} style={styles.modalPoster} />
                  ) : (
                    <View style={[styles.modalPoster, styles.modalPosterPlaceholder]}>
                      <Ionicons name="image-outline" size={28} color="#999" />
                    </View>
                  )}
                  <View style={styles.modalTextInfo}>
                    <Text style={styles.modalTitle} numberOfLines={2}>{selectedItem.title}</Text>
                    <Text style={styles.modalRecommended}>
                      Recomendado por: <Text style={{ fontFamily: fontFamilies.FONT_BOLD }}>{selectedItem.recommendedBy}</Text>
                    </Text>
                  </View>
                </View>

                <Text style={styles.carouselLabel}>Selecciona el nuevo estado:</Text>
                
                <View>
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false} 
                    contentContainerStyle={styles.carouselContainer}
                  >
                    {STATUS_OPTIONS.map((status) => {
                      const isSelected = newStatus === status;
                      return (
                        <Pressable
                          key={status}
                          style={[styles.carouselItem, isSelected && styles.carouselItemActive]}
                          onPress={() => setNewStatus(status)}
                        >
                          <Text style={[styles.carouselItemText, isSelected && styles.carouselItemTextActive]}>
                            {status}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>

                <View style={styles.modalFooter}>
                  <View style={{ flex: 1 }}>
                    <Button text="Cancelar" variant="secondary" onPress={handleCloseModal} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Button text="Guardar" variant="primary" onPress={handleSaveStatus} />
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
    zIndex: 10,
  },

  titleRow: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    paddingHorizontal: spacingVariables.PADDING_20,
    marginBottom: spacingVariables.PADDING_15,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  tabsContainer: {
    paddingHorizontal: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_10,
  },

  tabButtonInactive: {
    backgroundColor: COLORS.MUTED,
  },

  searchContainer: {
    paddingHorizontal: spacingVariables.PADDING_20,
    marginTop: spacingVariables.PADDING_10,
  },

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
  },

  listContainer: {
    gap: spacingVariables.PADDING_10,
  },

  /* MODAL STYLES */
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: COLORS.BACKGROUND,
    borderTopLeftRadius: radiusVariables.RADIUS_XL,
    borderTopRightRadius: radiusVariables.RADIUS_XL,
    padding: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_40, // safe area padding
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  modalHeaderInfo: {
    flexDirection: 'row',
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
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    marginBottom: 8,
  },
  modalRecommended: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
  carouselLabel: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_15,
  },
  carouselContainer: {
    gap: spacingVariables.PADDING_10,
    paddingBottom: spacingVariables.PADDING_10,
  },
  carouselItem: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingVertical: spacingVariables.PADDING_10,
    borderRadius: radiusVariables.RADIUS_LG,
    backgroundColor: COLORS.MUTED,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  carouselItemActive: {
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    borderColor: COLORS.PRIMARY,
  },
  carouselItemText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },
  carouselItemTextActive: {
    color: COLORS.PRIMARY,
    fontFamily: fontFamilies.FONT_BOLD,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacingVariables.PADDING_10,
    marginTop: spacingVariables.PADDING_20,
  }
});
