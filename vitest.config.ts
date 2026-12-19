import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: false,
    include: [
      'src/**/*.{test,spec}.?(c|m)[jt]s?(x)',
      'e2e/**/*.{test,spec}.?(c|m)[jt]s?(x)',
    ],
    setupFiles: ['./vitest.setup.ts'],
    testTimeout: 10000,
    pool: 'forks',
  },
  resolve: {
    alias: {
      'react-native': path.resolve(__dirname, 'src/test-utils/mocks/react-native.ts'),
      '@react-native-async-storage/async-storage': path.resolve(
        __dirname,
        'src/test-utils/mocks/async-storage.ts'
      ),
      'expo-localization': path.resolve(__dirname, 'src/test-utils/mocks/expo-localization.ts'),
      'expo-constants': path.resolve(__dirname, 'src/test-utils/mocks/expo-constants.ts'),
      'expo-haptics': path.resolve(__dirname, 'src/test-utils/mocks/expo-haptics.ts'),
    },
  },
});
