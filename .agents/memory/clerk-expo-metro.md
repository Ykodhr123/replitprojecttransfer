---
name: Clerk Expo Metro blocklist
description: Fix for Metro ENOENT crash when @clerk/expo creates temporary native dirs.
---

When `@clerk/expo` is installed, Metro tries to watch a temp directory (`_tmp_NNNN/android/src/main/java`) that doesn't exist, causing an ENOENT crash.

Fix in `metro.config.js`:

```js
const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);

const defaultBlockList = config.resolver.blockList;
const clerkTmpPattern = /_tmp_\d+\/(android|ios)/;

if (defaultBlockList instanceof RegExp) {
  config.resolver.blockList = new RegExp(
    `${defaultBlockList.source}|${clerkTmpPattern.source}`, "i",
  );
} else if (Array.isArray(defaultBlockList)) {
  config.resolver.blockList = [...defaultBlockList, clerkTmpPattern];
} else {
  config.resolver.blockList = clerkTmpPattern;
}
```

**Why:** `exclusionList` from `metro-config` is not available in Metro 0.83+ / Expo SDK 54 — calling it throws "exclusionList is not a function". Must use `config.resolver.blockList` directly.

**How to apply:** Add this to `metro.config.js` immediately when adding `@clerk/expo` to an Expo SDK 54 project.
