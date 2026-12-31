/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { SplashGate } from "./Splash";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true } },
});

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("missing root element");

createRoot(rootEl).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SplashGate>
        <App />
      </SplashGate>
    </QueryClientProvider>
  </StrictMode>,
);
