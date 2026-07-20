import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";
import TabButton from "./TabButton";

//Tipado estructural del tab bar de react-navigation: expo-router usa una
//copia interna de @react-navigation/bottom-tabs, por lo que se declara solo
//la forma utilizada en lugar de importar sus tipos.
type TabBarProps = {
  state: {
    index: number;
    routes: { key: string; name: string; params?: object }[];
  };
  navigation: {
    emit: (event: {
      type: "tabPress";
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
    navigate: (name: string, params?: object) => void;
  };
};

const ICON_SIZE = 26;

//Ícono y etiqueta por ruta de las tabs
const tabConfig: Record<
  string,
  { label: string; icon: keyof typeof MaterialIcons.glyphMap }
> = {
  inicio: { label: "Inicio", icon: "home" },
  buscar: { label: "Buscar", icon: "search" },
  crear: { label: "Crear recomendación", icon: "add" },
  listas: { label: "Mis listas", icon: "bookmarks" },
  perfil: { label: "Perfil", icon: "person" },
};

//Barra de navegación flotante tipo píldora, compartida por todas las tabs.
export default function TabBar({ state, navigation }: TabBarProps) {
  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.tabBarContainer}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const config = tabConfig[route.name];
          if (!config) return null;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <View key={route.key} style={styles.tabWrapper}>
              <TabButton
                icon={
                  <MaterialIcons
                    name={config.icon}
                    size={ICON_SIZE}
                    color={
                      isFocused
                        ? COLORS.PRIMARY_FOREGROUND
                        : COLORS.MUTED_FOREGROUND
                    }
                  />
                }
                label={config.label}
                onPress={onPress}
                isActive={isFocused}
              />
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingBottom:
      Platform.OS === "ios"
        ? spacingVariables.PADDING_30
        : spacingVariables.PADDING_20,
    paddingHorizontal: spacingVariables.PADDING_20,
  },

  tabBarContainer: {
    width: "95%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_10,
    paddingVertical: spacingVariables.PADDING_5,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_FULL,
    shadowColor: COLORS.FOREGROUND,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },

  tabWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
