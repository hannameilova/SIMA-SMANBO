"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";
import { clearSession } from "@/lib/auth";

function SessionExpiredIcon() {
  return (
    <div
      className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full bg-[#FFE2CC] sm:h-[60px] sm:w-[60px]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 28 28"
        className="h-7 w-7 text-[#522E14]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Padlock shackle */}
        <path d="M9.5 11.5V8.5a4.5 4.5 0 0 1 9 0v3" />
        {/* Padlock body */}
        <rect x="6" y="11.5" width="15" height="11.5" rx="2.5" />
        {/* Small clock badge at bottom-right */}
        <circle
          cx="20.5"
          cy="20.5"
          r="4.5"
          fill="#FFE2CC"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <path d="M20.5 18.4v2.1l1.4 0.9" strokeWidth="1.8" />
      </svg>
    </div>
  );
}

export default function SessionExpiredPage() {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    clearSession();
  }, []);

  function handleLoginAgain() {
    if (isNavigating) return;
    setIsNavigating(true);
    clearSession();
    router.replace("/login");
  }

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#F7F8FC] px-4 py-6 sm:px-6">
      <section
        aria-labelledby="session-expired-title"
        className="flex w-full max-w-[480px] flex-col items-center rounded-[18px] border border-[#E5E7EB] bg-white px-5 py-7 text-center shadow-[0_4px_20px_rgba(21,34,56,0.04)] sm:px-10 sm:py-10"
      >
        <SessionExpiredIcon />

        <h1
          id="session-expired-title"
          className="mt-4 text-lg font-bold leading-tight tracking-[-0.01em] text-[#152238] sm:mt-5 sm:text-[24px]"
        >
          Sesi Anda Telah Berakhir
        </h1>

        <p className="mt-2.5 text-xs leading-6 text-[#626262] sm:mt-3 sm:text-[15.5px] sm:leading-[1.6]">
          Demi keamanan data inventaris, sesi login Anda telah berakhir karena
          batas masa berlaku sesi atau tidak ada aktivitas. Silakan login
          kembali untuk melanjutkan.
        </p>

        <button
          type="button"
          onClick={handleLoginAgain}
          disabled={isNavigating}
          className="mt-6 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-[#1554E8] px-5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#1146C7] active:bg-[#0E3CB0] disabled:cursor-not-allowed disabled:opacity-80 sm:mt-7 sm:h-12 sm:text-[15px]"
        >
          {isNavigating ? (
            <Loader2 size={18} strokeWidth={2} className="animate-spin" />
          ) : (
            <LogIn size={18} strokeWidth={2} />
          )}
          <span>{isNavigating ? "Mengarahkan..." : "Login Kembali"}</span>
        </button>
      </section>
    </main>
  );
}
