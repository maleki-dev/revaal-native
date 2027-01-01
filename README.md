# روال (React Native / Expo)

    npm install
    npm test
    npx expo run:android            # needs Android Studio / SDK and a phone or emulator
    npx expo run:android --variant release

Cloud APK instead: `npx eas-cli build -p android --profile apk`

## Project structure

- `App.js` initializes fonts, theme preferences, and providers.
- `src/pages` contains application screens and their state.
- `src/components/atoms` contains basic UI elements; `molecules` combines them into reusable controls.
- `src/components/organisms` contains composed UI such as forms and sheets.
- Each atomic layer has an `index.js` barrel, so components can be imported from `@/atoms`, `@/molecules`, and `@/organisms`.
- `src/theme` and `src/utils` hold shared presentation context and helpers; the domain modules in `src` contain scheduling, progress, and category logic.

- Use a development or release build, not Expo Go: forced RTL only applies in a real build.
- Change `android.package` in app.json before publishing.
- Data from the web version is not imported.
