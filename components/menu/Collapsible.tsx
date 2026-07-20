import React, { useRef, useState } from "react";
import {
  Animated,
  LayoutAnimation,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { spacingVariables } from "../../styles/variables/spacing";

type CollapsibleProps = {
  title: string;
  children: React.ReactNode;
  initiallyOpen?: boolean;
  style?: ViewStyle;
};

export default function Collapsible({
  title,
  children,
  initiallyOpen = false,
  style,
}: CollapsibleProps) {
  const [open, setOpen] = useState(initiallyOpen);
  const rotation = useRef(new Animated.Value(initiallyOpen ? 1 : 0)).current;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    Animated.timing(rotation, {
      toValue: open ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();

    setOpen(!open);
  };

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View style={[styles.container, style]}>
      <Pressable
        style={styles.header}
        onPress={toggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text style={styles.title}>{title}</Text>

        <Animated.View style={{ transform: [{ rotate }] }}>
          <View style={styles.chevron} />
        </Animated.View>
      </Pressable>

      {open && <View style={styles.content}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: spacingVariables.PADDING_15,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
    flex: 1,
    marginRight: spacingVariables.PADDING_10,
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

  content: {
    paddingBottom: spacingVariables.PADDING_15,
  },
});
