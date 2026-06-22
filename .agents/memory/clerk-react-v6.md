---
name: Clerk React v6 auth components
description: Component API differences in @clerk/react v6 vs older docs; proxy URL rules.
---

In @clerk/react v6, conditional rendering components are NOT `SignedIn`/`SignedOut`. They were replaced with `Show`:

```tsx
import { Show } from "@clerk/react";

<Show when="signed-in"><...authenticated content...></Show>
<Show when="signed-out"><...public content...></Show>
```

**Why:** `SignedIn`/`SignedOut` were removed in v6; using them causes a Vite runtime error "does not provide an export named 'SignedIn'".

**Proxy URL rule:** Only set `proxyUrl` in production (pk_live_ keys). Dev instances (pk_test_ keys) must NOT use the proxy — it causes "failed to load Clerk JS" errors:

```tsx
const isDevKey = clerkPubKey?.startsWith("pk_test_") ?? true;
const clerkProxyUrl = isDevKey ? undefined : `${window.location.origin}/api/__clerk`;
```

**Why:** The proxy middleware comment explicitly says "Only active in production". Dev instances load Clerk JS directly from Clerk's CDN.

**How to apply:** Any time ClerkProvider is set up in a React/Vite web app, check these two things before wiring up appearance or routing.
