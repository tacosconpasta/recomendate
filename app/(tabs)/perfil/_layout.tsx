import { Stack } from "expo-router";

export default function PerfilLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="edit" options={{ presentation: 'transparentModal', animation: 'fade' }} />
      <Stack.Screen name="image" options={{ presentation: 'transparentModal', animation: 'fade' }} />
      <Stack.Screen name="recommendations" />
    </Stack>
  );
}
