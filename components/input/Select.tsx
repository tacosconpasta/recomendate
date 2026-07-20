import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

export type SelectOption = {
  label: string;
  value: string;
};

type SelectProps = {
  options: SelectOption[];
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  style?: ViewStyle;
};

//Flecha del select dibujada con bordes para no depender de assets
function Chevron() {
  return <View style={styles.chevron} />;
}

export default function Select({
  options,
  value = null,
  onChange,
  placeholder = "Seleccionar...",
  label,
  error,
  disabled = false,
  style,
}: SelectProps) {
  const [open, setOpen] = useState(false);

  const selected = options.find((option) => option.value === value);

  const handleSelect = (option: SelectOption) => {
    onChange(option.value);
    setOpen(false);
  };

  return (
    <View style={style}>
      {label && <Text style={styles.label}>{label}</Text>}

      <Pressable
        style={({ pressed }) => [
          styles.trigger,
          error !== undefined && styles.triggerError,
          pressed && !disabled && styles.triggerPressed,
          disabled && styles.triggerDisabled,
        ]}
        onPress={() => setOpen(true)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled, expanded: open }}
      >
        <Text
          style={[styles.triggerText, !selected && styles.placeholderText]}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>

        <Chevron />
      </Pressable>

      {error !== undefined && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.optionsCard} onPress={() => {}}>
            <FlatList
              data={options}
              keyExtractor={(option) => option.value}
              renderItem={({ item }) => {
                const isSelected = item.value === value;

                return (
                  <Pressable
                    style={({ pressed }) => [
                      styles.option,
                      pressed && styles.optionPressed,
                    ]}
                    onPress={() => handleSelect(item)}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        isSelected && styles.optionTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>

                    {isSelected && <Text style={styles.checkText}>✓</Text>}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
    marginBottom: spacingVariables.PADDING_5,
  },

  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.INPUT,
    borderRadius: radiusVariables.RADIUS_MD,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10 + 2,
    backgroundColor: COLORS.BACKGROUND,
  },

  triggerPressed: {
    backgroundColor: COLORS.ACCENT,
  },

  triggerError: {
    borderColor: COLORS.DESTRUCTIVE,
  },

  triggerDisabled: {
    backgroundColor: COLORS.MUTED,
    opacity: 0.5,
  },

  triggerText: {
    flex: 1,
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    marginRight: spacingVariables.PADDING_10,
  },

  placeholderText: {
    color: COLORS.PLACEHOLDER,
  },

  errorText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.DESTRUCTIVE,
    marginTop: spacingVariables.PADDING_5,
  },

  chevron: {
    width: 9,
    height: 9,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: COLORS.MUTED_FOREGROUND,
    transform: [{ rotate: "45deg" }],
    marginBottom: 3,
  },

  backdrop: {
    flex: 1,
    backgroundColor: COLORS.OVERLAY,
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_30,
  },

  optionsCard: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_LG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    paddingVertical: spacingVariables.PADDING_5,
    maxHeight: "60%",
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10 + 2,
  },

  optionPressed: {
    backgroundColor: COLORS.ACCENT,
  },

  optionText: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
  },

  optionTextSelected: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },

  checkText: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
});
