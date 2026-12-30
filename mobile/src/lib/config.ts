import Constants from 'expo-constants';

const DEPLOYED_API_URL = 'https://meow-budget-mashahori.msk1.amvera.tech';
const LOCAL_API_PORT = 3000;

function getApiBaseUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL;
  if (configuredUrl) return configuredUrl.replace(/\/+$/, '');

  // On a phone "localhost" is the phone itself, so use the address Metro is served from.
  const developmentHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (__DEV__ && developmentHost) return `http://${developmentHost}:${LOCAL_API_PORT}`;

  return DEPLOYED_API_URL;
}

export const apiBaseUrl = getApiBaseUrl();
