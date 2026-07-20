// Configuración del proyecto de Supabase para el cliente (supabase-js).
// Se lee de .env.local mediante variables con prefijo EXPO_PUBLIC_. La clave
// anon/publishable es pública por diseño: solo permite operaciones sujetas a las
// políticas del proyecto, por eso puede vivir en el cliente.
// Expo incrusta estas variables en tiempo de bundle: tras editar .env.local hay
// que reiniciar el servidor de Expo (idealmente con `npx expo start -c`).
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
