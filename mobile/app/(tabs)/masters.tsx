import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { getMasters, type MasterListItem } from '@/api/masters';

export default function MastersScreen() {
  const [list, setList] = useState<MasterListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    getMasters({ limit: 20 })
      .then((res) => setList(res.data ?? []))
      .catch((e) => setError(e?.message ?? 'Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={list}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push(`/masters/${item.id}`)}
        >
          {item.avatar ? (
            <Image source={{ uri: item.avatar }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]} />
          )}
          <View style={styles.cardBody}>
            <Text style={styles.name}>
              {[item.firstName, item.lastName].filter(Boolean).join(' ') || 'Мастер'}
            </Text>
            {(item.rating != null || item.city?.name) && (
              <Text style={styles.meta}>
                {[item.rating != null ? `★ ${item.rating}` : null, item.city?.name].filter(Boolean).join(' · ')}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      )}
      ListEmptyComponent={
        <View style={styles.centered}>
          <Text style={styles.empty}>Мастеров пока нет</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { padding: 16, paddingBottom: 32 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  avatar: { width: 56, height: 56, borderRadius: 28 },
  avatarPlaceholder: { backgroundColor: '#475569' },
  cardBody: { marginLeft: 12, justifyContent: 'center', flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#f8fafc' },
  meta: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
  error: { color: '#f87171' },
  empty: { color: '#94a3b8' },
});
