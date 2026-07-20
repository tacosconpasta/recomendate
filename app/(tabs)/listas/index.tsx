import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BuscadorContenidoModal, Modal, Popup } from "../../../components";
import { ApiError } from "../../../lib/api/client";
import {
  actualizarEstadoLista,
  agregarALista,
  eliminarDeLista,
  EntradaListaResponse,
  EstadoLista,
  obtenerLista,
} from "../../../lib/api/listas";
import { useContenidoTmdb } from "../../../lib/tmdb";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

// Tamaño de página de la lista (scroll infinito con hasMore).
const PAGE = 15;

// El estado de una entrada solo puede ser 'pendiente' o 'vista' (restricción
// de listas_usuarios); cada pestaña muestra uno de los dos.
const TABS: { valor: EstadoLista; etiqueta: string; icono: string }[] = [
  { valor: "pendiente", etiqueta: "Pendientes", icono: "time-outline" },
  { valor: "vista", etiqueta: "Vistas", icono: "checkmark-done-outline" },
];

// Tarjeta de una entrada de la lista. Sigue la plantilla visual de las
// tarjetas del muro: portada y título resueltos contra TMDB, acciones a la
// izquierda y la firma de quien la recomendó en gris y cursiva a la derecha.
function EntradaCard({
  entrada,
  onPress,
  onToggleEstado,
  onEliminar,
  onPressUsuario,
}: {
  entrada: EntradaListaResponse;
  onPress?: () => void;
  onToggleEstado: () => void;
  onEliminar: () => void;
  onPressUsuario: (nombreUsuario: string) => void;
}) {
  const contenido = useContenidoTmdb(entrada.tmdbId, entrada.tipo);

  const tipoLabel = entrada.tipo === "pelicula" ? "Película" : "Serie";
  const titulo = contenido?.titulo || tipoLabel;
  const pendiente = entrada.estado === "pendiente";

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && onPress ? styles.cardPressed : null]}
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
    >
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

          <View style={[styles.estadoChip, !pendiente && styles.estadoChipVista]}>
            <Ionicons
              name={pendiente ? "time-outline" : "checkmark-done-outline"}
              size={12}
              color={pendiente ? COLORS.MUTED_FOREGROUND : COLORS.SUCCESS}
            />
            <Text style={[styles.estadoChipText, !pendiente && styles.estadoChipTextVista]}>
              {pendiente ? "Pendiente" : "Vista"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.footer}>
        <Pressable
          style={styles.accion}
          onPress={onToggleEstado}
          hitSlop={8}
          accessibilityRole="button"
        >
          <Ionicons
            name={pendiente ? "checkmark-circle-outline" : "arrow-undo-outline"}
            size={18}
            color={COLORS.PRIMARY}
          />
          <Text style={styles.accionText}>
            {pendiente ? "Marcar vista" : "Volver a pendiente"}
          </Text>
        </Pressable>

        <Pressable onPress={onEliminar} hitSlop={8} accessibilityRole="button">
          <Ionicons name="trash-outline" size={17} color={COLORS.DESTRUCTIVE} />
        </Pressable>

        <View style={styles.espaciador} />

        {entrada.recomendadaPor && (
          <Pressable
            onPress={() => onPressUsuario(entrada.recomendadaPor!.nombreUsuario)}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Text style={styles.firma} numberOfLines={1}>
              - {entrada.recomendadaPor.nombre} {entrada.recomendadaPor.apellido}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

// Lista personal del usuario: lo pendiente por ver y lo ya visto. Las entradas
// llegan desde las recomendaciones (botón de guardar) o a mano con el "+".
export default function Listas() {
  const router = useRouter();

  const [tab, setTab] = useState<EstadoLista>("pendiente");
  const [entradas, setEntradas] = useState<EntradaListaResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const [modalAgregar, setModalAgregar] = useState(false);
  const [entradaAEliminar, setEntradaAEliminar] = useState<EntradaListaResponse | null>(null);

  const cargar = useCallback(async (destino: EstadoLista, refrescar = false) => {
    if (refrescar) setRefrescando(true);
    else setCargando(true);
    setErrorCarga(null);

    try {
      const pagina = await obtenerLista(destino, PAGE, 0);
      setEntradas(pagina.items);
      setHasMore(pagina.hasMore);
    } catch (e) {
      setErrorCarga(e instanceof ApiError ? e.message : "No se pudo cargar tu lista.");
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  // Recargar al volver a la pestaña: se pudo guardar algo desde el detalle de
  // una recomendación.
  useFocusEffect(
    useCallback(() => {
      cargar(tab);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cargar]),
  );

  const cambiarTab = (destino: EstadoLista) => {
    if (destino === tab) return;
    setTab(destino);
    setEntradas([]);
    cargar(destino);
  };

  const cargarMas = async () => {
    if (!hasMore || cargandoMas || cargando) return;

    setCargandoMas(true);
    try {
      const pagina = await obtenerLista(tab, PAGE, entradas.length);
      setEntradas((prev) => [...prev, ...pagina.items]);
      setHasMore(pagina.hasMore);
    } catch {
      // El scroll infinito reintenta al volver a llegar al final.
    } finally {
      setCargandoMas(false);
    }
  };

  // Cambiar el estado mueve la entrada a la otra pestaña: se quita de la
  // actual de inmediato y se revierte si el servidor falla.
  const alternarEstado = async (entrada: EntradaListaResponse) => {
    const nuevoEstado: EstadoLista = entrada.estado === "pendiente" ? "vista" : "pendiente";

    setEntradas((prev) =>
      prev.filter((e) => !(e.tmdbId === entrada.tmdbId && e.tipo === entrada.tipo)),
    );

    try {
      await actualizarEstadoLista(entrada.tipo, entrada.tmdbId, nuevoEstado);
    } catch (e) {
      setEntradas((prev) => [entrada, ...prev]);
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo cambiar el estado.");
    }
  };

  const eliminar = async () => {
    const objetivo = entradaAEliminar;
    if (!objetivo) return;

    setEntradaAEliminar(null);
    try {
      await eliminarDeLista(objetivo.tipo, objetivo.tmdbId);
      setEntradas((prev) =>
        prev.filter((e) => !(e.tmdbId === objetivo.tmdbId && e.tipo === objetivo.tipo)),
      );
    } catch (e) {
      setErrorAccion(e instanceof ApiError ? e.message : "No se pudo eliminar de la lista.");
    }
  };

  const agregar = async (tmdbId: number, tipo: EntradaListaResponse["tipo"]) => {
    setModalAgregar(false);
    try {
      const entrada = await agregarALista({ tmdbId, tipo });
      // Las entradas nuevas nacen pendientes; solo se insertan si es la
      // pestaña visible.
      if (tab === "pendiente") setEntradas((prev) => [entrada, ...prev]);
      setAviso("Agregado a tu lista.");
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setAviso("Ya está en tu lista.");
      else setErrorAccion(e instanceof ApiError ? e.message : "No se pudo agregar a la lista.");
    }
  };

  const renderVacio = () => {
    if (cargando) {
      return (
        <View style={styles.emptyState}>
          <ActivityIndicator color={COLORS.PRIMARY} />
        </View>
      );
    }

    if (errorCarga) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="cloud-offline-outline" size={44} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.emptyText}>{errorCarga}</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Ionicons
          name={tab === "pendiente" ? "bookmark-outline" : "checkmark-done-outline"}
          size={44}
          color={COLORS.MUTED_FOREGROUND}
        />
        <Text style={styles.emptyText}>
          {tab === "pendiente"
            ? "Todavía no tienes nada pendiente. Guarda contenidos desde las recomendaciones o con el botón +."
            : "Aún no has marcado nada como visto."}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <SafeAreaView style={styles.flex}>
        <FlatList
          data={entradas}
          keyExtractor={(item) => `${item.tipo}:${item.tmdbId}`}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refrescando}
              onRefresh={() => cargar(tab, true)}
              tintColor={COLORS.PRIMARY}
            />
          }
          onEndReached={cargarMas}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>Mis listas</Text>
                <Pressable
                  onPress={() => setModalAgregar(true)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Agregar contenido a la lista"
                >
                  <Ionicons name="add-circle-outline" size={28} color={COLORS.PRIMARY} />
                </Pressable>
              </View>

              <View style={styles.tabsRow}>
                {TABS.map((t) => {
                  const activa = tab === t.valor;
                  return (
                    <Pressable
                      key={t.valor}
                      style={[styles.tabBtn, activa && styles.tabBtnActiva]}
                      onPress={() => cambiarTab(t.valor)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: activa }}
                    >
                      <Ionicons
                        name={t.icono as any}
                        size={15}
                        color={activa ? COLORS.PRIMARY : COLORS.MUTED_FOREGROUND}
                      />
                      <Text style={[styles.tabText, activa && styles.tabTextActiva]}>
                        {t.etiqueta}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          }
          ListEmptyComponent={renderVacio()}
          ListFooterComponent={
            cargandoMas ? (
              <ActivityIndicator color={COLORS.PRIMARY} style={styles.footerLoader} />
            ) : null
          }
          renderItem={({ item }) => (
            <EntradaCard
              entrada={item}
              onPress={
                item.recomendacionOrigenId !== null
                  ? () => router.push(`/recomendacion/${item.recomendacionOrigenId}`)
                  : undefined
              }
              onToggleEstado={() => alternarEstado(item)}
              onEliminar={() => setEntradaAEliminar(item)}
              onPressUsuario={(nombreUsuario) => router.push(`/usuario/${nombreUsuario}`)}
            />
          )}
        />
      </SafeAreaView>

      {/* Búsqueda de contenido en TMDB (componente compartido con Crear) */}
      <BuscadorContenidoModal
        visible={modalAgregar}
        onClose={() => setModalAgregar(false)}
        onSelect={(contenido) => agregar(contenido.tmdbId, contenido.tipo)}
      />

      {/* Confirmación de borrado */}
      <Modal
        visible={entradaAEliminar !== null}
        title="¿Quitar de tu lista?"
        onClose={() => setEntradaAEliminar(null)}
        confirmText="Quitar"
        destructive
        onConfirm={eliminar}
      >
        <Text style={styles.modalText}>
          Podrás volver a agregarlo cuando quieras.
        </Text>
      </Modal>

      <Popup
        visible={aviso !== null}
        title="Listo"
        message={aviso ?? undefined}
        variant="success"
        autoHideMs={2000}
        onClose={() => setAviso(null)}
      />

      <Popup
        visible={errorAccion !== null}
        title="Atención"
        message={errorAccion ?? undefined}
        variant="error"
        onClose={() => setErrorAccion(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },

  flex: {
    flex: 1,
  },

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10,
    //Espacio para que el TabBar flotante no tape el contenido
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_10,
    flexGrow: 1,
  },

  headerBlock: {
    gap: spacingVariables.PADDING_15,
    marginBottom: spacingVariables.PADDING_5,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  tabsRow: {
    flexDirection: "row",
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_LG,
    padding: 3,
    gap: 3,
  },

  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: spacingVariables.PADDING_10,
    borderRadius: radiusVariables.RADIUS_MD,
  },

  tabBtnActiva: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  tabText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  tabTextActiva: {
    color: COLORS.PRIMARY,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacingVariables.PADDING_40,
    paddingVertical: spacingVariables.PADDING_60,
    gap: spacingVariables.PADDING_15,
  },

  emptyText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
  },

  footerLoader: {
    marginTop: spacingVariables.PADDING_10,
  },

  modalText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  /* Tarjeta (plantilla visual de las tarjetas del muro) */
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

  estadoChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    backgroundColor: COLORS.MUTED,
    borderRadius: radiusVariables.RADIUS_FULL,
    paddingHorizontal: spacingVariables.PADDING_10,
    paddingVertical: 4,
    marginTop: spacingVariables.PADDING_10,
  },

  estadoChipVista: {
    backgroundColor: "rgba(22, 163, 74, 0.1)",
  },

  estadoChipText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  estadoChipTextVista: {
    color: COLORS.SUCCESS,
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
    color: COLORS.PRIMARY,
  },

  espaciador: {
    flex: 1,
  },

  //Firma de quien recomendó, igual que en las tarjetas del muro
  firma: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    fontStyle: "italic",
    color: COLORS.MUTED_FOREGROUND,
    maxWidth: 140,
  },
});
