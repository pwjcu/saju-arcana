// Dynamic Expo config supporting both local dev (/) and GitHub Pages subpath (/saju-arcana)
const baseUrl = process.env.EXPO_PUBLIC_BASE_URL || '';

module.exports = {
  expo: {
    name: '사주 아르카나',
    slug: 'saju-arcana',
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'dark',
    splash: {
      backgroundColor: '#090D1A',
    },
    ios: {
      supportsTablet: false,
      bundleIdentifier: 'com.sajuarcana.app',
    },
    android: {
      package: 'com.sajuarcana.app',
      adaptiveIcon: {
        backgroundColor: '#090D1A',
      },
    },
    web: {
      bundler: 'metro',
    },
    ...(baseUrl ? { experiments: { baseUrl } } : {}),
  },
};
