const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

const defaultBlockList = config.resolver.blockList;

const clerkTmpPattern = /_tmp_\d+\/(android|ios)/;

if (defaultBlockList instanceof RegExp) {
  config.resolver.blockList = new RegExp(
    `${defaultBlockList.source}|${clerkTmpPattern.source}`,
    "i",
  );
} else if (Array.isArray(defaultBlockList)) {
  config.resolver.blockList = [...defaultBlockList, clerkTmpPattern];
} else {
  config.resolver.blockList = clerkTmpPattern;
}

module.exports = config;
