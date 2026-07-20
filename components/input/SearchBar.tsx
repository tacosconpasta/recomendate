import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

interface SearchBarProps extends Omit<TextInputProps, "style"> {
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

//Ícono de lupa dibujado con Views para no depender de assets
function SearchIcon() {
  return (
    <View style={styles.iconContainer}>
      <View style={styles.iconCircle} />
      <View style={styles.iconHandle} />
    </View>
  );
}

export default function SearchBar({
  value,
  onChangeText,
  placeholder = "Buscar...",
  autoFocus = false,
  ...rest
}: SearchBarProps) {
  const showClear = value !== undefined && value.length > 0 && onChangeText;

  return (
    <View style={styles.container}>
      <SearchIcon />

      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={COLORS.PLACEHOLDER}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
        returnKeyType="search"
        {...rest}
      />

      {showClear && (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Limpiar búsqueda"
        >
          <Text style={styles.clearText}>✕</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Contenedor principal
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radiusVariables.RADIUS_FULL,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10,
    borderWidth: 1,
    borderColor: COLORS.INPUT,
    backgroundColor: COLORS.BACKGROUND,
  },

  input: {
    flex: 1,
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    padding: 0,
  },

  clearText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    paddingLeft: spacingVariables.PADDING_10,
  },

  iconContainer: {
    width: 16,
    height: 16,
    marginRight: spacingVariables.PADDING_10,
  },

  iconCircle: {
    width: 11,
    height: 11,
    borderRadius: radiusVariables.RADIUS_FULL,
    borderWidth: 1.5,
    borderColor: COLORS.MUTED_FOREGROUND,
  },

  iconHandle: {
    position: "absolute",
    right: 1,
    bottom: 2,
    width: 6,
    height: 1.5,
    backgroundColor: COLORS.MUTED_FOREGROUND,
    transform: [{ rotate: "45deg" }],
  },
});
