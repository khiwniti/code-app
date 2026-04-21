const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

if (config.resolver && config.resolver.platforms) {
  if (!config.resolver.platforms.includes("web")) {
    config.resolver.platforms.push("web");
  }
} else if (config.resolver) {
  config.resolver.platforms = ["ios", "android", "web"];
}

config.resolver.blockList = [
  /\.local\/.*/,
  /\.git\/.*/,
  /\.cache\/.*/,
];

config.watcher = config.watcher || {};
config.watcher.additionalExts = config.watcher.additionalExts || [];
config.watcher.healthCheck = config.watcher.healthCheck || {};
config.watcher.watchman = config.watcher.watchman || {};

module.exports = withNativeWind(config, { input: "./global.css" });
