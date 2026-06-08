const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const sdkRoot = path.resolve(projectRoot, '../native-activations-sdk');
const appNodeModules = path.resolve(projectRoot, 'node_modules');

const config = getDefaultConfig(projectRoot);

// Watch the SDK source folder so changes hot-reload
config.watchFolders = [sdkRoot];

config.resolver.nodeModulesPaths = [
  appNodeModules,
  path.resolve(sdkRoot, 'node_modules'),
];

// resolveRequest has the highest priority — it runs BEFORE npm-link symlinks are followed.
// We use it to:
//   1. Load 'native-activations' from src/ instead of the built lib/module/ files
//   2. Pin React and peer deps to the app's single copies (prevents two-React crash)
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Redirect the SDK to its TypeScript source — Metro transpiles it directly,
  // so all imports share the app's one React instance.
  if (moduleName === 'native-activations') {
    return {
      filePath: path.resolve(sdkRoot, 'src', 'index.tsx'),
      type: 'sourceFile',
    };
  }

  // Pin React family to the app's copies
  const pinned = {
    'react': path.resolve(appNodeModules, 'react', 'index.js'),
    'react/jsx-runtime': path.resolve(appNodeModules, 'react', 'jsx-runtime.js'),
    'react/jsx-dev-runtime': path.resolve(appNodeModules, 'react', 'jsx-dev-runtime.js'),
    'react-native': path.resolve(appNodeModules, 'react-native', 'index.js'),
    'react-dom': path.resolve(appNodeModules, 'react-dom', 'index.js'),
  };

  if (pinned[moduleName]) {
    return { filePath: pinned[moduleName], type: 'sourceFile' };
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;