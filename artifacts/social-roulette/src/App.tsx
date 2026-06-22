import { Switch, Route, Router as WouterRouter, useLocation, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, Show, SignIn, SignUp } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";

import Home from "@/pages/home";
import Setup from "@/pages/setup";
import Chat from "@/pages/chat";
import History from "@/pages/history";
import Profile from "@/pages/profile";
import Stats from "@/pages/stats";
import Landing from "@/pages/landing";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const isDevKey = clerkPubKey?.startsWith("pk_test_") ?? true;
const clerkProxyUrl = isDevKey ? undefined : `${window.location.origin}/api/__clerk`;

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk" as const,
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: `${window.location.origin}${basePath}`,
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#C4391B",
    colorForeground: "#1a1008",
    colorMutedForeground: "#6b5c4e",
    colorDanger: "#dc2626",
    colorBackground: "#F5F2EC",
    colorInput: "#ede9e2",
    colorInputForeground: "#1a1008",
    colorNeutral: "#d4cdc4",
    fontFamily: "'DM Sans', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-[#F5F2EC] rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl border border-[#d4cdc4]",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "font-serif text-[#1a1008]",
    headerSubtitle: "text-[#6b5c4e]",
    formFieldLabel: "text-[#1a1008] font-medium",
    footerActionLink: "text-[#C4391B] hover:text-[#a33016] font-medium",
    footerActionText: "text-[#6b5c4e]",
    dividerText: "text-[#6b5c4e]",
    formButtonPrimary: "bg-[#C4391B] hover:bg-[#a33016] text-white font-semibold",
    formFieldInput: "bg-[#ede9e2] border-[#d4cdc4] text-[#1a1008]",
    footerAction: "bg-transparent",
    dividerLine: "bg-[#d4cdc4]",
    alert: "bg-red-50 border-red-200",
    socialButtonsBlockButton: "border border-[#d4cdc4] bg-white hover:bg-[#ede9e2]",
  },
};

function SignInPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </div>
  );
}

function SignUpPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4">
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </div>
  );
}

function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/home" />
      </Show>
      <Show when="signed-out">
        <Landing />
      </Show>
    </>
  );
}

function Router() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey!}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        signIn: { start: { title: "Welcome back", subtitle: "Sign in to Social Roulette" } },
        signUp: { start: { title: "Join Social Roulette", subtitle: "One great conversation a day" } },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Switch>
            <Route path="/" component={HomeRedirect} />
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />
            <Route path="/setup" component={Setup} />
            <Route path="/home">
              <Layout><Home /></Layout>
            </Route>
            <Route path="/chat/:matchId">
              <Layout><Chat /></Layout>
            </Route>
            <Route path="/history">
              <Layout><History /></Layout>
            </Route>
            <Route path="/profile">
              <Layout><Profile /></Layout>
            </Route>
            <Route path="/stats">
              <Layout><Stats /></Layout>
            </Route>
            <Route component={NotFound} />
          </Switch>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <Router />
    </WouterRouter>
  );
}

export default App;
