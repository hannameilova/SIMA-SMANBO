"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, getUser } from "@/lib/auth";
import { getDefaultRouteByRole } from "@/lib/permissions";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    const user = getUser();
    router.replace(getDefaultRouteByRole(user?.role));
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#eef3fb] text-slate-500">
      Memuat SIMA...
    </main>
  );
}
