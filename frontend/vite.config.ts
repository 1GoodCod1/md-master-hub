import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0', // Для Docker
    watch: {
      usePolling: true, 
    },
  },
  build: {
    // Оптимизация для production build
    target: 'es2015',
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'mui-vendor': ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          'redux-vendor': ['@reduxjs/toolkit', 'react-redux'],
          'form-vendor': ['formik', 'yup'],
          'chart-vendor': ['recharts'],
          'admin-pages': [
            './src/pages/admin/AdminDashboardPage',
            './src/pages/admin/UsersPage',
            './src/pages/admin/MastersAdminPage',
            './src/pages/admin/LeadsAdminPage',
            './src/pages/admin/ReviewsAdminPage',
            './src/pages/admin/PaymentsAdminPage',
            './src/pages/admin/CategoriesAdminPage',
            './src/pages/admin/CitiesAdminPage',
            './src/pages/admin/TariffAdminPage',
            './src/pages/admin/AnalyticsAdminPage',
            './src/pages/admin/SystemPage',
            './src/pages/admin/AuditPage',
            './src/pages/admin/SecurityPage',
            './src/pages/admin/VerificationRequestsPage',
            './src/pages/admin/ReportsAdminPage',
          ],
          'master-pages': [
            './src/pages/master/DashboardPage',
            './src/pages/master/ProfilePage',
            './src/pages/master/LeadsPage',
            './src/pages/master/LeadDetailsPage',
            './src/pages/master/ReviewsPage',
            './src/pages/master/PaymentsPage',
            './src/pages/master/AnalyticsPage',
            './src/pages/master/FilesPage',
            './src/pages/master/SecuritySettingsPage',
            './src/pages/master/VerificationPage',
            './src/pages/master/PinsPage',
            './src/pages/master/BookingsPage',
          ],
          'client-pages': [
            './src/pages/client/ClientDashboardPage',
            './src/pages/client/ClientBookingsPage',
            './src/pages/client/ClientLeadsPage',
            './src/pages/client/ClientFavoritesPage',
            './src/pages/client/ClientReportsPage',
            './src/pages/client/ClientProfilePage',
            './src/pages/client/SecuritySettingsPage',
          ],
        },
      },
    },
    // Увеличиваем лимит предупреждений для больших чанков
    chunkSizeWarningLimit: 1000,
  },
});
