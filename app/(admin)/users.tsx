import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSizes, BorderRadius, Shadows } from '../../src/constants/theme';
import { SearchBar } from '../../src/components/ui/SearchBar';
import { Card } from '../../src/components/ui/Card';
import { Avatar } from '../../src/components/ui/Avatar';
import { EmptyState } from '../../src/components/ui/EmptyState';
import { LoadingScreen } from '../../src/components/ui/LoadingScreen';
import { adminApi } from '../../src/api/admin';
import type { User } from '../../src/types';

export type UserRoleFilter = 'All' | 'Buyer' | 'Seller' | 'Dealer';

const ROLE_FILTERS: UserRoleFilter[] = ['All', 'Buyer', 'Seller', 'Dealer'];

export default function AdminUsersScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<UserRoleFilter>('All');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchUsers = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await adminApi.getUsers({ search: search || undefined });
      setUsers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('[Admin Users] Failed to fetch users:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchUsers(true);
  };

  // Filter users based on active role chip selection
  const filteredUsers = useMemo(() => {
    if (activeFilter === 'All') return users;
    return users.filter((u) => {
      const roleStr = String(u.role || '').trim().toLowerCase();
      return roleStr === activeFilter.toLowerCase();
    });
  }, [users, activeFilter]);

  if (loading && users.length === 0) return <LoadingScreen message="Loading Admin Users..." />;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header Navbar */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1F1A1D" />
        </TouchableOpacity>
        <Text style={styles.title}>Manage Users</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Search Input Bar */}
      <View style={styles.searchWrap}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search users by name, email, role..." />
      </View>

      {/* Role Filter Chips (All, Buyer, Seller, Dealer) */}
      <View style={styles.filterBarWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScrollContent}
        >
          {ROLE_FILTERS.map((role) => {
            const isActive = activeFilter === role;
            return (
              <TouchableOpacity
                key={role}
                activeOpacity={0.8}
                onPress={() => setActiveFilter(role)}
                style={[
                  styles.filterChip,
                  isActive ? styles.filterChipActive : styles.filterChipInactive,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isActive ? styles.filterChipTextActive : styles.filterChipTextInactive,
                  ]}
                >
                  {role}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Users List */}
      <FlatList
        data={filteredUsers}
        keyExtractor={(item, index) => {
          const id = item.id ?? item.user_id ?? null;
          return id != null ? String(id) : `user-${index}`;
        }}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#6B1B71']}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="people-outline"
            title={`No ${activeFilter === 'All' ? 'Users' : activeFilter + 's'} Found`}
            message={
              search
                ? `No users match "${search}" with role ${activeFilter}`
                : `There are currently no users in the ${activeFilter} category.`
            }
          />
        }
        renderItem={({ item }) => {
          const roleName = String(item.role || 'User').toUpperCase();
          return (
            <Card style={styles.card} onPress={() => router.push(`/admin/user/${item.id}`)}>
              <View style={styles.userRow}>
                <Avatar name={item.name || 'User'} size={46} />
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{item.name || 'Anonymous User'}</Text>
                  <Text style={styles.userEmail}>{item.email || 'No email provided'}</Text>
                  {!!item.phone && <Text style={styles.userPhone}>📞 {item.phone}</Text>}
                </View>
                <View style={styles.roleBadge}>
                  <Text style={styles.roleText}>{roleName}</Text>
                </View>
              </View>
            </Card>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FAF6EA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#D8CFC1',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1F1A1D',
  },
  searchWrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  filterBarWrap: {
    paddingBottom: Spacing.sm,
  },
  filterScrollContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs + 2,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs + 3,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  filterChipActive: {
    backgroundColor: '#6B1B71',
    borderColor: '#1F1A1D',
  },
  filterChipInactive: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D8CFC1',
  },
  filterChipText: {
    fontSize: FontSizes.bodySmall,
    fontWeight: '800',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipTextInactive: {
    color: '#1F1A1D',
  },
  list: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xs,
    paddingBottom: 100,
    gap: Spacing.md,
  },
  card: {
    padding: Spacing.md,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#1F1A1D',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: FontSizes.body,
    fontWeight: '800',
    color: '#1F1A1D',
  },
  userEmail: {
    fontSize: FontSizes.caption,
    color: '#666666',
    marginTop: 1,
  },
  userPhone: {
    fontSize: 11,
    color: '#888888',
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: '#FAF6EA',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1F1A1D',
  },
  roleText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#1F1A1D',
  },
});
