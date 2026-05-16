"use client";

import type { PropsWithChildren } from "react";
import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";

export function Providers({ children }: PropsWithChildren) {
  return (
    <SessionProvider>
      {children}
      <Toaster richColors position="top-right" closeButton />
    </SessionProvider>
  );
}
