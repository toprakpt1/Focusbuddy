// app.config.js - env'den okur, git'e key commit etmez
module.exports = ({ config }) => {
  // config bazen undefined veya expo wrapper'sız gelebilir (prebuild clean) - defensive
  const expo = config?.expo ?? config ?? {};
  const extra = expo.extra ?? {};
  return {
    ...config,
    expo: {
      ...expo,
      extra: {
        ...extra,
        // Debug paneli: EXPO_PUBLIC_IS_DEBUG=true ise release APK'da da görünür.
        // .env'e yaz veya build komutunda ver: EXPO_PUBLIC_IS_DEBUG=true eas build -p android --profile preview
        debug: {
          panel: process.env.EXPO_PUBLIC_IS_DEBUG === "true",
        },
      },
    },
  };
};
