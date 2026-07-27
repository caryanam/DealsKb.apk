import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, FontSizes } from '../../constants/theme';
import { getInitials, stringToColor } from '../../utils/format';

interface AvatarProps {
  name?: string;
  size?: number;
  uri?: string;
}

export const Avatar: React.FC<AvatarProps> = ({ name = '?', size = 40 }) => {
  const initials = getInitials(name);
  const bgColor = stringToColor(name);

  return (
    <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, backgroundColor: bgColor }]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: Colors.textInverse,
    fontWeight: '700',
  },
});
