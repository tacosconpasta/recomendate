import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

export type PopupVariant = "info" | "success" | "error";

type PopupProps = {
  visible: boolean;
  title: string;
  message?: string;
  variant?: PopupVariant;
  onClose: () => void;
  autoHideMs?: number;
  position?: "top" | "bottom";
};

//Color de acento por variante
const accentColors: Record<PopupVariant, string> = {
  info: COLORS.FOREGROUND,
  success: COLORS.SUCCESS,
  error: COLORS.DESTRUCTIVE,
};

export default function Popup({
  visible,
  title,
  message,
  variant = "info",
  onClose,
  autoHideMs,
  position = "top",
}: PopupProps) {
  const [rendered, setRendered] = useState(visible);
  const progress = useRef(new Animated.Value(visible ? 1 : 0)).current;

  //Animar entrada/salida manteniendo el componente montado durante la salida
  useEffect(() => {
    if (visible) {
      setRendered(true);

      Animated.timing(progress, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setRendered(false);
        }
      });
    }
  }, [visible, progress]);

  //Cierre automático opcional
  useEffect(() => {
    if (!visible || autoHideMs === undefined) {
      return;
    }

    const timer = setTimeout(onClose, autoHideMs);

    return () => clearTimeout(timer);
  }, [visible, autoHideMs, onClose]);

  if (!rendered) {
    return null;
  }

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [position === "top" ? -20 : 20, 0],
  });

  return (
    <Animated.View
      style={[
        styles.container,
        position === "top" ? styles.top : styles.bottom,
        { opacity: progress, transform: [{ translateY }] },
      ]}
      accessibilityRole="alert"
      pointerEvents="box-none"
    >
      <View style={styles.card}>
        <View
          style={[styles.accent, { backgroundColor: accentColors[variant] }]}
        />

        <View style={styles.textContainer}>
          <Text
            style={[
              styles.title,
              variant === "error" && { color: COLORS.DESTRUCTIVE },
            ]}
          >
            {title}
          </Text>

          {message && <Text style={styles.message}>{message}</Text>}
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: spacingVariables.PADDING_20,
    right: spacingVariables.PADDING_20,
    zIndex: 100,
    elevation: 100,
  },

  top: {
    top: spacingVariables.PADDING_60,
  },

  bottom: {
    bottom: spacingVariables.PADDING_40,
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: spacingVariables.PADDING_15,
    gap: spacingVariables.PADDING_10,
    //Sombra para separar el popup del contenido
    shadowColor: COLORS.FOREGROUND,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },

  accent: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: radiusVariables.RADIUS_FULL,
  },

  textContainer: {
    flex: 1,
    gap: 2,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  message: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  closeText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    padding: spacingVariables.PADDING_5,
  },
});
