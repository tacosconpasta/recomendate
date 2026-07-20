import { MaterialIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, ProfilePicture, RadioGroup } from "../../../components";
import {
  CIRCLE_USERS,
  MOCK_MOVIES,
  type Movie,
} from "../../../lib/mockData";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

const PRIVACY_OPTIONS = [
  { label: "Público", value: "publico" },
  { label: "Solo mi círculo", value: "circulo" },
  { label: "Privado", value: "privado" },
];

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <Text style={styles.stars}>
      {"★".repeat(filled)}
      <Text style={styles.starsEmpty}>{"★".repeat(5 - filled)}</Text>
    </Text>
  );
}

function SelectedMovieCard({
  movie,
  onClear,
}: {
  movie: Movie;
  onClear: () => void;
}) {
  return (
    <View style={styles.selectedCard}>
      <View style={styles.selectedPosterWrap}>
        <Image
          source={{ uri: movie.posterUrl }}
          style={styles.selectedPoster}
          resizeMode="cover"
        />
      </View>
      <View style={styles.selectedInfo}>
        <Text style={styles.selectedTitle}>{movie.title}</Text>
        <Text style={styles.selectedMeta}>
          {movie.year} · {movie.genres.join(", ")}
        </Text>
        <Text style={styles.selectedDuration}>{movie.duration}</Text>
        <Stars rating={movie.rating} />
      </View>
      <Pressable
        onPress={onClear}
        style={styles.clearBtn}
        accessibilityRole="button"
        accessibilityLabel="Quitar película seleccionada"
        hitSlop={8}
      >
        <MaterialIcons name="close" size={18} color={COLORS.MUTED_FOREGROUND} />
      </Pressable>
    </View>
  );
}

function MovieSearchResult({
  movie,
  onSelect,
}: {
  movie: Movie;
  onSelect: (m: Movie) => void;
}) {
  return (
    <Pressable
      onPress={() => onSelect(movie)}
      style={({ pressed }) => [styles.resultItem, pressed && styles.resultItemPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Seleccionar ${movie.title}`}
    >
      <View style={styles.resultPosterWrap}>
        <Image
          source={{ uri: movie.posterUrl }}
          style={styles.resultPoster}
          resizeMode="cover"
        />
      </View>
      <View style={styles.resultInfo}>
        <Text style={styles.resultTitle} numberOfLines={1}>
          {movie.title}
        </Text>
        <Text style={styles.resultMeta}>
          {movie.year} · {movie.genres[0]}
        </Text>
      </View>
      <MaterialIcons name="chevron-right" size={20} color={COLORS.MUTED_FOREGROUND} />
    </Pressable>
  );
}

export default function Crear() {
  const [movieQuery, setMovieQuery] = useState("");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [selectedRecipients, setSelectedRecipients] = useState<Set<string>>(new Set());
  const [comentario, setComentario] = useState("");
  const [privacidad, setPrivacidad] = useState<string | null>("circulo");
  const [commentFocused, setCommentFocused] = useState(false);

  const searchResults = useMemo(() => {
    if (!movieQuery.trim() || selectedMovie) return [];
    const q = movieQuery.toLowerCase();
    return MOCK_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)),
    ).slice(0, 5);
  }, [movieQuery, selectedMovie]);

  const toggleRecipient = (id: string) => {
    setSelectedRecipients((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectMovie = (movie: Movie) => {
    setSelectedMovie(movie);
    setMovieQuery("");
  };

  const handleClearMovie = () => {
    setSelectedMovie(null);
    setMovieQuery("");
  };

  const canPublish =
    selectedMovie !== null && comentario.trim().length > 0;

  const handlePublish = () => {
    // TODO: connect to API
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>Nueva recomendación</Text>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Sección: Película o serie ─────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>¿Qué recomiendas?</Text>

            {selectedMovie ? (
              <SelectedMovieCard
                movie={selectedMovie}
                onClear={handleClearMovie}
              />
            ) : (
              <View>
                <View style={styles.searchContainer}>
                  <MaterialIcons
                    name="search"
                    size={18}
                    color={COLORS.MUTED_FOREGROUND}
                    style={styles.searchIcon}
                  />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Buscar película o serie..."
                    placeholderTextColor={COLORS.PLACEHOLDER}
                    value={movieQuery}
                    onChangeText={setMovieQuery}
                    returnKeyType="search"
                    autoCorrect={false}
                  />
                  {movieQuery.length > 0 && (
                    <Pressable
                      onPress={() => setMovieQuery("")}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel="Limpiar búsqueda"
                    >
                      <MaterialIcons
                        name="close"
                        size={16}
                        color={COLORS.MUTED_FOREGROUND}
                      />
                    </Pressable>
                  )}
                </View>

                {searchResults.length > 0 && (
                  <View style={styles.resultsDropdown}>
                    {searchResults.map((movie, i) => (
                      <React.Fragment key={movie.id}>
                        <MovieSearchResult
                          movie={movie}
                          onSelect={handleSelectMovie}
                        />
                        {i < searchResults.length - 1 && (
                          <View style={styles.resultDivider} />
                        )}
                      </React.Fragment>
                    ))}
                  </View>
                )}

                {movieQuery.length === 0 && (
                  <Text style={styles.searchHint}>
                    Escribe el nombre de una película o serie para buscarla
                  </Text>
                )}

                {movieQuery.length > 0 && searchResults.length === 0 && (
                  <Text style={styles.searchHint}>
                    Sin resultados para "{movieQuery}"
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* ── Sección: Destinatarios ────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>
              ¿A quién?{" "}
              <Text style={styles.sectionLabelOptional}>(opcional)</Text>
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.recipientsRow}
            >
              {CIRCLE_USERS.map((user) => {
                const isSelected = selectedRecipients.has(user.id);
                return (
                  <Pressable
                    key={user.id}
                    onPress={() => toggleRecipient(user.id)}
                    style={[
                      styles.recipientChip,
                      isSelected && styles.recipientChipActive,
                    ]}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected }}
                    accessibilityLabel={user.name}
                  >
                    <ProfilePicture name={user.name} size={28} />
                    <Text
                      style={[
                        styles.chipLabel,
                        isSelected && styles.chipLabelActive,
                      ]}
                    >
                      {user.name.split(" ")[0]}
                    </Text>
                    {isSelected && (
                      <MaterialIcons
                        name="check-circle"
                        size={14}
                        color={COLORS.PRIMARY}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {/* ── Sección: Comentario ───────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>¿Por qué la recomiendas?</Text>
            <View
              style={[
                styles.commentBox,
                commentFocused && styles.commentBoxFocused,
              ]}
            >
              <TextInput
                style={styles.commentInput}
                placeholder="Cuéntale a tu círculo qué hace especial esta película..."
                placeholderTextColor={COLORS.PLACEHOLDER}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                value={comentario}
                onChangeText={setComentario}
                onFocus={() => setCommentFocused(true)}
                onBlur={() => setCommentFocused(false)}
              />
            </View>
            <Text style={styles.charCount}>
              {comentario.length} / 300
            </Text>
          </View>

          {/* ── Sección: Privacidad ───────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Privacidad</Text>
            <RadioGroup
              options={PRIVACY_OPTIONS}
              value={privacidad}
              onChange={setPrivacidad}
              direction="horizontal"
            />
          </View>

          {/* ── Publicar ─────────────────────────────────────────────── */}
          <Button
            text="Publicar recomendación"
            disabled={!canPublish}
            onPress={handlePublish}
          />

          {!canPublish && (
            <Text style={styles.publishHint}>
              {!selectedMovie
                ? "Selecciona una película para continuar"
                : "Añade un comentario para publicar"}
            </Text>
          )}
        </ScrollView>
      </SafeAreaView>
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

  pageHeader: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10 + 2,
    paddingBottom: spacingVariables.PADDING_10 + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  pageTitle: {
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  content: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_30,
  },

  section: {
    gap: spacingVariables.PADDING_10 + 2,
  },

  sectionLabel: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  sectionLabelOptional: {
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textTransform: "none",
    letterSpacing: 0,
    fontSize: fontSizes.FONT_SIZE_12,
  },

  // ── Movie search ─────────────────────────────────────────────────────────
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_MD,
    backgroundColor: COLORS.CARD,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10 + 2,
    gap: spacingVariables.PADDING_10,
  },

  searchIcon: {
    flexShrink: 0,
  },

  searchInput: {
    flex: 1,
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    padding: 0,
  },

  resultsDropdown: {
    marginTop: spacingVariables.PADDING_5,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_MD,
    backgroundColor: COLORS.CARD,
    overflow: "hidden",
  },

  resultItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
    paddingVertical: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_15,
  },

  resultItemPressed: {
    backgroundColor: COLORS.SECONDARY,
  },

  resultPosterWrap: {
    borderRadius: radiusVariables.RADIUS_SM,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  resultPoster: {
    width: 38,
    height: 57,
  },

  resultInfo: {
    flex: 1,
  },

  resultTitle: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  resultMeta: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  resultDivider: {
    height: 1,
    backgroundColor: COLORS.BORDER,
    marginHorizontal: spacingVariables.PADDING_15,
  },

  searchHint: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: spacingVariables.PADDING_5,
  },

  // ── Selected movie card ──────────────────────────────────────────────────
  selectedCard: {
    flexDirection: "row",
    backgroundColor: COLORS.CARD,
    borderRadius: radiusVariables.RADIUS_MD,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
    padding: spacingVariables.PADDING_10 + 2,
    gap: spacingVariables.PADDING_10 + 2,
    alignItems: "flex-start",
  },

  selectedPosterWrap: {
    borderRadius: radiusVariables.RADIUS_SM,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    flexShrink: 0,
  },

  selectedPoster: {
    width: 56,
    height: 84,
  },

  selectedInfo: {
    flex: 1,
    gap: 4,
    paddingTop: 2,
  },

  selectedTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  selectedMeta: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  selectedDuration: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  stars: {
    fontSize: fontSizes.FONT_SIZE_14,
    color: COLORS.PRIMARY,
    letterSpacing: 1,
  },

  starsEmpty: {
    color: COLORS.BORDER,
  },

  clearBtn: {
    padding: 4,
  },

  // ── Recipients ───────────────────────────────────────────────────────────
  recipientsRow: {
    gap: spacingVariables.PADDING_10,
    paddingVertical: 2,
  },

  recipientChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: radiusVariables.RADIUS_FULL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    backgroundColor: COLORS.CARD,
  },

  recipientChipActive: {
    borderColor: COLORS.PRIMARY,
    backgroundColor: "rgba(212, 131, 30, 0.10)",
  },

  chipLabel: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  chipLabelActive: {
    color: COLORS.FOREGROUND,
  },

  // ── Comment ──────────────────────────────────────────────────────────────
  commentBox: {
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    borderRadius: radiusVariables.RADIUS_MD,
    backgroundColor: COLORS.CARD,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingVertical: spacingVariables.PADDING_10 + 2,
  },

  commentBoxFocused: {
    borderColor: COLORS.RING,
  },

  commentInput: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.FOREGROUND,
    minHeight: 110,
    lineHeight: 22,
  },

  charCount: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "right",
    marginTop: -6,
  },

  // ── Publish ──────────────────────────────────────────────────────────────
  publishHint: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
    marginTop: -spacingVariables.PADDING_20,
  },
});
