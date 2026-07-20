import { TipoContenido } from "../tmdb";
import { apiRequest } from "./client";
import { Paginacion, UsuarioResumen } from "./profile";

// Modelos de respuesta del ListaController (JSON en camelCase). Espejan los
// Responses del backend para renderizar sin transformaciones.

export type EstadoLista = "pendiente" | "vista";

export interface EntradaListaResponse {
  tmdbId:     number;
  tipo:       TipoContenido;
  estado:     EstadoLista;
  agregadoAt: string;
  vistoAt:    string | null;
  // Recomendación que originó la entrada, solo si sigue disponible; permite
  // abrir su detalle desde la tarjeta. Null cuando se agregó a mano.
  recomendacionOrigenId: number | null;
  recomendadaPor:        UsuarioResumen | null;
}

export interface AgregarEntradaInput {
  tmdbId: number;
  tipo:   TipoContenido;
  recomendacionOrigenId?: number;
}

// GET /listas — la lista personal, opcionalmente filtrada por estado.
export function obtenerLista(
  estado?: EstadoLista,
  limit = 20,
  offset = 0,
): Promise<Paginacion<EntradaListaResponse>> {
  const filtro = estado ? `estado=${estado}&` : "";
  return apiRequest<Paginacion<EntradaListaResponse>>(
    `/listas?${filtro}limit=${limit}&offset=${offset}`,
  );
}

// POST /listas — agrega un contenido en estado 'pendiente'. Responde 409 si
// ya estaba en la lista.
export function agregarALista(input: AgregarEntradaInput): Promise<EntradaListaResponse> {
  return apiRequest<EntradaListaResponse>("/listas", { method: "POST", json: input });
}

// PUT /listas/{tipo}/{tmdbId}/estado — alterna pendiente/vista; el servidor
// administra la fecha de visto junto con el estado.
export function actualizarEstadoLista(
  tipo: TipoContenido,
  tmdbId: number,
  estado: EstadoLista,
): Promise<EntradaListaResponse> {
  return apiRequest<EntradaListaResponse>(`/listas/${tipo}/${tmdbId}/estado`, {
    method: "PUT",
    json: { estado },
  });
}

// DELETE /listas/{tipo}/{tmdbId} — quita un contenido de la lista.
export function eliminarDeLista(tipo: TipoContenido, tmdbId: number): Promise<void> {
  return apiRequest<void>(`/listas/${tipo}/${tmdbId}`, { method: "DELETE" });
}
