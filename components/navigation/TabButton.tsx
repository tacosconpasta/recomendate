import React, { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

type TabButtonProps = {
  icon?: ReactNode;
  label: string;
  onPress: () => void;
  isActive: boolean;
};

//Botón individual del TabBar: solo ícono; la selección se indica con el
//fondo de píldora y el cambio de color del ícono. La etiqueta se usa
//únicamente para accesibilidad.
export default function TabButton({
  icon,
  label,
  onPress,
  isActive,
}: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tabButton,
        isActive && styles.tabButtonActive,
        pressed && { opacity: 0.7 },
      ]}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={label}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_15,
    borderRadius: radiusVariables.RADIUS_FULL,
  },

  tabButtonActive: {
    backgroundColor: COLORS.PRIMARY,
  },
});
