import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { SPACING, FONT_SIZES, BORDER_RADIUS } from '../constants/theme';
import { SERVICE_TEMPLATES, ServiceTemplate } from '../utils/subscriptionHelpers';

export interface ServiceTemplateChipsProps {
  selectedName: string;
  onSelectTemplate: (template: ServiceTemplate) => void;
}

export const ServiceTemplateChips: React.FC<ServiceTemplateChipsProps> = ({
  selectedName,
  onSelectTemplate,
}) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.textSecondary }]}>
        Hızlı Şablon Seçimi
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {SERVICE_TEMPLATES.map((template) => {
          const isSelected =
            selectedName.trim().toLowerCase() === template.name.toLowerCase();
          return (
            <TouchableOpacity
              key={template.name}
              activeOpacity={0.75}
              hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`${template.name} hızlı şablonunu seç`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelectTemplate(template)}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? theme.primary : theme.surface,
                  borderColor: isSelected ? theme.primary : theme.border,
                },
              ]}
            >
              <Ionicons
                name={template.icon}
                size={14}
                color={isSelected ? theme.buttonText : theme.primary}
              />
              <Text
                style={[
                  styles.chipText,
                  { color: isSelected ? theme.buttonText : theme.text },
                ]}
              >
                {template.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  scrollContent: {
    gap: SPACING.xs + 2,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm + 4,
    paddingVertical: SPACING.xs + 3,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
  },
  chipText: {
    fontSize: FONT_SIZES.xs + 1,
    fontWeight: '600',
  },
});
