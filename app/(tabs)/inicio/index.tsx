import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProfilePicture } from "../../../components";
import {
  CIRCLE_USERS,
  MOCK_MOVIES,
  MOCK_RECOMMENDATIONS,
  type Recommendation,
} from "../../../lib/mockData";
import { COLORS } from "../../../styles/variables/colors";
import { fontFamilies } from "../../../styles/variables/fonts";
import { fontSizes } from "../../../styles/variables/fontSize";
import { radiusVariables } from "../../../styles/variables/radius";
import { spacingVariables } from "../../../styles/variables/spacing";

function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <Text style={styles.stars}>
      {"★".repeat(filled)}
      <Text style={styles.starsEmpty}>{"★".repeat(5 - filled)}</Text>
    </Text>
  );
}

function FeaturedCard({ rec }: { rec: Recommendation }) {
  return (
    <View style={styles.featuredCard}>
      <Image
        source={{ uri: rec.movie.posterUrl }}
        style={styles.featuredImage}
        resizeMode="cover"
      />
      <View style={styles.featuredInfo}>
        <View style={styles.recommenderRow}>
          <ProfilePicture name={rec.recommender.name} size={22} />
          <Text style={styles.recommenderText}>
            <Text style={styles.recommenderName}>{rec.recommender.name}</Text>
            {" recomienda"}
          </Text>
        </View>
        <Text style={styles.featuredTitle}>{rec.movie.title}</Text>
        <Text style={styles.featuredMeta}>
          {rec.movie.year} · {rec.movie.genres.join(", ")} · {rec.movie.duration}
        </Text>
        <Stars rating={rec.movie.rating} />
        <Text style={styles.featuredComment} numberOfLines={2}>
          "{rec.comment}"
        </Text>
      </View>
    </View>
  );
}

function MiniMovieCard({ rec }: { rec: Recommendation }) {
  return (
    <View style={styles.miniCard}>
      <View style={styles.miniPosterWrap}>
        <Image
          source={{ uri: rec.movie.posterUrl }}
          style={styles.miniPoster}
          resizeMode="cover"
        />
      </View>
      <Text style={styles.miniTitle} numberOfLines={2}>
        {rec.movie.title}
      </Text>
      <Text style={styles.miniRecommender} numberOfLines={1}>
        {rec.recommender.name.split(" ")[0]}
      </Text>
    </View>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  const [liked, setLiked] = useState(rec.isLiked);
  const [likeCount, setLikeCount] = useState(rec.likes);

  const toggleLike = () => {
    setLiked((prev) => !prev);
    setLikeCount((prev) => prev + (liked ? -1 : 1));
  };

  return (
    <View style={styles.recCard}>
      <View style={styles.recHeader}>
        <ProfilePicture name={rec.recommender.name} size={36} />
        <View style={styles.recHeaderText}>
          <Text style={styles.recName}>{rec.recommender.name}</Text>
          <Text style={styles.recTime}>{rec.timeAgo}</Text>
        </View>
        <Text style={styles.recBadge}>recomienda</Text>
      </View>

      <View style={styles.recBody}>
        <View style={styles.recPosterWrap}>
          <Image
            source={{ uri: rec.movie.posterUrl }}
            style={styles.recPoster}
            resizeMode="cover"
          />
        </View>
        <View style={styles.recMovieInfo}>
          <Text style={styles.recMovieTitle}>{rec.movie.title}</Text>
          <Text style={styles.recMovieMeta}>
            {rec.movie.year} · {rec.movie.genres[0]}
          </Text>
          <Stars rating={rec.movie.rating} />
          <Text style={styles.recComment} numberOfLines={4}>
            "{rec.comment}"
          </Text>
        </View>
      </View>

      <View style={styles.recActions}>
        <Pressable
          onPress={toggleLike}
          style={styles.actionBtn}
          accessibilityRole="button"
          accessibilityLabel={liked ? "Quitar me gusta" : "Me gusta"}
        >
          <MaterialIcons
            name={liked ? "favorite" : "favorite-border"}
            size={18}
            color={liked ? COLORS.PRIMARY : COLORS.MUTED_FOREGROUND}
          />
          <Text style={[styles.actionLabel, liked && styles.actionLabelActive]}>
            {likeCount}
          </Text>
        </Pressable>

        <View style={styles.actionDivider} />

        <Pressable
          style={styles.actionBtn}
          accessibilityRole="button"
          accessibilityLabel="Compartir recomendación"
        >
          <MaterialIcons name="bookmark-border" size={18} color={COLORS.MUTED_FOREGROUND} />
          <Text style={styles.actionLabel}>Guardar</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function Inicio() {
  const router = useRouter();
  const featured = MOCK_RECOMMENDATIONS[0];
  const recentSlice = MOCK_RECOMMENDATIONS.slice(1, 5);
  const feedRecs = MOCK_RECOMMENDATIONS.slice(1);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.flex} edges={["top"]}>
        <View style={styles.header}>
          <Text style={styles.logo}>Recomendate</Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.navigate("/crear")}
              style={styles.createBtn}
              accessibilityRole="button"
              accessibilityLabel="Crear recomendación"
            >
              <MaterialIcons name="add" size={20} color={COLORS.PRIMARY_FOREGROUND} />
              <Text style={styles.createBtnText}>Crear</Text>
            </Pressable>
            <Pressable
              onPress={() => router.navigate("/perfil")}
              accessibilityRole="button"
              accessibilityLabel="Ver perfil"
            >
              <ProfilePicture name="Mi perfil" size={34} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Destacado para ti</Text>
          </View>

          <FeaturedCard rec={featured} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Recomendaciones recientes</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
          >
            {recentSlice.map((rec) => (
              <MiniMovieCard key={rec.id} rec={rec} />
            ))}
            {MOCK_MOVIES.slice(2, 5).map((movie) => (
              <View key={movie.id} style={styles.miniCard}>
                <View style={styles.miniPosterWrap}>
                  <Image
                    source={{ uri: movie.posterUrl }}
                    style={styles.miniPoster}
                    resizeMode="cover"
                  />
                </View>
                <Text style={styles.miniTitle} numberOfLines={2}>
                  {movie.title}
                </Text>
                <Text style={styles.miniRecommender} numberOfLines={1}>
                  {CIRCLE_USERS[2].name.split(" ")[0]}
                </Text>
              </View>
            ))}
          </ScrollView>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>Tu círculo recomienda</Text>
          </View>

          {feedRecs.map((rec) => (
            <RecommendationCard key={rec.id} rec={rec} />
          ))}

          <View style={styles.feedEnd}>
            <Text style={styles.feedEndText}>Estás al día ✓</Text>
          </View>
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

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacingVariables.PADDING_20,
    paddingVertical: spacingVariables.PADDING_10 + 2,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },

  logo: {
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.PRIMARY,
    letterSpacing: -0.3,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
  },

  createBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 7,
    paddingHorizontal: spacingVariables.PADDING_15,
    borderRadius: radiusVariables.RADIUS_FULL,
  },

  createBtnText: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.PRIMARY_FOREGROUND,
  },

  content: {
    paddingTop: spacingVariables.PADDING_20,
    paddingBottom: spacingVariables.PADDING_80 + spacingVariables.PADDING_30,
    gap: spacingVariables.PADDING_15,
  },

  sectionHeader: {
    paddingHorizontal: spacingVariables.PADDING_20,
  },

  sectionLabel: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.MUTED_FOREGROUND,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },

  // ── Featured card ────────────────────────────────────────────────────────
  featuredCard: {
    marginHorizontal: spacingVariables.PADDING_20,
    borderRadius: radiusVariables.RADIUS_LG,
    overflow: "hidden",
    backgroundColor: COLORS.CARD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  featuredImage: {
    width: "100%",
    height: 210,
  },

  featuredInfo: {
    padding: spacingVariables.PADDING_15,
    gap: 6,
  },

  recommenderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  recommenderText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    flexShrink: 1,
  },

  recommenderName: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  featuredTitle: {
    fontSize: fontSizes.FONT_SIZE_20,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    lineHeight: 26,
  },

  featuredMeta: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  featuredComment: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    fontStyle: "italic",
    lineHeight: 20,
    marginTop: 2,
  },

  stars: {
    fontSize: fontSizes.FONT_SIZE_14,
    color: COLORS.PRIMARY,
    letterSpacing: 1,
  },

  starsEmpty: {
    color: COLORS.BORDER,
  },

  // ── Horizontal mini cards ────────────────────────────────────────────────
  horizontalList: {
    paddingHorizontal: spacingVariables.PADDING_20,
    gap: spacingVariables.PADDING_10 + 2,
  },

  miniCard: {
    width: 90,
    gap: 5,
  },

  miniPosterWrap: {
    borderRadius: radiusVariables.RADIUS_MD,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
  },

  miniPoster: {
    width: 90,
    height: 134,
  },

  miniTitle: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.FOREGROUND,
    lineHeight: 16,
  },

  miniRecommender: {
    fontSize: fontSizes.FONT_SIZE_10,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  // ── Recommendation feed cards ────────────────────────────────────────────
  recCard: {
    marginHorizontal: spacingVariables.PADDING_20,
    backgroundColor: COLORS.CARD,
    borderRadius: radiusVariables.RADIUS_LG,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    overflow: "hidden",
  },

  recHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingVariables.PADDING_10,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingTop: spacingVariables.PADDING_15,
    paddingBottom: spacingVariables.PADDING_10,
  },

  recHeaderText: {
    flex: 1,
  },

  recName: {
    fontSize: fontSizes.FONT_SIZE_14,
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },

  recTime: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  recBadge: {
    fontSize: 11,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.PRIMARY,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  recBody: {
    flexDirection: "row",
    gap: spacingVariables.PADDING_10 + 2,
    paddingHorizontal: spacingVariables.PADDING_15,
    paddingBottom: spacingVariables.PADDING_15,
  },

  recPosterWrap: {
    borderRadius: radiusVariables.RADIUS_SM,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    flexShrink: 0,
  },

  recPoster: {
    width: 68,
    height: 102,
  },

  recMovieInfo: {
    flex: 1,
    gap: 5,
    paddingTop: 2,
  },

  recMovieTitle: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
    lineHeight: 22,
  },

  recMovieMeta: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },

  recComment: {
    fontSize: 13,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
    fontStyle: "italic",
    lineHeight: 19,
    marginTop: 2,
  },

  recActions: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: COLORS.BORDER,
    paddingVertical: 10,
    paddingHorizontal: spacingVariables.PADDING_15,
  },

  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },

  actionLabel: {
    fontSize: 13,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.MUTED_FOREGROUND,
  },

  actionLabelActive: {
    color: COLORS.PRIMARY,
  },

  actionDivider: {
    width: 1,
    height: 16,
    backgroundColor: COLORS.BORDER,
    marginHorizontal: 6,
  },

  feedEnd: {
    alignItems: "center",
    paddingTop: spacingVariables.PADDING_10,
  },

  feedEndText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_REGULAR,
    color: COLORS.MUTED_FOREGROUND,
  },
});

