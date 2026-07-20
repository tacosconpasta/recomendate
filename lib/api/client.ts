import { API_BASE_URL } from "../../config/api";
import { supabase } from "../supabase";

// Error de una petición al backend. Lleva el status HTTP y un mensaje ya listo
// para mostrar al usuario (extraído del cuerpo de la respuesta).
export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type RequestOptions = {
  method?: string;
  // Cuerpo JSON: se serializa y se envía con Content-Type application/json.
  json?: unknown;
  // Cuerpo multipart: se envía tal cual (React Native fija el boundary).
  form?: FormData;
};

// Devuelve el access token de la sesión vigente. supabase-js lo refresca
// automáticamente, de modo que cada petición usa uno válido.
export async function getAuthToken(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

// Adjunta el token como header Authorization cuando hay sesión.
async function authHeader(): Promise<Record<string, string>> {
  const token = await getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Traduce el cuerpo (texto) de una respuesta de error a un mensaje legible. El
// backend devuelve texto plano, ProblemDetails o el diccionario de ModelState.
export function parsearMensajeError(text: string, status: number): string {
  if (!text) return `Error ${status}.`;

  try {
    const json = JSON.parse(text);

    if (typeof json === "string") return json;
    if (json.detail) return json.detail;

    // ModelState: { errors: { Campo: ["mensaje", ...] } }
    if (json.errors && typeof json.errors === "object") {
      const primero = Object.values(json.errors)[0];
      if (Array.isArray(primero) && primero.length > 0) return String(primero[0]);
    }

    if (json.title) return json.title;
    return text;
  } catch {
    // Respuesta de texto plano (p. ej. "El nombre de usuario ya está en uso.").
    return text;
  }
}

async function extraerMensajeError(response: Response): Promise<string> {
  return parsearMensajeError(await response.text(), response.status);
}

// Ejecuta una petición autenticada contra RecomendateAPI y devuelve el JSON ya
// tipado. Lanza ApiError si la configuración falta o la respuesta no es exitosa.
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (API_BASE_URL === "") {
    throw new ApiError("La URL del servidor no está configurada.", 0);
  }

  const headers: Record<string, string> = { ...(await authHeader()) };
  let body: BodyInit | undefined;

  if (options.json !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.json);
  } else if (options.form !== undefined) {
    body = options.form;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body,
  });

  if (!response.ok) {
    throw new ApiError(await extraerMensajeError(response), response.status);
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
