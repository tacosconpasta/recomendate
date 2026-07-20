import { StyleSheet } from "react-native";
import { COLORS } from "./variables/colors";
import { spacingVariables } from "./variables/spacing";

export const globalStyles = StyleSheet.create({
  screen: {
    backgroundColor: COLORS.BACKGROUND,
  },
  container: {
    flex: 1,
    paddingLeft: spacingVariables.PADDING_20,
    paddingRight: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_50,
  },
});
