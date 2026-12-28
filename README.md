# روال (React Native / Expo)

    npm install
    npm test
    npx expo run:android            # needs Android Studio / SDK and a phone or emulator
    npx expo run:android --variant release

Cloud APK instead: `npx eas-cli build -p android --profile apk`

- Use a development or release build, not Expo Go: forced RTL only applies in a real build.
- Change `android.package` in app.json before publishing.
- Data from the web version is not imported.
