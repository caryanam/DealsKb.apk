import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';
import { PRODUCT_TYPES, CATEGORY_LABELS, CATEGORY_ICONS } from '../../constants/config';
import { getCategoryColor } from '../../utils/helpers';

interface CategoryTabsProps {
  selected: string | null;
  onSelect: (type: string | null) => void;
  showAll?: boolean;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({ selected, onSelect, showAll = true }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {showAll && (
        <TouchableOpacity
          style={[styles.tab, !selected && styles.tabActive]}
          onPress={() => onSelect(null)}
          activeOpacity={0.7}
        >
          <Ionicons name="grid" size={18} color={!selected ? Colors.textInverse : Colors.textSecondary} />
          <Text 
            style={[styles.tabText, !selected && styles.tabTextActive]}
            numberOfLines={1}
          >
            All
          </Text>
        </TouchableOpacity>
      )}
      {PRODUCT_TYPES.map((type, index) => {
        const isActive = selected === type;
        const color = getCategoryColor(type);
        const icon = CATEGORY_ICONS[type] as any;
        return (
          <TouchableOpacity
            key={`category-tab-${type}-${index}`}
            style={[styles.tab, isActive && { backgroundColor: color }]}
            onPress={() => onSelect(type)}
            activeOpacity={0.7}
          >
            <Ionicons name={icon} size={18} color={isActive ? Colors.textInverse : color} />
            <Text 
              style={[styles.tabText, isActive && styles.tabTextActive]}
              numberOfLines={1}
            >
              {CATEGORY_LABELS[type]}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.borderLight,
    gap: Spacing.xs,
  },
  tabActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: Colors.textInverse,
  },
});
