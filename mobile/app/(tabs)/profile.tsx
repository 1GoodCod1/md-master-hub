import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '@/api/auth';
import type { AppDispatch } from '@/store';
import type { RootState } from '@/store';

export default function ProfileScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { me, tokens } = useSelector((s: RootState) => s.auth);
  const router = useRouter();

  const handleLogout = async () => {
    await logout(dispatch);
    router.replace('/(tabs)');
  };

  if (!tokens && !me) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Профиль</Text>
        <Text style={styles.subtitle}>Войдите в аккаунт</Text>
        <Link href="/login" asChild>
          <TouchableOpacity style={styles.button}>
            <Text style={styles.buttonText}>Войти</Text>
          </TouchableOpacity>
        </Link>
        <Link href="/register" asChild>
          <TouchableOpacity style={[styles.button, styles.buttonSecondary]}>
            <Text style={styles.buttonSecondaryText}>Регистрация</Text>
          </TouchableOpacity>
        </Link>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Профиль</Text>
      <Text style={styles.name}>
        {[me?.firstName, me?.lastName].filter(Boolean).join(' ') || me?.email || 'Пользователь'}
      </Text>
      {me?.email && <Text style={styles.email}>{me.email}</Text>}
      {me?.role && <Text style={styles.role}>Роль: {me.role}</Text>}
      <TouchableOpacity style={[styles.button, styles.logout]} onPress={handleLogout}>
        <Text style={styles.buttonText}>Выйти</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#0f172a' },
  title: { fontSize: 24, fontWeight: '700', color: '#f8fafc', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  name: { fontSize: 18, color: '#f8fafc', marginBottom: 4 },
  email: { fontSize: 14, color: '#94a3b8', marginBottom: 4 },
  role: { fontSize: 14, color: '#64748b', marginBottom: 24 },
  button: {
    backgroundColor: '#0ea5e9',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonSecondary: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#475569' },
  buttonSecondaryText: { color: '#94a3b8' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  logout: { backgroundColor: '#dc2626', marginTop: 24 },
});
