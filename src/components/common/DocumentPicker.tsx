import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ExpoDocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Colors, Spacing, BorderRadius, FontSizes } from '../../constants/theme';

interface DocumentPickerFieldProps {
  label: string;
  value?: string;
  onPick: (base64: string) => void;
  required?: boolean;
}

export const DocumentPickerField: React.FC<DocumentPickerFieldProps> = ({
  label,
  value,
  onPick,
  required = false,
}) => {
  const pickDocument = async () => {
    try {
      const result = await ExpoDocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        try {
          const base64 = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: 'base64',
          });
          const mimeType = asset.mimeType || 'application/octet-stream';
          onPick(`data:${mimeType};base64,${base64}`);
        } catch {
          onPick(asset.uri);
        }
      }
    } catch (error) {
      // User cancelled or error
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>
      <TouchableOpacity style={[styles.picker, value && styles.pickerSelected]} onPress={pickDocument}>
        <Ionicons
          name={value ? 'document-text' : 'cloud-upload-outline'}
          size={22}
          color={value ? Colors.success : Colors.textSecondary}
        />
        <Text style={[styles.pickerText, value && styles.pickerTextSelected]}>
          {value ? 'Document uploaded ✓' : 'Tap to upload'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.base,
  },
  label: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  required: {
    color: Colors.error,
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.base,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    backgroundColor: Colors.surface,
  },
  pickerSelected: {
    borderColor: Colors.success,
    backgroundColor: Colors.successLight,
    borderStyle: 'solid',
  },
  pickerText: {
    fontSize: FontSizes.bodySmall,
    color: Colors.textSecondary,
  },
  pickerTextSelected: {
    color: Colors.success,
    fontWeight: '600',
  },
});
