import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";

interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  containerStyle?: ViewStyle;
}

export default function TextField({
  label,
  error,
  helperText,
  disabled = false,
  containerStyle,
  ...rest
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={containerStyle}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TextInput
        style={[
          styles.input,
          focused && styles.inputFocused,
          error !== undefined && styles.inputError,
          disabled && styles.inputDisabled,
        ]}
        placeholderTextColor={COLORS.PLACEHOLDER}
        editable={!disabled}
        onFocus={(event) => {
          setFocused(true);
          rest.onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          rest.onBlur?.(event);
        }}
        {...rest}
      />

      {error !== undefined ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        helperText && <Text style={styles.helperText}>{helperText}</Text>
      )}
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

  input: {
    borderWidth: 1,
    borderColor: COLORS.INPUT,
    borderRadius: radiusVariables.RADIUS_MD,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10,
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    backgroundColor: COLORS.BACKGROUND,
  },

  inputFocused: {
    borderColor: COLORS.RING,
  },

  inputError: {
    borderColor: COLORS.DESTRUCTIVE,
  },

  inputDisabled: {
    backgroundColor: COLORS.MUTED,
    color: COLORS.MUTED_FOREGROUND,
  },

  errorText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.DESTRUCTIVE,
    marginTop: spacingVariables.PADDING_5,
  },

  helperText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: spacingVariables.PADDING_5,
  },
});
