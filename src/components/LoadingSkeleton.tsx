import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';

export interface LoadingSkeletonProps {
  variant?: 'home' | 'list';
  message?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'list',
  message = 'Abonelikler yükleniyor...',
}) => {
  const { theme } = useTheme();
  const skeletonCount = variant === 'home' ? 2 : 4;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.indicatorRow}>
        <ActivityIndicator size="small" color={theme.primary} />
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          {message}
        </Text>
      </View>

      {variant === 'home' && (
        <View style={styles.summaryRow}>
          {[0, 1].map((idx) => (
            <View
              key={idx}
              style={[
                styles.summarySkeleton,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <View style={[styles.lineShort, { backgroundColor: theme.border }]} />
              <View style={[styles.lineMedium, { backgroundColor: theme.border }]} />
            </View>
          ))}
        </View>
      )}

      {Array.from({ length: skeletonCount }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.cardSkeleton,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.cardTop}>
            <View style={[styles.circle, { backgroundColor: theme.border }]} />
            <View style={styles.cardLines}>
              <View style={[styles.lineMedium, { backgroundColor: theme.border }]} />
              <View style={[styles.lineShort, { backgroundColor: theme.border }]} />
            </View>
            <View style={[styles.priceStub, { backgroundColor: theme.border }]} />
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.md,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  message: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  summarySkeleton: {
    flex: 1,
    height: 82,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
  },
  cardSkeleton: {
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  circle: {
    width: 34,
    height: 34,
    borderRadius: BORDER_RADIUS.full,
  },
  cardLines: {
    flex: 1,
    gap: SPACING.xs + 2,
  },
  lineShort: {
    height: 10,
    width: '45%',
    borderRadius: BORDER_RADIUS.xs,
  },
  lineMedium: {
    height: 14,
    width: '70%',
    borderRadius: BORDER_RADIUS.xs,
  },
  priceStub: {
    width: 64,
    height: 18,
    borderRadius: BORDER_RADIUS.xs,
  },
});
