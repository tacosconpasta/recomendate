import { apiRequest } from "./client";
import { Paginacion, UsuarioResumen } from "./profile";

// Modelos de respuesta del NotificationController (JSON en camelCase).
// Espejan los Responses del backend para renderizar sin transformaciones.

export type TipoNotificacion =
  | "nuevo_seguidor"
  | "recomendacion_recibida"
  | "comentario_nuevo"
  | "interes_nuevo";

export interface NotificacionResponse {
  id:      number;
  tipo:    TipoNotificacion;
  mensaje: string;
  // Quien generó la notificación; null si su cuenta ya no existe.
  actor:   UsuarioResumen | null;
  // Recomendación asociada, solo si sigue disponible (destino al tocar).
  recomendacionId: number | null;
  // Null mientras la notificación no se haya leído.
  leidaAt:   string | null;
  createdAt: string;
}

export interface NoLeidasResponse {
  noLeidasCount: number;
}

// GET /notificaciones — bandeja paginada, de la más reciente a la más antigua.
export function obtenerNotificaciones(
  limit = 20,
  offset = 0,
): Promise<Paginacion<NotificacionResponse>> {
  return apiRequest<Paginacion<NotificacionResponse>>(
    `/notificaciones?limit=${limit}&offset=${offset}`,
  );
}

// GET /notificaciones/no-leidas — contador para el badge de la campanita.
export function contarNoLeidas(): Promise<NoLeidasResponse> {
  return apiRequest<NoLeidasResponse>("/notificaciones/no-leidas");
}

// PUT /notificaciones/{id}/leida — marca una notificación como leída.
export function marcarLeida(id: number): Promise<void> {
  return apiRequest<void>(`/notificaciones/${id}/leida`, { method: "PUT" });
}

// PUT /notificaciones/leidas — marca todas las pendientes como leídas.
export function marcarTodasLeidas(): Promise<void> {
  return apiRequest<void>("/notificaciones/leidas", { method: "PUT" });
}
