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

React Native Web applies an image's intrinsic dimensions as inline styles, which override sizing classes. Set explicit image dimensions via `style` when this occurs. `SafeAreaView` also uses `style` per the project conventions. Native exports currently report dropped web-only CSS declarations; test screens on iOS and Android before relying on those styles. The reference `DesignSystemDemo` also contains its own native-incompatible CSS variable styles and requires separate cleanup before use on devices.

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
