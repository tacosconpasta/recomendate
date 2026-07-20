import * as FileSystemLegacy from "expo-file-system/legacy";
import { API_BASE_URL } from "../../config/api";
import { ApiError, apiRequest, getAuthToken, parsearMensajeError } from "./client";

// Modelos de respuesta del ProfileController (JSON en camelCase). Espejan los
// Responses del backend para renderizar sin transformaciones.

export interface PerfilResponse {
  id:                   string;
  nombre:               string;
  apellido:             string;
  nombreUsuario:        string;
  // Solo presente en el perfil propio (esMio); null al ver a otro usuario.
  email:                string | null;
  biografia:            string | null;
  fotoPerfilUrl:        string | null;
  miembroDesde:         string;
  seguidoresCount:      number;
  seguidosCount:        number;
  recomendacionesCount: number;
  esMio:                boolean;
  meSigue:              boolean;
}

export interface UsuarioResumen {
  id:            string;
  nombre:        string;
  apellido:      string;
  nombreUsuario: string;
  fotoPerfilUrl: string | null;
  esMio:         boolean;
  meSigue:       boolean;
}

export interface SeguimientoResponse {
  siguiendo:       boolean;
  seguidoresCount: number;
}

export interface Paginacion<T> {
  items:   T[];
  hasMore: boolean;
}

// Cuerpo completo para editar el perfil. Los campos opcionales en null vacían el
// dato en el backend, por lo que fotoPerfilUrl debe reenviarse tal cual para no
// borrar la foto al editar el resto de los campos.
export interface ActualizarPerfilInput {
  nombre:         string;
  apellido:       string;
  nombreUsuario:  string;
  biografia:      string | null;
  fotoPerfilUrl:  string | null;
}

// GET /profile — perfil del usuario autenticado.
export function obtenerMiPerfil(): Promise<PerfilResponse> {
  return apiRequest<PerfilResponse>("/profile");
}

// GET /profile/{nombreUsuario} — perfil público de otro usuario.
export function obtenerPerfil(nombreUsuario: string): Promise<PerfilResponse> {
  return apiRequest<PerfilResponse>(`/profile/${encodeURIComponent(nombreUsuario)}`);
}

// PUT /profile — edita el perfil propio y devuelve el perfil actualizado.
export function actualizarPerfil(input: ActualizarPerfilInput): Promise<PerfilResponse> {
  return apiRequest<PerfilResponse>("/profile", { method: "PUT", json: input });
}

// Tamaño máximo de la foto de perfil, alineado con el límite del backend
// (ProfileController.MaxBytesFoto = 5 MB). Se valida también en el cliente para
// avisar antes de intentar una subida que el servidor va a rechazar.
export const MAX_FOTO_BYTES = 5 * 1024 * 1024;
export const MAX_FOTO_MB = 5;

// POST /profile/foto — sube la foto de perfil y devuelve su URL.
// Usa expo-file-system (uploadAsync) en vez de fetch+FormData: el fetch de React
// Native es poco confiable subiendo archivos, mientras que uploadAsync arma el
// cuerpo multipart de forma nativa a partir del archivo local.
export async function subirFotoPerfil(uri: string, mimeType: string): Promise<{ fotoPerfilUrl: string }> {
  if (API_BASE_URL === "") {
    throw new ApiError("La URL del servidor no está configurada.", 0);
  }

  const token = await getAuthToken();
  if (!token) {
    throw new ApiError("No hay una sesión activa.", 401);
  }

  const resultado = await FileSystemLegacy.uploadAsync(`${API_BASE_URL}/profile/foto`, uri, {
    httpMethod: "POST",
    uploadType: FileSystemLegacy.FileSystemUploadType.MULTIPART,
    fieldName: "foto",
    mimeType,
    headers: { Authorization: `Bearer ${token}` },
  });

  if (resultado.status < 200 || resultado.status >= 300) {
    throw new ApiError(parsearMensajeError(resultado.body, resultado.status), resultado.status);
  }

  return JSON.parse(resultado.body) as { fotoPerfilUrl: string };
}

// GET /profile/buscar — busca usuarios para seguir. Pensado para sugerencias
// mientras se escribe (el backend responde vacío con menos de 2 caracteres).
export function buscarUsuarios(
  q: string,
  limit = 20,
  offset = 0,
): Promise<Paginacion<UsuarioResumen>> {
  return apiRequest<Paginacion<UsuarioResumen>>(
    `/profile/buscar?q=${encodeURIComponent(q)}&limit=${limit}&offset=${offset}`,
  );
}

// POST /profile/{nombreUsuario}/seguir — empieza a seguir a un usuario.
export function seguir(nombreUsuario: string): Promise<SeguimientoResponse> {
  return apiRequest<SeguimientoResponse>(
    `/profile/${encodeURIComponent(nombreUsuario)}/seguir`,
    { method: "POST" },
  );
}

// DELETE /profile/{nombreUsuario}/seguir — deja de seguir a un usuario.
export function dejarDeSeguir(nombreUsuario: string): Promise<SeguimientoResponse> {
  return apiRequest<SeguimientoResponse>(
    `/profile/${encodeURIComponent(nombreUsuario)}/seguir`,
    { method: "DELETE" },
  );
}

// GET /profile/{nombreUsuario}/seguidores — lista paginada de seguidores.
export function obtenerSeguidores(
  nombreUsuario: string,
  limit = 20,
  offset = 0,
): Promise<Paginacion<UsuarioResumen>> {
  return apiRequest<Paginacion<UsuarioResumen>>(
    `/profile/${encodeURIComponent(nombreUsuario)}/seguidores?limit=${limit}&offset=${offset}`,
  );
}

// GET /profile/{nombreUsuario}/seguidos — lista paginada de seguidos.
export function obtenerSeguidos(
  nombreUsuario: string,
  limit = 20,
  offset = 0,
): Promise<Paginacion<UsuarioResumen>> {
  return apiRequest<Paginacion<UsuarioResumen>>(
    `/profile/${encodeURIComponent(nombreUsuario)}/seguidos?limit=${limit}&offset=${offset}`,
  );
}
