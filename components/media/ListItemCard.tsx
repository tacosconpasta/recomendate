import React from 'react';
import { View, Text, StyleSheet, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../styles/variables/colors';
import { fontFamilies } from '../../styles/variables/fonts';
import { fontSizes } from '../../styles/variables/fontSize';
import { radiusVariables } from '../../styles/variables/radius';
import { spacingVariables } from '../../styles/variables/spacing';

export interface ListItemCardProps {
  imageUrl: string;
  title: string;
  status: string;
  recommendedBy: string;
  // Cuando se omite, la tarjeta muestra el estado como etiqueta fija en vez de
  // un botón para cambiarlo (p. ej. recomendaciones propias, cuyo estado no es
  // 'pendiente'/'vista').
  onChangeStatus?: () => void;
}

export default function ListItemCard({ imageUrl, title, status, recommendedBy, onChangeStatus }: ListItemCardProps) {
  return (
    <View style={styles.card}>
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.poster} />
      ) : (
        <View style={[styles.poster, styles.posterPlaceholder]}>
          <Ionicons name="image-outline" size={28} color={COLORS.MUTED_FOREGROUND} />
        </View>
      )}
      
      <View style={styles.infoContainer}>
        <Text style={styles.title} numberOfLines={2}>{title}</Text>

        <Text style={styles.recommendedText}>
          Por: <Text style={styles.recommendedName}>{recommendedBy}</Text>
        </Text>

        <View style={{ flex: 1 }} />

        {onChangeStatus ? (
          <Pressable
            style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
            onPress={onChangeStatus}
          >
            <Ionicons name="swap-horizontal" size={16} color={COLORS.PRIMARY} />
            <Text style={styles.actionButtonText}>{status}</Text>
          </Pressable>
        ) : (
          <View style={styles.statusTag}>
            <Text style={styles.actionButtonText}>{status}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: radiusVariables.RADIUS_MD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    padding: spacingVariables.PADDING_10,
    gap: spacingVariables.PADDING_15,
  },
  poster: {
    width: 80,
    height: 120,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    fontSize: fontSizes.FONT_SIZE_16,
    fontFamily: fontFamilies.FONT_BOLD,
    color: COLORS.FOREGROUND,
  },
  recommendedText: {
    fontSize: fontSizes.FONT_SIZE_12,
    color: COLORS.MUTED_FOREGROUND,
    fontFamily: fontFamilies.FONT_REGULAR,
    marginTop: 8,
  },
  recommendedName: {
    fontFamily: fontFamilies.FONT_SEMIBOLD,
    color: COLORS.FOREGROUND,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
    alignSelf: 'flex-start',
  },
  actionButtonPressed: {
    backgroundColor: 'rgba(13, 148, 136, 0.2)',
  },
  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radiusVariables.RADIUS_SM,
    backgroundColor: COLORS.MUTED,
    alignSelf: 'flex-start',
  },
  actionButtonText: {
    fontSize: fontSizes.FONT_SIZE_12,
    fontFamily: fontFamilies.FONT_MEDIUM,
    color: COLORS.PRIMARY,
  }
});
