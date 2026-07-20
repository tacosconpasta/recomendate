import React from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { spacingVariables } from "../../styles/variables/spacing";

type CheckboxProps = {
  checked: boolean;
  onValueChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  style?: ViewStyle;
};

//Marca de verificación dibujada con bordes para no depender de assets
function CheckMark() {
  return <View style={styles.checkMark} />;
}

export default function Checkbox({
  checked,
  onValueChange,
  label,
  disabled = false,
  style,
}: CheckboxProps) {
  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled, style]}
      onPress={() => onValueChange(!checked)}
      disabled={disabled}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      hitSlop={5}
    >
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked && <CheckMark />}
      </View>

      {label && <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
  },

  box: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: COLORS.PRIMARY,
    backgroundColor: COLORS.BACKGROUND,
    alignItems: "center",
    justifyContent: "center",
  },

  boxChecked: {
    backgroundColor: COLORS.PRIMARY,
  },

  checkMark: {
    width: 10,
    height: 6,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: COLORS.PRIMARY_FOREGROUND,
    transform: [{ rotate: "-45deg" }],
    marginBottom: 2,
  },

  label: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    flexShrink: 1,
  },

  disabled: {
    opacity: 0.5,
  },
});
