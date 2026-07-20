import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Platform, StyleSheet, View } from "react-native";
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

//Geometría de la píldora: para que las esquinas de la barra queden
//concéntricas con los botones extremos, el espacio entre cada botón y el
//borde debe ser igual en todos los lados; así el radio externo (alto/2 por
//RADIUS_FULL) resulta exactamente el radio del botón más este espacio.
const ESPACIO_BORDE = 6;

//Alto de los botones; la píldora deslizante comparte esta medida.
const ALTO_BOTON = 48;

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
//La selección se marca con una única píldora que se desliza con un resorte
//hasta el botón presionado; cada botón se mide con onLayout para conocer su
//posición dentro de la barra.
export default function TabBar({ state, navigation }: TabBarProps) {
  const rutasVisibles = state.routes.filter((r) => tabConfig[r.name]).length;

  const [medidas, setMedidas] = useState<Record<number, { x: number; width: number }>>({});
  const translateX = useRef(new Animated.Value(0)).current;
  const anchoPildora = useRef(new Animated.Value(0)).current;
  //La primera colocación es instantánea; a partir de ahí, se anima.
  const colocada = useRef(false);
  //Última posición de la píldora, para calcular la distancia del viaje.
  const posicionPrevia = useRef(0);

  const todasMedidas = Object.keys(medidas).length === rutasVisibles;

  useEffect(() => {
    const destino = medidas[state.index];
    if (!destino) return;

    if (!colocada.current) {
      translateX.setValue(destino.x);
      anchoPildora.setValue(destino.width);
      posicionPrevia.current = destino.x;
      colocada.current = true;
      return;
    }

    //El resorte se suaviza según la distancia: los saltos entre pestañas
    //vecinas son ágiles, y los viajes largos (p. ej. Inicio a Perfil) bajan
    //la tensión y suben la fricción para no verse agresivos.
    const distancia = Math.abs(destino.x - posicionPrevia.current);
    const factor = Math.min(distancia / 250, 1);
    const tension = 90 - 45 * factor;
    const friction = 9 + 3 * factor;
    posicionPrevia.current = destino.x;

    //width no admite el driver nativo, así que ambas animaciones van por JS.
    Animated.parallel([
      Animated.spring(translateX, {
        toValue: destino.x,
        useNativeDriver: false,
        friction,
        tension,
      }),
      Animated.spring(anchoPildora, {
        toValue: destino.width,
        useNativeDriver: false,
        friction,
        tension,
      }),
    ]).start();
  }, [state.index, medidas, translateX, anchoPildora]);

  return (
    <View style={styles.wrapper} pointerEvents="box-none">
      <View style={styles.tabBarContainer}>
        {todasMedidas && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.pildoraActiva,
              { width: anchoPildora, transform: [{ translateX }] },
            ]}
          />
        )}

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
            <View
              key={route.key}
              onLayout={(e) => {
                const { x, width } = e.nativeEvent.layout;
                setMedidas((prev) => ({ ...prev, [index]: { x, width } }));
              }}
            >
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
    paddingBottom:
      Platform.OS === "ios"
        ? spacingVariables.PADDING_30
        : spacingVariables.PADDING_20,
    paddingHorizontal: spacingVariables.PADDING_20,
  },

  //Los botones extremos van pegados al padding (space-between, sin celdas
  //flexibles), así el hueco en las esquinas es ESPACIO_BORDE en horizontal y
  //vertical por igual: esquinas concéntricas y píldora proporcional.
  tabBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: ESPACIO_BORDE,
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

  //Fondo deslizante del botón activo. Se dibuja detrás de los botones y se
  //traslada hasta la posición medida del botón enfocado.
  pildoraActiva: {
    position: "absolute",
    top: ESPACIO_BORDE,
    left: 0,
    height: ALTO_BOTON,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.PRIMARY,
  },
});
