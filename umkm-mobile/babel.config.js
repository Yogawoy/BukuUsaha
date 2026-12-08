module.exports = function (api) {
  api.cache(true);
  return {
    // 'nativewind/babel' (via react-native-css-interop/babel) automatically
    // appends 'react-native-reanimated/plugin' (Reanimated 4 / Worklets) last.
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
  };
};
