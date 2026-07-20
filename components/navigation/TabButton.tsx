import React, { ReactNode } from "react";
import { Pressable, StyleSheet } from "react-native";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

type TabButtonProps = {
  icon?: ReactNode;
  label: string;
  onPress: () => void;
  isActive: boolean;
};

//Botón individual del TabBar: solo ícono. El fondo del botón activo no vive
//aquí: es la píldora deslizante que TabBar dibuja detrás; el botón solo
//cambia el color de su ícono. La etiqueta se usa únicamente para
//accesibilidad.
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
  //Alto fijo para que el radio de la píldora del botón (alto/2 por
  //RADIUS_FULL) sea estable y la barra pueda quedar concéntrica con él.
  tabButton: {
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_15,
    borderRadius: radiusVariables.RADIUS_FULL,
  },
});
