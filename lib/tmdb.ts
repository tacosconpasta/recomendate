import { useEffect, useState } from "react";
import { TMDB_API_KEY } from "../config/tmdb";

// Cliente de The Movie Database para el frontend. La API de Recomendate nunca
// devuelve metadatos de TMDB: expone el par (tmdbId, tipo) y es el cliente
// quien resuelve título, portada y año contra TMDB.

export type TipoContenido = "pelicula" | "serie";

export interface ContenidoTmdb {
  tmdbId:    number;
  tipo:      TipoContenido;
  titulo:    string;
  posterUrl: string | null;
  anio:      string | null;
}

const BASE_URL = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w342";

// TMDB usa colecciones separadas por tipo: /movie y /tv.
const COLECCION: Record<TipoContenido, string> = {
  pelicula: "movie",
  serie:    "tv",
};

export const isTmdbConfigured = TMDB_API_KEY !== "";

// El token de lectura v4 (JWT, empieza con "eyJ") va como Bearer; el API key
// v3 va como query param.
const esTokenV4 = TMDB_API_KEY.startsWith("eyJ");

async function tmdbFetch(path: string, params: Record<string, string>): Promise<any | null> {
  if (!isTmdbConfigured) return null;

  const query = new URLSearchParams({ language: "es-ES", ...params });
  if (!esTokenV4) query.set("api_key", TMDB_API_KEY);

  try {
    const response = await fetch(`${BASE_URL}${path}?${query.toString()}`, {
      headers: esTokenV4 ? { Authorization: `Bearer ${TMDB_API_KEY}` } : undefined,
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

function mapearContenido(raw: any, tipo: TipoContenido): ContenidoTmdb {
  const fecha: string | undefined = tipo === "pelicula" ? raw.release_date : raw.first_air_date;

  return {
    tmdbId:    raw.id,
    tipo,
    titulo:    (tipo === "pelicula" ? raw.title : raw.name) ?? "",
    posterUrl: raw.poster_path ? `${POSTER_BASE}${raw.poster_path}` : null,
    anio:      fecha ? fecha.slice(0, 4) : null,
  };
}

// Cache en memoria por (tipo, tmdbId). Se guarda la promesa para deduplicar
// peticiones concurrentes del mismo contenido (varias tarjetas en un feed).
const cache = new Map<string, Promise<ContenidoTmdb | null>>();

// Resuelve un contenido puntual. Devuelve null si TMDB no está configurado,
// el contenido no existe o la petición falla; la UI muestra su fallback.
export function obtenerContenido(
  tmdbId: number,
  tipo: TipoContenido,
): Promise<ContenidoTmdb | null> {
  const clave = `${tipo}:${tmdbId}`;

  let promesa = cache.get(clave);
  if (!promesa) {
    promesa = tmdbFetch(`/${COLECCION[tipo]}/${tmdbId}`, {}).then((raw) =>
      raw ? mapearContenido(raw, tipo) : null,
    );
    cache.set(clave, promesa);
  }

  return promesa;
}

// Busca películas y series con /search/multi, que devuelve el media_type de
// cada resultado; de ahí sale el tipo, nunca lo escribe el usuario.
export async function buscarContenido(query: string): Promise<ContenidoTmdb[]> {
  const data = await tmdbFetch("/search/multi", { query, include_adult: "false" });
  if (!data?.results) return [];

  return (data.results as any[])
    .filter((r) => r.media_type === "movie" || r.media_type === "tv")
    .map((r) => mapearContenido(r, r.media_type === "movie" ? "pelicula" : "serie"));
}

// Hook para renderizar un contenido en una tarjeta: resuelve título y portada
// una vez montada y comparte el cache del módulo entre tarjetas.
export function useContenidoTmdb(tmdbId: number, tipo: TipoContenido): ContenidoTmdb | null {
  const [contenido, setContenido] = useState<ContenidoTmdb | null>(null);

  useEffect(() => {
    let activo = true;

    obtenerContenido(tmdbId, tipo).then((c) => {
      if (activo) setContenido(c);
    });

    return () => {
      activo = false;
    };
  }, [tmdbId, tipo]);

  return contenido;
}
