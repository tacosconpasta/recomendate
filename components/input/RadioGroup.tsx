import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { spacingVariables } from "../../styles/variables/spacing";
import RadioButton from "./RadioButton";

export type RadioOption = {
  label: string;
  value: string;
};

type RadioGroupProps = {
  options: RadioOption[];
  value?: string | null;
  onChange: (value: string) => void;
  direction?: "vertical" | "horizontal";
  disabled?: boolean;
  style?: ViewStyle;
};

export default function RadioGroup({
  options,
  value = null,
  onChange,
  direction = "vertical",
  disabled = false,
  style,
}: RadioGroupProps) {
  return (
    <View
      style={[
        styles.container,
        direction === "horizontal" && styles.horizontal,
        style,
      ]}
      accessibilityRole="radiogroup"
    >
      {options.map((option) => (
        <RadioButton
          key={option.value}
          label={option.label}
          selected={option.value === value}
          onPress={() => onChange(option.value)}
          disabled={disabled}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacingVariables.PADDING_10 + 2,
  },

  horizontal: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacingVariables.PADDING_20,
  },
});
