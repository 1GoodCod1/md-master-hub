import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getMasterById } from '@/api/masters';

export default function MasterDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [master, setMaster] = useState<Awaited<ReturnType<typeof getMasterById>>>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!id) return;
    getMasterById(id)
      .then(setMaster)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#0ea5e9" />
      </View>
    );
  }

  if (!master) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Мастер не найден</Text>
      </View>
    );
  }

  const name = [master.firstName, master.lastName].filter(Boolean).join(' ') || 'Мастер';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {master.avatar ? (
        <Image source={{ uri: master.avatar }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.avatarPlaceholder]} />
      )}
      <Text style={styles.name}>{name}</Text>
      {(master.rating != null || master.city?.name || master.category?.name) && (
        <Text style={styles.meta}>
          {[master.rating != null ? `★ ${master.rating}` : null, master.city?.name, master.category?.name]
            .filter(Boolean)
            .join(' · ')}
        </Text>
      )}
      {master.description ? (
        <Text style={styles.description}>{master.description}</Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 24 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avatar: { width: 120, height: 120, borderRadius: 60, alignSelf: 'center', marginBottom: 16 },
  avatarPlaceholder: { backgroundColor: '#475569' },
  name: { fontSize: 24, fontWeight: '700', color: '#f8fafc', textAlign: 'center', marginBottom: 8 },
  meta: { fontSize: 14, color: '#94a3b8', textAlign: 'center', marginBottom: 16 },
  description: { fontSize: 15, color: '#cbd5e1', lineHeight: 22 },
  error: { color: '#f87171' },
});
