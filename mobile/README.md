# Meow budget — mobile app

The iOS and Android client for Budget Planner, built with React Native and Expo SDK 58. It has the
same screens, texts and look as the mobile version of the [web client](../client) and uses the
same API and accounts.

## Run on a phone

1. Install [Expo Go](https://expo.dev/go) on the phone and connect it to the same Wi-Fi network as
   the computer.
2. Start the API from `server` (see the [main README](../README.md)), or point the app to the
   deployed server as described in [API address](#api-address).
3. Start the app:

   ```powershell
   cd mobile
   npm install
   npm start
   ```

4. On an iPhone, sign in to the same free [Expo account](https://expo.dev/signup) on both devices:
   run `npx expo login` on the computer and tap the account icon in Expo Go. Expo Go does not open
   the project otherwise.
5. Scan the QR code with the camera (iOS) or with Expo Go (Android).

### API address

| Mode                           | Address                                          |
| ------------------------------ | ------------------------------------------------ |
| `EXPO_PUBLIC_API_URL` is set   | The value of the variable                        |
| Development, variable is empty | Port `3000` of the computer that runs Metro      |
| Release build                  | `https://meow-budget-mashahori.msk1.amvera.tech` |

To set the address, copy `.env.example` to `.env.local` and restart `npm start`. For example, use
the deployed server when the phone cannot reach the computer: the firewall may block port `3000`,
and the address is not detected in tunnel mode.

Release builds only accept `https` addresses.

## Checks

```powershell
npm test
npm run compile
npm run lint
npm run format:check
```

## Build for the stores

Builds run in the cloud and need an [Expo account](https://expo.dev/signup); an Apple Developer or
Google Play account is needed to publish.

```powershell
npx eas-cli@latest build --platform android
npx eas-cli@latest build --platform ios
```

The app identifier `com.mashahori.meowbudget` is set in `app.json`. It cannot be changed after the
first publication.

## How it works

- **Session.** The API uses the `sid` cookie. The native networking layer stores it and sends it
  with every request, so the user stays signed in between launches.
- **Expired session.** A `401` response to any request returns the user to the login screen.
- **Password reset.** The app requests the email; the link in it opens the web client, where the
  new password is set.
- **Shared code.** API clients, schemas, hooks and translations are copied from `client/src`.
  Changes to the API or texts must be made in both places.

## Structure

```text
src/app/          Screens and navigation (Expo Router)
src/components/   Dialogs, cards, charts and shared UI
src/contexts/     Authentication and language
src/hooks/        Data-fetching and authentication hooks
src/lib/          API clients, formatting helpers, translations
src/theme.ts      Colors and fonts
```
