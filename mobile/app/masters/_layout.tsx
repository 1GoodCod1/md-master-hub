import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';

export default function MastersLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0f172a' },
        headerTintColor: '#f8fafc',
        headerBackTitle: 'Назад',
        gestureEnabled: true,
        fullScreenGestureEnabled: false,
      }}
    >
      <Stack.Screen name="[id]" options={{ title: 'Мастер' }} />
    </Stack>
  );
}
