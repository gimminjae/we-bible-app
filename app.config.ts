import type { ExpoConfig } from 'expo/config';

const appJson = require('./app.json') as { expo: ExpoConfig };

// Expo embeds extra in the client manifest. Never copy storage credentials here.
export default function createExpoConfig(): ExpoConfig {
  return appJson.expo;
}
