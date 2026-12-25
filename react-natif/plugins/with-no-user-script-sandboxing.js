const { withXcodeProject } = require("expo/config-plugins");

/**
 * Xcode 15+ sandboxes Run Script phases by default. CocoaPods' "Copy Pods Resources"
 * script writes into ios/Pods, so the sandbox makes the app target fail to build.
 */
module.exports = function withNoUserScriptSandboxing(config) {
  return withXcodeProject(config, (modConfig) => {
    const configurations = modConfig.modResults.pbxXCBuildConfigurationSection();
    for (const key of Object.keys(configurations)) {
      const buildSettings = configurations[key].buildSettings;
      if (buildSettings && buildSettings.PRODUCT_NAME) {
        buildSettings.ENABLE_USER_SCRIPT_SANDBOXING = "NO";
      }
    }
    return modConfig;
  });
};
