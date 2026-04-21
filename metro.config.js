const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Ensure web platform is included in the resolver
if (config.resolver && config.resolver.platforms) {
  if (!config.resolver.platforms.includes("web")) {
    config.resolver.platforms.push("web");
  }
} else if (config.resolver) {
  config.resolver.platforms = ["ios", "android", "web"];
}

module.exports = withNativeWind(config, { input: "./global.css" });
