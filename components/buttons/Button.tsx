import React from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";

export type ButtonSize = "small" | "medium" | "large";

type ButtonProps = {
  text: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

//Estilos de contenedor por variante
const variantStyles: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: COLORS.PRIMARY },
  secondary: { backgroundColor: COLORS.SECONDARY },
  outline: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },
  ghost: { backgroundColor: "transparent" },
  destructive: { backgroundColor: COLORS.DESTRUCTIVE },
};

//Estilos de contenedor por variante al presionar
const pressedStyles: Record<ButtonVariant, ViewStyle> = {
  primary: { opacity: 0.85 },
  secondary: { backgroundColor: COLORS.ACCENT, opacity: 0.7 },
  outline: { backgroundColor: COLORS.ACCENT },
  ghost: { backgroundColor: COLORS.ACCENT },
  destructive: { opacity: 0.85 },
};

//Color de texto por variante
const textColors: Record<ButtonVariant, string> = {
  primary: COLORS.PRIMARY_FOREGROUND,
  secondary: COLORS.SECONDARY_FOREGROUND,
  outline: COLORS.FOREGROUND,
  ghost: COLORS.FOREGROUND,
  destructive: COLORS.DESTRUCTIVE_FOREGROUND,
};

//Dimensiones por tamaño
const sizeStyles: Record<ButtonSize, ViewStyle> = {
  small: {
    paddingVertical: spacingVariables.PADDING_5 + 3,
    paddingHorizontal: spacingVariables.PADDING_15,
  },
  medium: {
    paddingVertical: spacingVariables.PADDING_10 + 2,
    paddingHorizontal: spacingVariables.PADDING_20,
  },
  large: {
    paddingVertical: spacingVariables.PADDING_15,
    paddingHorizontal: spacingVariables.PADDING_30,
  },
};

const textSizes: Record<ButtonSize, TextStyle> = {
  small: { fontSize: fontSizes.FONT_SIZE_14 },
  medium: { fontSize: fontSizes.FONT_SIZE_16 },
  large: { fontSize: fontSizes.FONT_SIZE_18 },
};

export default function Button({
  text,
  onPress,
  variant = "primary",
  size = "medium",
  icon,
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        sizeStyles[size],
        pressed && !disabled && !loading && pressedStyles[variant],
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading }}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator size="small" color={textColors[variant]} />
        ) : (
          <>
            <Text
              style={[styles.text, textSizes[size], { color: textColors[variant] }]}
            >
              {text}
            </Text>

            {icon && <View>{icon}</View>}
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radiusVariables.RADIUS_MD,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_5 + 3,
  },

  text: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },

  disabled: {
    opacity: 0.5,
  },
});
