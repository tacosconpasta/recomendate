import React, { useState } from "react";
import { Image, StyleSheet, Text, View, ViewStyle } from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";

type ProfilePictureProps = {
  uri?: string | null;
  name?: string;
  size?: number;
  style?: ViewStyle;
};

//Obtiene hasta dos iniciales del nombre del usuario
function getInitials(name?: string): string {
  if (!name) {
    return "?";
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

export default function ProfilePicture({
  uri = null,
  name,
  size = 48,
  style,
}: ProfilePictureProps) {
  const [failed, setFailed] = useState(false);

  const showImage = uri !== null && !failed;

  return (
    <View
      style={[
        styles.container,
        { width: size, height: size, borderRadius: size / 2 },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel={name ? `Foto de perfil de ${name}` : "Foto de perfil"}
    >
      {showImage ? (
        <Image
          source={{ uri }}
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize: size * 0.4 }]}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.MUTED,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  initials: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.MUTED_FOREGROUND,
  },
});
