import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { AppState } from "react-native";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "../config/supabase";

// El cliente solo se crea si el proyecto está configurado. Así la app sigue
// arrancando sin credenciales (las pantallas de acceso avisan de la falta de
// configuración en vez de que la app crashee al importar el módulo).
export const isSupabaseConfigured =
  SUPABASE_URL !== "" && SUPABASE_PUBLISHABLE_KEY !== "";

// Cliente de Supabase encargado del ciclo de vida de la sesión en el
// dispositivo. supabase-js persiste la sesión en AsyncStorage y refresca el
// access token de forma automática; el backend (RecomendateAPI) sigue siendo la
// autoridad de login y registro, y solo le entrega la sesión ya emitida.
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        // No hay callback de OAuth por URL en un cliente móvil nativo.
        detectSessionInUrl: false,
      },
    })
  : null;

// En React Native el refresco automático solo debe correr con la app en primer
// plano: se reanuda al volver a "active" y se pausa en segundo plano para no
// gastar recursos ni emitir refrescos innecesarios.
if (supabase) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
