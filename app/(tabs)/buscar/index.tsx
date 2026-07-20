import { MaterialIcons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  Dimensions,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProfilePicture, SearchBar } from "../../../components";
import {
  MOCK_MOVIES,
  SEARCH_USERS,
  type CircleUser,
  type Movie,
} from "../../../lib/mockData";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

type SearchMode = "peliculas" | "personas";

const SCREEN_WIDTH = Dimensions.get("window").width;
const H_PAD = spacingVariables.PADDING_20;
const COL_GAP = spacingVariables.PADDING_10;
const CARD_WIDTH = (SCREEN_WIDTH - H_PAD * 2 - COL_GAP) / 2;
const POSTER_HEIGHT = CARD_WIDTH * 1.5;

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <Text style={styles.stars}>
      {"★".repeat(filled)}
      <Text style={styles.starsEmpty}>{"★".repeat(5 - filled)}</Text>
    </Text>
  );
}

function MovieGridCard({ movie }: { movie: Movie }) {
  return (
    <View style={[styles.gridCard, { width: CARD_WIDTH }]}>
      <View style={styles.gridPosterWrap}>
        <Image
          source={{ uri: movie.posterUrl }}
          style={[styles.gridPoster, { height: POSTER_HEIGHT }]}
          resizeMode="cover"
        />
        <View style={styles.ratingBadge}>
          <Text style={styles.ratingBadgeText}>★ {movie.rating}</Text>
        </View>
      </View>
      <Text style={styles.gridTitle} numberOfLines={2}>
        {movie.title}
      </Text>
      <Text style={styles.gridMeta}>
        {movie.year} · {movie.genres[0]}
      </Text>
    </View>
  );
}

function PersonCard({
  user,
  onAdd,
}: {
  user: CircleUser;
  onAdd: (id: string) => void;
}) {
  return (
    <View style={styles.personCard}>
      <ProfilePicture name={user.name} size={46} />
      <View style={styles.personInfo}>
        <Text style={styles.personName}>{user.name}</Text>
        <Text style={styles.personUsername}>@{user.username}</Text>
        {user.mutualFriends > 0 && (
          <Text style={styles.personMutual}>
            {user.mutualFriends} amigo{user.mutualFriends !== 1 ? "s" : ""} en común
          </Text>
        )}
      </View>
      {user.inCircle ? (
        <View style={styles.inCircleBadge}>
          <MaterialIcons name="check" size={14} color={COLORS.SUCCESS} />
          <Text style={styles.inCircleText}>En tu círculo</Text>
        </View>
      ) : (
        <Pressable
          onPress={() => onAdd(user.id)}
          style={styles.addBtn}
          accessibilityRole="button"
          accessibilityLabel={`Agregar a ${user.name}`}
        >
          <MaterialIcons name="person-add" size={16} color={COLORS.PRIMARY} />
          <Text style={styles.addBtnText}>Agregar</Text>
        </Pressable>
      )}
    </View>
  );
}

export default function Buscar() {
  const [mode, setMode] = useState<SearchMode>("peliculas");
  const [query, setQuery] = useState("");
  const [addedIds, setAddedIds] = useState<Set<string>>(new Set());

  const filteredMovies = useMemo(() => {
    if (!query.trim()) return MOCK_MOVIES;
    const q = query.toLowerCase();
    return MOCK_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)) ||
        String(m.year).includes(q),
    );
  }, [query]);

  const filteredPeople = useMemo(() => {
    if (!query.trim()) return SEARCH_USERS;
    const q = query.toLowerCase();
    return SEARCH_USERS.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q),
    );
  }, [query]);

  const handleAdd = (id: string) => {
    setAddedIds((prev) => new Set(prev).add(id));
  };

  const movieRows: Movie[][] = [];
  for (let i = 0; i < filteredMovies.length; i += 2) {
    movieRows.push(filteredMovies.slice(i, i + 2));
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.stickyTop}>
          <Text style={styles.title}>Buscar</Text>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            placeholder={
              mode === "peliculas"
                ? "Películas, series, géneros..."
                : "Nombre o @usuario..."
            }
          />

          <View style={styles.tabRow}>
            <Pressable
              onPress={() => setMode("peliculas")}
              style={[styles.tabBtn, mode === "peliculas" && styles.tabBtnActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === "peliculas" }}
            >
              <MaterialIcons
                name="movie"
                size={16}
                color={mode === "peliculas" ? COLORS.PRIMARY_FOREGROUND : COLORS.MUTED_FOREGROUND}
              />
              <Text
                style={[
                  styles.tabLabel,
                  mode === "peliculas" && styles.tabLabelActive,
                ]}
              >
                Películas
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setMode("personas")}
              style={[styles.tabBtn, mode === "personas" && styles.tabBtnActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === "personas" }}
            >
              <MaterialIcons
                name="group"
                size={16}
                color={mode === "personas" ? COLORS.PRIMARY_FOREGROUND : COLORS.MUTED_FOREGROUND}
              />
              <Text
                style={[
                  styles.tabLabel,
                  mode === "personas" && styles.tabLabelActive,
                ]}
              >
                Personas
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {mode === "peliculas" ? (
            filteredMovies.length === 0 ? (
              <View style={styles.empty}>
                <MaterialIcons name="search-off" size={40} color={COLORS.MUTED_FOREGROUND} />
                <Text style={styles.emptyText}>Sin resultados para "{query}"</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {movieRows.map((row, i) => (
                  <View key={i} style={styles.gridRow}>
                    {row.map((movie) => (
                      <MovieGridCard key={movie.id} movie={movie} />
                    ))}
                    {row.length === 1 && (
                      <View style={{ width: CARD_WIDTH }} />
                    )}
                  </View>
                ))}
              </View>
            )
          ) : (
            <View style={styles.peopleList}>
              {filteredPeople.length === 0 ? (
                <View style={styles.empty}>
                  <MaterialIcons name="person-search" size={40} color={COLORS.MUTED_FOREGROUND} />
                  <Text style={styles.emptyText}>Sin resultados para "{query}"</Text>
                </View>
              ) : (
                filteredPeople.map((user) => (
                  <PersonCard
                    key={user.id}
                    user={addedIds.has(user.id) ? { ...user, inCircle: true } : user}
                    onAdd={handleAdd}
                  />
                ))
              )}
            </View>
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

  stickyTop: {
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingTop: spacingVariables.PADDING_10 + 2,
    paddingBottom: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_10 + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  title: {
    fontSize: fontSizes.FONT_SIZE_24,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },

  tabRow: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_5 + 3,
  },

  tabBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: spacingVariables.PADDING_15,
    borderRadius: radiusVariables.RADIUS_FULL,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  tabBtnActive: {
    backgroundColor: COLORS.PRIMARY,
    borderColor: COLORS.PRIMARY,
  },

  tabLabel: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  tabLabelActive: {
    color: COLORS.PRIMARY_FOREGROUND,
  },

  scrollContent: {
    paddingTop: spacingVariables.PADDING_15,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
  },

  // ── Movie grid ───────────────────────────────────────────────────────────
  grid: {
    paddingHorizontal: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_15,
  },

  gridRow: {
    flexDirection: "row",
    gap: COL_GAP,
  },

  gridCard: {
    gap: 6,
  },

  gridPosterWrap: {
    borderRadius: radiusVariables.RADIUS_MD,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  gridPoster: {
    width: "100%",
  },

  ratingBadge: {
    position: "absolute",
    bottom: 6,
    right: 6,
    backgroundColor: "rgba(14, 17, 23, 0.85)",
    borderRadius: radiusVariables.RADIUS_SM,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  ratingBadgeText: {
    fontSize: 11,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
  },

  gridTitle: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
    lineHeight: 19,
  },

  gridMeta: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  stars: {
    fontSize: fontSizes.FONT_SIZE_12,
    color: COLORS.PRIMARY,
    letterSpacing: 1,
  },

  starsEmpty: {
    color: COLORS.BORDER,
  },

  // ── People list ──────────────────────────────────────────────────────────
  peopleList: {
    paddingHorizontal: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_5,
  },

  personCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10 + 2,
    paddingVertical: spacingVariables.PADDING_10 + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  personInfo: {
    flex: 1,
    gap: 2,
  },

  personName: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  personUsername: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  personMutual: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    marginTop: 2,
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 7,
    paddingHorizontal: spacingVariables.PADDING_10 + 2,
    borderRadius: radiusVariables.RADIUS_FULL,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY,
  },

  addBtnText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY,
  },

  inCircleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  inCircleText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.SUCCESS,
  },

  empty: {
    alignItems: "center",
    paddingTop: spacingVariables.PADDING_60,
    gap: spacingVariables.PADDING_10,
  },

  emptyText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    textAlign: "center",
  },
});
