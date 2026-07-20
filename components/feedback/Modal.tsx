import React from "react";
import {
  Modal as RNModal,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import Button from "../buttons/Button";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

type ModalProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children?: React.ReactNode;
  //Acciones opcionales del pie; si no se pasa onConfirm solo se muestra cerrar
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  destructive?: boolean;
  cardStyle?: ViewStyle;
};

export default function Modal({
  visible,
  title,
  onClose,
  children,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  destructive = false,
  cardStyle,
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* Pressable interno para que tocar la tarjeta no cierre el modal */}
        <Pressable style={[styles.card, cardStyle]} onPress={() => {}}>
          <Text style={styles.title}>{title}</Text>

          {children && <View style={styles.content}>{children}</View>}

          <View style={styles.footer}>
            <Button
              text={onConfirm ? cancelText : "Cerrar"}
              variant="outline"
              size="small"
              onPress={onClose}
              style={styles.footerButton}
            />

            {onConfirm && (
              <Button
                text={confirmText}
                variant={destructive ? "destructive" : "primary"}
                size="small"
                onPress={onConfirm}
                style={styles.footerButton}
              />
            )}
          </View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.OVERLAY,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: spacingVariables.PADDING_30,
  },

  card: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_LG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: spacingVariables.PADDING_20,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_18,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  content: {
    marginTop: spacingVariables.PADDING_10,
  },

  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: spacingVariables.PADDING_10,
    marginTop: spacingVariables.PADDING_20,
  },

  footerButton: {
    minWidth: 100,
  },
});
