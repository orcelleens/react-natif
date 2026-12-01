# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### NativeWind v5

The app uses NativeWind `5.0.0-rc.1` with its matching `react-native-css` `3.1.0-rc.1` peer. The v5 setup is in `metro.config.js`, `postcss.config.mjs`, `global.css`, and the root layout. Do not add the NativeWind v4 Babel preset. The published v5 installation guide currently documents RC0; keep the engine version matched to the NativeWind version in `package.json`.

On Expo SDK 58, a newly added utility class was not always included in the development CSS after Fast Refresh, even after reloading the page. If a new class has no effect, stop Metro and restart it with `npx expo start --clear`. This workaround does not establish that native-device rendering has been verified.

React Native Web applies an image's intrinsic dimensions as inline styles, which override sizing classes. Set explicit image dimensions via `style` when this occurs. `SafeAreaView` also uses `style` per the project conventions. Native exports currently report dropped web-only CSS declarations; test screens on iOS and Android before relying on those styles.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

## Stream audio lesson setup

Audio calls use Stream's React Native Video SDK in **audio-only** mode. Expo Go
cannot load its native modules: build a development client. Calls start muted;
permission is requested when the learner unmutes. The lesson illustration and
opening phrase remain static: **there is no AI teacher or live transcription
connected yet**, so joining by yourself will not produce a teacher response.
The translation switch only shows or hides the lesson's prepared translation.

1. In `react-natif/.env.local` (gitignored), keep the existing Clerk
   publishable key and add the following values from your Clerk and Stream
   dashboards. Do not share secrets in chat or commit them:

   ```dotenv
   EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=<your existing Clerk publishable key>
   CLERK_SECRET_KEY=<Clerk secret key for the same Clerk application>
   STREAM_API_KEY=<Stream app API key>
   STREAM_API_SECRET=<Stream app API secret>
   ```

   `CLERK_SECRET_KEY` and `STREAM_API_SECRET` are **server-only**: never add
   `EXPO_PUBLIC_` to them. Expo API routes verify the Clerk bearer token and
   derive the Stream identity on the server; the client never chooses its user ID.
2. Install dependencies with `npm install`, then build the native app locally
   with `npx expo run:android` (or `npx expo run:ios` on macOS). This requires
   the Android Studio SDK/emulator or Xcode respectively. The generated
   `android/` and `ios/` folders are ignored and managed by Expo prebuild.
3. Start the dev server with `npx expo start --dev-client`, launch the
   development build, sign in, select a language, open a lesson, and tap
   **Start audio call**. Allow the microphone when unmuting. The screen shows
   connection, mute, error and participant states; **End call** ends the Stream
   call, and leaving the screen releases it. Android emulators have limited
   audio support; real-device testing is recommended.
4. API routes run in the Expo dev server locally. For production, deploy the
   Expo server bundle and configure the Expo Router `origin` to its HTTPS
   address, then set the server-only variables in the hosting provider's secret
   settings. Never ship server secrets in the mobile app. See [Expo API routes](https://docs.expo.dev/router/web/api-routes/).

**Access control:** this initial implementation uses the Stream `default` call
 type and random call IDs. Stream's default grants can allow other authenticated
 users who know an ID to join: membership alone does not make a call private.
 Before production, configure a members-only call type and corresponding grants
 in your Stream dashboard, then set its name as the server-only
 `STREAM_CALL_TYPE` environment variable. Review
 the dashboard settings before changing them because they affect the entire
 Stream app; see [Stream call access](https://getstream.io/video/docs/api/calls/#restrict-call-access).
 Do not treat the sample as a secure private tutoring room until this is done.

## Before committing

From the app directory, run `npm run verify:android` and `npm run verify:web`.
Each runs TypeScript checks, Node tests (including bundled icon asset checks),
and a Metro export for its platform. These check bundling, not a native build,
emulator, or interactive browser session.

If Metro reports that an asset is missing even though it exists, stop the dev
server and restart it with `npx expo start --web --clear` (or
`npx expo start --dev-client --clear` for a native development build). Then
reload the app. This refreshes Metro’s cached file list and bundle.
