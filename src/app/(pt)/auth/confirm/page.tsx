import { Suspense } from "react";
import type { Metadata } from "next";
import AuthConfirmClient from "./AuthConfirmClient";

export const metadata: Metadata = {
  title: "Confirmar Acesso | Applin",
  description: "Confirmação segura de acesso à sua conta no Applin.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthConfirmPage() {
  return (
    <div className="container mx-auto px-4 py-16 sm:py-24 max-w-lg">
      <Suspense
        fallback={
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-4 shadow-sm animate-pulse">
            <div className="h-12 w-12 mx-auto rounded-full bg-zinc-100 dark:bg-zinc-800" />
            <div className="h-6 w-48 mx-auto bg-zinc-200 dark:bg-zinc-800 rounded" />
            <div className="h-4 w-64 mx-auto bg-zinc-100 dark:bg-zinc-800 rounded" />
          </div>
        }
      >
        <AuthConfirmClient />
      </Suspense>
    </div>
  );
}
