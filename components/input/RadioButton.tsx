import React from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

type RadioButtonProps = {
  selected: boolean;
  onPress: () => void;
  label?: string;
  disabled?: boolean;
  style?: ViewStyle;
};

export default function RadioButton({
  selected,
  onPress,
  label,
  disabled = false,
  style,
}: RadioButtonProps) {
  return (
    <Pressable
      style={[styles.container, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled }}
      hitSlop={5}
    >
      <View style={styles.circle}>
        {selected && <View style={styles.dot} />}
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

  circle: {
    width: 20,
    height: 20,
    borderRadius: radiusVariables.RADIUS_FULL,
    borderWidth: 1.5,
    borderColor: COLORS.PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.PRIMARY,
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
