import { TipoContenido } from "../tmdb";
import { apiRequest } from "./client";
import { Paginacion, UsuarioResumen } from "./profile";

// Modelos de respuesta del RecomendacionController (JSON en camelCase).
// Espejan los Responses del backend para renderizar sin transformaciones.

export type Visibilidad = "seguidores" | "solo_destinatarios";

export interface RecomendacionResponse {
  id:               number;
  tmdbId:           number;
  tipo:             TipoContenido;
  comentario:       string;
  visibilidad:      Visibilidad;
  createdAt:        string;
  updatedAt:        string;
  autor:            UsuarioResumen;
  // Los protagonistas de la tarjeta: a quiénes se les recomendó el contenido.
  // Vacío cuando la recomendación es solo para el círculo del autor.
  destinatarios:    UsuarioResumen[];
  interesesCount:   number;
  comentariosCount: number;
  esMia:            boolean;
  meInteresa:       boolean;
  // Soy destinatario directo, y cuándo la marqué como vista (null si aún no).
  esParaMi:         boolean;
  vistoAt:          string | null;
}

export interface ComentarioResponse {
  id:        number;
  contenido: string;
  createdAt: string;
  autor:     UsuarioResumen;
  esMio:     boolean;
}

export interface InteresResponse {
  meInteresa:     boolean;
  interesesCount: number;
}

export interface VistaResponse {
  vistoAt: string;
}

export interface CrearRecomendacionInput {
  tmdbId:        number;
  tipo:          TipoContenido;
  comentario:    string;
  visibilidad:   Visibilidad;
  // Ids de usuarios destinatarios. Obligatorio con 'solo_destinatarios'.
  destinatarios: string[];
}

// Límites del comentario según la restricción de la tabla recomendaciones.
export const COMENTARIO_MIN = 10;
export const COMENTARIO_MAX = 500;

// GET /recomendaciones/feed — muro: las recomendaciones dirigidas a mí, las
// que reciben las personas que sigo y las que mis seguidos publican para su
// círculo, de la más reciente a la más antigua.
export function obtenerFeed(
  limit = 20,
  offset = 0,
): Promise<Paginacion<RecomendacionResponse>> {
  return apiRequest<Paginacion<RecomendacionResponse>>(
    `/recomendaciones/feed?limit=${limit}&offset=${offset}`,
  );
}

// GET /recomendaciones/usuario/{nombreUsuario} — recomendaciones publicadas
// por un usuario. Los perfiles son públicos: la visibilidad solo decide a qué
// muros llega cada una, no quién puede verlas aquí.
export function obtenerRecomendacionesDeUsuario(
  nombreUsuario: string,
  limit = 20,
  offset = 0,
): Promise<Paginacion<RecomendacionResponse>> {
  return apiRequest<Paginacion<RecomendacionResponse>>(
    `/recomendaciones/usuario/${encodeURIComponent(nombreUsuario)}?limit=${limit}&offset=${offset}`,
  );
}

// GET /recomendaciones/usuario/{nombreUsuario}/recibidas — recomendaciones que
// el usuario recibió como destinatario: la vista principal de su perfil.
export function obtenerRecomendacionesRecibidas(
  nombreUsuario: string,
  limit = 20,
  offset = 0,
): Promise<Paginacion<RecomendacionResponse>> {
  return apiRequest<Paginacion<RecomendacionResponse>>(
    `/recomendaciones/usuario/${encodeURIComponent(nombreUsuario)}/recibidas?limit=${limit}&offset=${offset}`,
  );
}

// GET /recomendaciones/{id} — detalle de una recomendación.
export function obtenerRecomendacion(id: number): Promise<RecomendacionResponse> {
  return apiRequest<RecomendacionResponse>(`/recomendaciones/${id}`);
}

// POST /recomendaciones — publica una recomendación y devuelve su tarjeta.
export function crearRecomendacion(
  input: CrearRecomendacionInput,
): Promise<RecomendacionResponse> {
  return apiRequest<RecomendacionResponse>("/recomendaciones", {
    method: "POST",
    json: input,
  });
}

// PUT /recomendaciones/{id} — edita comentario y visibilidad de una propia.
export function actualizarRecomendacion(
  id: number,
  input: { comentario: string; visibilidad: Visibilidad },
): Promise<RecomendacionResponse> {
  return apiRequest<RecomendacionResponse>(`/recomendaciones/${id}`, {
    method: "PUT",
    json: input,
  });
}

// DELETE /recomendaciones/{id} — elimina (soft delete) una recomendación propia.
export function eliminarRecomendacion(id: number): Promise<void> {
  return apiRequest<void>(`/recomendaciones/${id}`, { method: "DELETE" });
}

// POST /recomendaciones/{id}/interes — marca "me interesa".
export function marcarInteres(id: number): Promise<InteresResponse> {
  return apiRequest<InteresResponse>(`/recomendaciones/${id}/interes`, {
    method: "POST",
  });
}

// DELETE /recomendaciones/{id}/interes — quita el "me interesa".
export function quitarInteres(id: number): Promise<InteresResponse> {
  return apiRequest<InteresResponse>(`/recomendaciones/${id}/interes`, {
    method: "DELETE",
  });
}

// GET /recomendaciones/{id}/comentarios — hilo en orden de conversación.
export function obtenerComentarios(
  id: number,
  limit = 20,
  offset = 0,
): Promise<Paginacion<ComentarioResponse>> {
  return apiRequest<Paginacion<ComentarioResponse>>(
    `/recomendaciones/${id}/comentarios?limit=${limit}&offset=${offset}`,
  );
}

// POST /recomendaciones/{id}/comentarios — comenta y devuelve el comentario.
export function comentar(id: number, contenido: string): Promise<ComentarioResponse> {
  return apiRequest<ComentarioResponse>(`/recomendaciones/${id}/comentarios`, {
    method: "POST",
    json: { contenido },
  });
}

// DELETE /recomendaciones/{id}/comentarios/{comentarioId} — borra uno propio.
export function eliminarComentario(id: number, comentarioId: number): Promise<void> {
  return apiRequest<void>(`/recomendaciones/${id}/comentarios/${comentarioId}`, {
    method: "DELETE",
  });
}

// POST /recomendaciones/{id}/vista — como destinatario, la marco como vista.
export function marcarVista(id: number): Promise<VistaResponse> {
  return apiRequest<VistaResponse>(`/recomendaciones/${id}/vista`, {
    method: "POST",
  });
}
