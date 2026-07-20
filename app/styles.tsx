import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Button,
  Checkbox,
  Collapsible,
  Modal,
  Popup,
  ProfilePicture,
  RadioGroup,
  SearchBar,
  Select,
  Switch,
  TextField,
} from "../components";
import type { PopupVariant } from "../components";
import { COLORS } from "../styles/variables/colors";
import { fontFamilies } from "../styles/variables/fonts";
import { fontSizes } from "../styles/variables/fontSize";
import { spacingVariables } from "../styles/variables/spacing";

//Galería de referencia para desarrolladores: muestra cada componente de la
//librería con sus variantes y estados.

const GENRE_OPTIONS = [
  { label: "Acción", value: "accion" },
  { label: "Comedia", value: "comedia" },
  { label: "Drama", value: "drama" },
  { label: "Terror", value: "terror" },
];

const PRIVACY_OPTIONS = [
  { label: "Público", value: "publico" },
  { label: "Solo amigos", value: "amigos" },
  { label: "Privado", value: "privado" },
];

//Títulos por variante para la demo del Popup
const POPUP_TITLES: Record<PopupVariant, string> = {
  info: "Información",
  success: "Éxito",
  error: "Error",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

export default function Styles() {
  const router = useRouter();

  //Estados locales para los componentes controlados de la galería
  const [textValue, setTextValue] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const [genre, setGenre] = useState<string | null>(null);
  const [switchOn, setSwitchOn] = useState(true);
  const [switchOff, setSwitchOff] = useState(false);
  const [checkedA, setCheckedA] = useState(true);
  const [checkedB, setCheckedB] = useState(false);
  const [privacy, setPrivacy] = useState<string | null>("amigos");
  const [popupVariant, setPopupVariant] = useState<PopupVariant | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <View style={styles.topBar}>
          <Button
            text="← Volver"
            variant="ghost"
            size="small"
            onPress={() => router.back()}
          />
          <Text style={styles.title}>Estilos</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Section title="Botones">
            <View style={styles.row}>
              <Button text="Primary" onPress={() => {}} />
              <Button text="Secondary" variant="secondary" onPress={() => {}} />
              <Button text="Outline" variant="outline" onPress={() => {}} />
            </View>
            <View style={styles.row}>
              <Button text="Ghost" variant="ghost" onPress={() => {}} />
              <Button
                text="Destructive"
                variant="destructive"
                onPress={() => {}}
              />
            </View>
            <View style={styles.row}>
              <Button text="Small" size="small" onPress={() => {}} />
              <Button text="Medium" size="medium" onPress={() => {}} />
              <Button text="Large" size="large" onPress={() => {}} />
            </View>
            <View style={styles.row}>
              <Button text="Disabled" disabled onPress={() => {}} />
              <Button text="Loading" loading onPress={() => {}} />
            </View>
          </Section>

          <Section title="Entradas">
            <TextField
              label="Título de la película"
              placeholder="Ej. El Padrino"
              value={textValue}
              onChangeText={setTextValue}
              helperText="Este campo es controlado."
            />
            <TextField
              label="Con error"
              placeholder="correo@ejemplo.com"
              error="El formato del correo es inválido."
            />
            <TextField
              label="Deshabilitada"
              placeholder="No editable"
              disabled
            />
          </Section>

          <Section title="Search Bar">
            <SearchBar
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="Buscar películas..."
            />
          </Section>

          <Section title="Selects">
            <Select
              label="Género favorito"
              options={GENRE_OPTIONS}
              value={genre}
              onChange={setGenre}
              placeholder="Seleccionar género..."
            />
            <Select
              label="Con error"
              options={GENRE_OPTIONS}
              value={null}
              onChange={() => {}}
              error="Debes seleccionar un género."
            />
          </Section>

          <Section title="Switch">
            <View style={styles.row}>
              <Switch value={switchOn} onValueChange={setSwitchOn} />
              <Switch value={switchOff} onValueChange={setSwitchOff} />
              <Switch value disabled onValueChange={() => {}} />
            </View>
          </Section>

          <Section title="Checkbox">
            <Checkbox
              checked={checkedA}
              onValueChange={setCheckedA}
              label="Recibir recomendaciones de amigos"
            />
            <Checkbox
              checked={checkedB}
              onValueChange={setCheckedB}
              label="Notificarme estrenos"
            />
            <Checkbox
              checked
              disabled
              onValueChange={() => {}}
              label="Deshabilitado"
            />
          </Section>

          <Section title="Radio Buttons">
            <RadioGroup
              options={PRIVACY_OPTIONS}
              value={privacy}
              onChange={setPrivacy}
            />
            <RadioGroup
              options={PRIVACY_OPTIONS.slice(0, 2)}
              value={privacy}
              onChange={setPrivacy}
              direction="horizontal"
            />
          </Section>

          <Section title="Menú colapsable">
            <Collapsible title="¿Cómo funcionan las recomendaciones?">
              <Text style={styles.bodyText}>
                Tus amigos te envían películas y aparecen en tu lista de
                pendientes con su comentario.
              </Text>
            </Collapsible>
            <Collapsible title="Sección abierta por defecto" initiallyOpen>
              <Text style={styles.bodyText}>
                Este contenido es visible desde el inicio.
              </Text>
            </Collapsible>
          </Section>

          <Section title="Popup">
            <View style={styles.row}>
              <Button
                text="Info"
                variant="outline"
                size="small"
                onPress={() => setPopupVariant("info")}
              />
              <Button
                text="Éxito"
                variant="outline"
                size="small"
                onPress={() => setPopupVariant("success")}
              />
              <Button
                text="Error"
                variant="destructive"
                size="small"
                onPress={() => setPopupVariant("error")}
              />
            </View>
          </Section>

          <Section title="Modal">
            <View style={styles.row}>
              <Button
                text="Abrir modal"
                variant="outline"
                size="small"
                onPress={() => setModalVisible(true)}
              />
              <Button
                text="Confirmar borrado"
                variant="destructive"
                size="small"
                onPress={() => setDeleteModalVisible(true)}
              />
            </View>
          </Section>

          <Section title="Profile Picture">
            <View style={styles.row}>
              <ProfilePicture name="Raúl Villar" size={32} />
              <ProfilePicture name="Raúl Villar" size={48} />
              <ProfilePicture name="Ana Gómez" size={64} />
              <ProfilePicture size={64} />
            </View>
          </Section>
        </ScrollView>
      </SafeAreaView>

      <Popup
        visible={popupVariant !== null}
        title={popupVariant ? POPUP_TITLES[popupVariant] : ""}
        message="Este es un mensaje de ejemplo del popup."
        variant={popupVariant ?? "info"}
        onClose={() => setPopupVariant(null)}
        autoHideMs={4000}
      />

      <Modal
        visible={modalVisible}
        title="Modal informativo"
        onClose={() => setModalVisible(false)}
      >
        <Text style={styles.bodyText}>
          Un modal simple con contenido y botón de cierre.
        </Text>
      </Modal>

      <Modal
        visible={deleteModalVisible}
        title="¿Eliminar recomendación?"
        onClose={() => setDeleteModalVisible(false)}
        onConfirm={() => setDeleteModalVisible(false)}
        confirmText="Eliminar"
        destructive
      >
        <Text style={styles.bodyText}>
          Esta acción no se puede deshacer.
        </Text>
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

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_10,
    paddingVertical: spacingVariables.PADDING_5,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_60,
    gap: spacingVariables.PADDING_30,
  },

  section: {
    gap: spacingVariables.PADDING_15,
  },

  sectionTitle: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
    paddingBottom: spacingVariables.PADDING_5,
  },

  sectionBody: {
    gap: spacingVariables.PADDING_15,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacingVariables.PADDING_10,
  },

  bodyText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});
