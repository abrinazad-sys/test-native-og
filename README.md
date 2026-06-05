# Test-Native Setup Guide

Follow these steps to clone, install, and run this React Native project locally.

## 1. Clone the Repository
```bash
git clone <your-repository-url>
cd test-native
```

## 2. Install Dependencies
Ensure you have Node.js installed, then run:
```bash
npm install
```

## 3. Run the Project

### Start the Development Server
This starts the Metro bundler:
```bash
npm start
```

### Run on Web
To start the project in your default web browser:
```bash
npm run web
```
*Note: If port 8081 is already in use, you can specify a different port:*
```bash
npx expo start --web --port 8082
```

### Run on Mobile
To run on Android or iOS (requires emulators or physical devices):
```bash
npm run android
# or
npm run ios
```

## Troubleshooting
- **Port 8081 busy**: This usually happens if another React Native project is running. Use the `--port` flag as shown above.
- **Web support missing**: If you clone a version without web support, run:
  `npx expo install react-native-web react-dom @expo/metro-runtime`
