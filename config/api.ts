// URL base del backend RecomendateAPI.
// Se lee de la variable EXPO_PUBLIC_API_BASE_URL definida en .env.local. Expo
// solo expone al cliente las variables con prefijo EXPO_PUBLIC_ y las incrusta
// en tiempo de bundle: tras cambiar .env.local hay que reiniciar el servidor de
// Expo (idealmente con caché limpia: `npx expo start -c`).
// Dispositivo físico / Expo Go: usar la IP local de la máquina (por ejemplo,
// http://192.168.0.10:8080). Con http puede requerir permitir tráfico no seguro.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? "";
