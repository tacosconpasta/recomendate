import { Tabs } from "expo-router";
import TabBar from "../../components/navigation/TabBar";
import AuthGuard from "../../lib/auth/AuthGuard";

export default function TabsLayout() {
  return (
    <AuthGuard>
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{ headerShown: false }}
      >
        <Tabs.Screen name="inicio" options={{ title: "Inicio" }} />
        <Tabs.Screen name="buscar" options={{ title: "Buscar" }} />
        <Tabs.Screen name="crear" options={{ title: "Crear" }} />
        <Tabs.Screen name="listas" options={{ title: "Mis listas" }} />
        <Tabs.Screen name="perfil" options={{ title: "Perfil" }} />
      </Tabs>
    </AuthGuard>
  );
}
