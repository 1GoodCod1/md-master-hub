import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import { getLandingStats } from '@/api/masters';

export default function HomeScreen() {
  const [stats, setStats] = useState<{ verifiedMastersCount?: number; averageRating?: number } | null>(null);

  useEffect(() => {
    getLandingStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>MoldMasters</Text>
      <Text style={styles.subtitle}>Найдите проверенного мастера</Text>
      {stats && (
        <View style={styles.stats}>
          <Text style={styles.statsText}>
            Мастеров: {stats.verifiedMastersCount ?? '—'}
          </Text>
          {stats.averageRating != null && (
            <Text style={styles.statsText}>Рейтинг: {stats.averageRating.toFixed(1)}</Text>
          )}
        </View>
      )}
      <Link href="/(tabs)/masters" asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Смотреть мастеров</Text>
        </TouchableOpacity>
      </Link>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  content: { padding: 24, paddingTop: 16 },
  title: { fontSize: 28, fontWeight: '700', color: '#f8fafc', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  stats: { marginBottom: 24 },
  statsText: { fontSize: 14, color: '#cbd5e1' },
  button: {
    backgroundColor: '#0ea5e9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
