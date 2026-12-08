const { withAndroidStyles } = require('expo/config-plugins');

/**
 * Prevents Android OEM Smart/Force Dark Mode (Xiaomi HyperOS/MIUI, ColorOS,
 * RealmeUI, FuntouchOS) from inverting light #F6F8F9 / #FFFFFF views to black.
 */
module.exports = function withDisableForceDark(config) {
  return withAndroidStyles(config, (modConfig) => {
    const styles = modConfig.modResults.resources?.style ?? [];
    const appTheme = styles.find((s) => s.$?.name === 'AppTheme');

    if (appTheme) {
      appTheme.item = appTheme.item ?? [];
      const existing = appTheme.item.find(
        (i) => i.$?.name === 'android:forceDarkAllowed'
      );
      if (existing) {
        existing._ = 'false';
      } else {
        appTheme.item.push({
          $: { name: 'android:forceDarkAllowed' },
          _: 'false',
        });
      }
    }

    return modConfig;
  });
};
