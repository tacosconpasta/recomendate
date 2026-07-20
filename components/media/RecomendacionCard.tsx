import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { RecomendacionResponse } from "../../lib/api/recomendaciones";
import { useContenidoTmdb } from "../../lib/tmdb";
import { COLORS } from "../../styles/variables/colors";
import { fontFamilies } from "../../styles/variables/fonts";
import { fontSizes } from "../../styles/variables/fontSize";
import { radiusVariables } from "../../styles/variables/radius";
import { spacingVariables } from "../../styles/variables/spacing";
import ProfilePicture from "./ProfilePicture";

export type RecomendacionCardProps = {
  recomendacion: RecomendacionResponse;
  //Abrir el detalle de la recomendación (comentarios e interacciones)
  onPress?: () => void;
  //Navegar al perfil de un usuario (destinatario tocado o firma del autor)
  onPressUsuario?: (nombreUsuario: string) => void;
  //Alternar "me interesa"; el estado y contador vienen en la recomendación
  onToggleInteres?: () => void;
  //Ocultar la firma del autor cuando la pantalla ya lo da por contexto
  mostrarFirma?: boolean;
  //En la vista ampliada (sin onPress), tocar la tarjeta alterna entre el
  //comentario recortado y el texto completo
  expandible?: boolean;
};

//Líneas visibles del comentario cuando está recortado
const LINEAS_COMENTARIO = 3;

//A partir de esta longitud se asume que el comentario puede quedar recortado
//y se muestra el indicio de "Ver más"
const UMBRAL_VER_MAS = 120;

// Cantidad máxima de avatares de destinatarios apilados en el encabezado.
const MAX_AVATARES = 3;

// Fecha corta para el encabezado de la tarjeta (p. ej. "15 jul").
function formatearFecha(iso: string): string {
  const fecha = new Date(iso);
  return fecha.toLocaleDateString("es", { day: "numeric", month: "short" });
}

// Tarjeta de una recomendación. Los protagonistas son los destinatarios: sus
// avatares y nombres encabezan la tarjeta ("Para ti y María"); quien recomienda
// queda como una firma discreta en gris y cursiva abajo a la derecha, en la
// esquina opuesta a los botones de interacción. La portada y el título se
// resuelven en el cliente a partir del par tmdbId/tipo contra TMDB.
export default function RecomendacionCard({
  recomendacion,
  onPress,
  onPressUsuario,
  onToggleInteres,
  mostrarFirma = true,
  expandible = false,
}: RecomendacionCardProps) {
  const contenido = useContenidoTmdb(recomendacion.tmdbId, recomendacion.tipo);
  const [expandido, setExpandido] = useState(false);

  // El tap de la tarjeta abre el detalle cuando hay onPress; en la vista
  // ampliada (expandible) alterna el largo del comentario.
  const manejarPress = onPress ?? (expandible ? () => setExpandido((v) => !v) : undefined);

  const puedeExpandir =
    expandible && recomendacion.comentario.length > UMBRAL_VER_MAS;

  const tipoLabel = recomendacion.tipo === "pelicula" ? "Película" : "Serie";
  const titulo = contenido?.titulo || tipoLabel;

  const destinatarios = recomendacion.destinatarios;
  const incluidoYo = destinatarios.some((d) => d.esMio);
  const nombresOtros = destinatarios.filter((d) => !d.esMio).map((d) => d.nombre);

  // "Para ti", "Para ti y María", "Para María, Diego y 2 más"...
  const partes = [...(incluidoYo ? ["ti"] : []), ...nombresOtros];
  let etiqueta: string;
  if (partes.length === 0) etiqueta = "Para todo su círculo";
  else if (partes.length === 1) etiqueta = `Para ${partes[0]}`;
  else if (partes.length === 2) etiqueta = `Para ${partes[0]} y ${partes[1]}`;
  else etiqueta = `Para ${partes[0]}, ${partes[1]} y ${partes.length - 2} más`;

  // Con un único destinatario, tocar el encabezado lleva a su perfil.
  const destinoUnico = destinatarios.length === 1 ? destinatarios[0] : null;

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && manejarPress ? styles.cardPressed : null]}
      onPress={manejarPress}
      disabled={!manejarPress}
      accessibilityRole="button"
    >
      <View style={styles.header}>
        <Pressable
          style={styles.destinatariosRow}
          onPress={
            destinoUnico && onPressUsuario
              ? () => onPressUsuario(destinoUnico.nombreUsuario)
              : undefined
          }
          disabled={!destinoUnico || !onPressUsuario}
          accessibilityRole="button"
        >
          {destinatarios.length > 0 ? (
            <View style={styles.avatares}>
              {destinatarios.slice(0, MAX_AVATARES).map((destinatario, indice) => (
                <View
                  key={destinatario.id}
                  style={[styles.avatarBorde, indice > 0 && styles.avatarApilado]}
                >
                  <ProfilePicture
                    uri={destinatario.fotoPerfilUrl}
                    name={`${destinatario.nombre} ${destinatario.apellido}`}
                    size={36}
                  />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.circuloIcono}>
              <Ionicons name="people-outline" size={18} color={COLORS.MUTED_FOREGROUND} />
            </View>
          )}

          <View style={styles.headerInfo}>
            <View style={styles.etiquetaRow}>
              {incluidoYo && (
                <Ionicons name="gift-outline" size={14} color={COLORS.PRIMARY} />
              )}
              <Text style={styles.etiqueta} numberOfLines={1}>{etiqueta}</Text>
            </View>
            <Text style={styles.fecha}>{formatearFecha(recomendacion.createdAt)}</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.body}>
        {contenido?.posterUrl ? (
          <Image source={{ uri: contenido.posterUrl }} style={styles.poster} />
        ) : (
          <View style={[styles.poster, styles.posterPlaceholder]}>
            <Ionicons name="film-outline" size={24} color={COLORS.MUTED_FOREGROUND} />
          </View>
        )}

        <View style={styles.info}>
          <Text style={styles.titulo} numberOfLines={2}>{titulo}</Text>
          <Text style={styles.tipo}>
            {tipoLabel}
            {contenido?.anio ? ` · ${contenido.anio}` : ""}
          </Text>
          <Text
            style={styles.comentario}
            numberOfLines={expandido ? undefined : LINEAS_COMENTARIO}
          >
            {recomendacion.comentario}
          </Text>
          {puedeExpandir && (
            <Text style={styles.verMas}>{expandido ? "Ver menos" : "Ver más"}</Text>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={styles.accion}
          onPress={onToggleInteres}
          disabled={!onToggleInteres}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityState={{ selected: recomendacion.meInteresa }}
        >
          <Ionicons
            name={recomendacion.meInteresa ? "heart" : "heart-outline"}
            size={18}
            color={recomendacion.meInteresa ? COLORS.DESTRUCTIVE : COLORS.MUTED_FOREGROUND}
          />
          <Text style={styles.accionText}>{recomendacion.interesesCount}</Text>
        </Pressable>

        <View style={styles.accion}>
          <Ionicons name="chatbubble-outline" size={17} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.accionText}>{recomendacion.comentariosCount}</Text>
        </View>

        <View style={styles.espaciador} />

        {mostrarFirma && (
          <Pressable
            onPress={
              onPressUsuario
                ? () => onPressUsuario(recomendacion.autor.nombreUsuario)
                : undefined
            }
            disabled={!onPressUsuario}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.firma} numberOfLines={1}>
              - {recomendacion.autor.nombre} {recomendacion.autor.apellido}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: spacingVariables.PADDING_15,
    gap: spacingVariables.PADDING_10,
  },

  cardPressed: {
    backgroundColor: COLORS.MUTED,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  destinatariosRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
  },

  avatares: {
    flexDirection: "row",
    alignItems: "center",
  },

  //Borde del color del fondo para separar los avatares apilados entre sí
  avatarBorde: {
    borderWidth: 2,
    borderColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_FULL,
  },

  avatarApilado: {
    marginLeft: -12,
  },

  circuloIcono: {
    width: 36,
    height: 36,
    borderRadius: radiusVariables.RADIUS_FULL,
    backgroundColor: COLORS.MUTED,
    alignItems: "center",
    justifyContent: "center",
  },

  headerInfo: {
    flex: 1,
  },

  etiquetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  etiqueta: {
    flexShrink: 1,
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  fecha: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 1,
  },

  body: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_15,
  },

  poster: {
    width: 70,
    height: 105,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },

  posterPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },

  info: {
    flex: 1,
  },

  titulo: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  tipo: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.MUTED_FOREGROUND,
    textTransform: "uppercase",
    marginTop: 2,
  },

  comentario: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    marginTop: spacingVariables.PADDING_5,
    lineHeight: 20,
  },

  verMas: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 4,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_20,
  },

  accion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  accionText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  espaciador: {
    flex: 1,
  },

  //Firma discreta de quien recomienda: gris opaco y cursiva para no opacar a
  //los destinatarios, que son los protagonistas de la tarjeta
  firma: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    fontStyle: "italic",
    color: COLORS.MUTED_FOREGROUND,
    maxWidth: 160,
  },
});
