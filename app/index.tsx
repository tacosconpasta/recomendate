import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "../lib/auth/AuthContext";
import { COLORS } from "../styles/variables/colors";

export default function Index() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.BACKGROUND,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color={COLORS.PRIMARY} />
      </View>
    );
  }

  return session ? (
    <Redirect href="/(tabs)/inicio" />
  ) : (
    <Redirect href="/(auth)/login" />
  );
}
