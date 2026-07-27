import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { Avatar } from '../../src/components/ui/Avatar';
import { useAuthStore } from '../../src/store/authStore';
import { useToastStore } from '../../src/store/toastStore';

const MENU_ITEMS = [
  { icon: 'list-outline', label: 'My Listings', route: '/(seller)/listings', color: Colors.primary },
  { icon: 'add-circle-outline', label: 'Add Listing', route: '/product-form', color: Colors.secondary },
  { icon: 'chatbubbles-outline', label: 'Chats', route: '/(seller)/chats', color: Colors.info },
  { icon: 'card-outline', label: 'Payments', route: '/payment/plans', color: Colors.accent },
  { icon: 'flag-outline', label: 'My Reports', route: '/report', color: Colors.error },
];

export default function SellerProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);

  const getPaymentsRoute = () => {
    const roleLower = user?.role?.toLowerCase() || '';
    if (roleLower === 'dealer') {
      return '/(dealer)/plans';
    }
    return '/payment/plans';
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: async () => { await logout(); showToast('Logged out', 'info'); router.replace('/'); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={[styles.profileCard, Shadows.md]}>
          <Avatar name={user?.name} size={72} />
          <View style={styles.profileInfo}>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <View style={styles.roleBadge}><Text style={styles.roleText}>{user?.role}</Text></View>
          </View>
        </View>
        <View style={styles.menu}>
          {MENU_ITEMS.map((item, i) => (
            <TouchableOpacity 
              key={item.label ? `menu-item-${item.label}-${i}` : `menu-item-${i}`} 
              style={styles.menuItem} 
              onPress={() => router.push((item.label === 'Payments' ? getPaymentsRoute() : item.route) as any)}
            >
              <View style={[styles.menuIcon, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon as any} size={22} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color={Colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { padding: Spacing.xl, paddingBottom: 100 },
  profileCard: { backgroundColor: Colors.card, borderRadius: BorderRadius.lg, padding: Spacing.xl, flexDirection: 'row', alignItems: 'center', gap: Spacing.base, borderWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing.xl },
  profileInfo: { flex: 1 },
  name: { fontSize: FontSizes.h3, fontWeight: '700', color: Colors.text },
  email: { fontSize: FontSizes.bodySmall, color: Colors.textSecondary, marginTop: 2 },
  roleBadge: { backgroundColor: Colors.primaryLight, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.full, alignSelf: 'flex-start', marginTop: Spacing.sm },
  roleText: { fontSize: FontSizes.caption, fontWeight: '700', color: Colors.primary },
  menu: { backgroundColor: Colors.card, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.borderLight, marginBottom: Spacing.xl },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: Spacing.base, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  menuIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  menuLabel: { flex: 1, fontSize: FontSizes.body, fontWeight: '500', color: Colors.text },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, paddingVertical: Spacing.base, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.error },
  logoutText: { fontSize: FontSizes.body, fontWeight: '600', color: Colors.error },
});
