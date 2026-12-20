"use client";

import Link from "next/link";
import Image from "next/image";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  SESSION_EXPIRED_EVENT,
  USER_UPDATED_EVENT,
  clearSession,
  getToken,
  getUser,
  hasStoredSession,
  isAuthenticated,
  isTokenExpired,
  updateStoredSession,
} from "@/lib/auth";
import { getCurrentUser } from "@/lib/api";
import {
  ROLES,
  filterNavigasiByRole,
  getDefaultRouteByRole,
  isRouteAllowedForRole,
} from "@/lib/permissions";
import AccessDeniedState from "@/components/AccessDeniedState";
import ProfileAvatar from "@/components/profile/ProfileAvatar";
import {
  LayoutDashboard,
  Package,
  ClipboardCheck,
  ArrowLeftRight,
  Handshake,
  History,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const NAVIGASI = [
  {
    judul: "MENU UTAMA",
    menu: [
      {
        nama: "Dashboard",
        url: "/dashboard",
        ikon: LayoutDashboard,
        allowedRoles: [ROLES.WAKASEK_SARPRAS],
      },
      {
        nama: "Master Inventaris",
        url: "/master-inventaris",
        ikon: Package,
        allowedRoles: [ROLES.WAKASEK_SARPRAS],
      },
      {
        nama: "Stok Opname",
        url: "/stok-opname",
        ikon: ClipboardCheck,
        allowedRoles: [ROLES.WAKASEK_SARPRAS],
      },
      {
        nama: "Perpindahan Aset",
        url: "/perpindahan-aset",
        ikon: ArrowLeftRight,
        allowedRoles: [ROLES.WAKASEK_SARPRAS],
      },
      {
        nama: "Peminjaman",
        url: "/peminjaman",
        ikon: Handshake,
        allowedRoles: [ROLES.WAKASEK_SARPRAS, ROLES.TATA_USAHA],
      },
      {
        nama: "Riwayat Aktivitas",
        url: "/riwayat-aktivitas",
        ikon: History,
        allowedRoles: [ROLES.WAKASEK_SARPRAS],
      },
    ],
  },
];

const IDLE_TIMEOUT_MS =
  Number(process.env.NEXT_PUBLIC_IDLE_TIMEOUT_MS) || 30 * 60 * 1000;

function MainLayoutContent({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const lastActivityRef = useRef(0);
  const redirectingRef = useRef(false);

  const redirectToSessionExpired = useCallback(() => {
    if (redirectingRef.current) return;
    redirectingRef.current = true;
    clearSession();
    setUser(null);
    router.replace("/session-expired");
  }, [router]);

  // 1. Memeriksa sesi login & menyinkronkan user aktif
  useEffect(() => {
    setMounted(true);
    redirectingRef.current = false;

    function syncSessionUser() {
      if (!isAuthenticated()) {
        if (hasStoredSession()) {
          redirectToSessionExpired();
          setReady(true);
          return;
        }

        setUser(null);
        router.replace("/login");
        setReady(true);
        return;
      }

      setUser(getUser());
      setReady(true);
    }

    syncSessionUser();
    window.addEventListener("storage", syncSessionUser);
    window.addEventListener(USER_UPDATED_EVENT, syncSessionUser);
    window.addEventListener(SESSION_EXPIRED_EVENT, redirectToSessionExpired);

    return () => {
      window.removeEventListener("storage", syncSessionUser);
      window.removeEventListener(USER_UPDATED_EVENT, syncSessionUser);
      window.removeEventListener(
        SESSION_EXPIRED_EVENT,
        redirectToSessionExpired
      );
    };
  }, [router, pathname, redirectToSessionExpired]);

  // 1b. Verifikasi token ke server saat sesi aktif
  useEffect(() => {
    if (!ready || !isAuthenticated()) return;

    const controller = new AbortController();

    getCurrentUser(getToken())
      .then((res) => {
        if (res?.user) {
          updateStoredSession({ user: res.user });
          setUser(res.user);
        }
      })
      .catch(() => {
        // Penanganan 401 sudah dilakukan terpusat di apiRequest; abaikan error jaringan.
      });

    return () => controller.abort();
  }, [ready, pathname]);

  // 1c. Deteksi ketidakaktifan pengguna & kedaluwarsa token berkala
  useEffect(() => {
    if (!ready || !isAuthenticated()) return;

    lastActivityRef.current = Date.now();

    function updateActivity() {
      lastActivityRef.current = Date.now();
    }

    function checkSessionValidity() {
      const token = getToken();
      if (!token || isTokenExpired(token)) {
        redirectToSessionExpired();
        return;
      }

      if (Date.now() - lastActivityRef.current >= IDLE_TIMEOUT_MS) {
        redirectToSessionExpired();
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        checkSessionValidity();
      }
    }

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
    ];

    activityEvents.forEach((eventName) => {
      window.addEventListener(eventName, updateActivity, { passive: true });
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const intervalId = window.setInterval(checkSessionValidity, 30 * 1000);

    return () => {
      activityEvents.forEach((eventName) => {
        window.removeEventListener(eventName, updateActivity);
      });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.clearInterval(intervalId);
    };
  }, [ready, redirectToSessionExpired]);

  // 2. Menutup menu mobile ketika berpindah halaman
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // 3. Logout
  function handleLogout() {
    clearSession();
    setUser(null);
    router.replace("/login");
  }

  // 4. Menampilkan loading
  if (!mounted || !ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Memeriksa sesi login...
      </div>
    );
  }

  if (!isAuthenticated()) return null;

  const namaUser = user?.nama || "Pengguna SIMA";
  const roleUser = user?.role || "-";
  const defaultRoute = getDefaultRouteByRole(user?.role);
  const navigasiTampil = filterNavigasiByRole(NAVIGASI, user?.role);
  const routeAllowed = isRouteAllowedForRole(NAVIGASI, pathname, user?.role);

  // 5. Render navigasi
  function renderNavigasi() {
    return navigasiTampil.map((grup) => (
      <div key={grup.judul}>
        <p className="mb-3 px-3 text-[9px] font-bold tracking-widest text-slate-400">
          {grup.judul}
        </p>

        <div className="space-y-1">
          {grup.menu.map((menu) => {
            const aktif =
              pathname === menu.url ||
              pathname.startsWith(`${menu.url}/`);

            const Ikon = menu.ikon;

            return (
              <div key={menu.url}>
                <Link
                  href={menu.url}
                  className={`flex h-11 items-center gap-3 rounded-lg px-3 text-xs font-medium transition-colors ${
                    aktif
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Ikon size={18} strokeWidth={1.8} />

                  <span>{menu.nama}</span>

                  {aktif && (
                    <span className="ml-auto text-blue-100">●</span>
                  )}
                </Link>

                {Array.isArray(menu.submenu) && menu.submenu.length > 0 && (
                  <div className="mt-1 space-y-1 pl-7">
                    {menu.submenu.map((sub) => {
                      const subAktif =
                        pathname === sub.url ||
                        pathname.startsWith(`${sub.url}/`);

                      return (
                        <Link
                          key={sub.url}
                          href={sub.url}
                          className={`flex h-9 items-center rounded-lg px-3 text-xs font-medium transition-colors ${
                            subAktif
                              ? "bg-blue-50 text-blue-700"
                              : "text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <span>{sub.nama}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    ));
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 print:min-h-0 print:bg-white">
      <div className="flex min-h-screen print:block print:min-h-0">
        {/* SIDEBAR DESKTOP */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-screen print:hidden">
          {/* LOGO */}
          <Link
            href={defaultRoute}
            className="flex h-[88px] shrink-0 items-center gap-3 border-b border-slate-100 px-5"
          >
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
              <Image
                src="/logo.svg"
                alt="Logo SIMA"
                width={40}
                height={40}
                className="h-full w-full object-contain"
                priority
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-blue-700">
                SIMA
              </p>

              <p className="mt-1 text-[10px] leading-4 text-slate-500">
                Sistem Manajemen Inventaris
              </p>
            </div>
          </Link>

          {/* NAVIGASI */}
          <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
            {renderNavigasi()}
          </nav>

          {/* FOOTER SIDEBAR */}
          <div className="shrink-0 border-t border-slate-100 p-4 text-[10px] text-slate-400">
            SIMA · Sistem Manajemen Inventaris
          </div>
        </aside>

        {/* AREA KANAN */}
        <div className="flex min-w-0 flex-1 flex-col print:block">
          {/* HEADER */}
          <header className="sticky top-0 z-30 flex min-h-[88px] shrink-0 flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8 print:hidden">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              {/* BUTTON MENU MOBILE */}
              <button
                type="button"
                onClick={() =>
                  setMobileMenuOpen((value) => !value)
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 lg:hidden"
                aria-label={
                  mobileMenuOpen ? "Tutup menu" : "Buka menu"
                }
              >
                {mobileMenuOpen ? (
                  <X size={20} />
                ) : (
                  <Menu size={20} />
                )}
              </button>
            </div>

            {/* PROFIL */}
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/edit-profil"
                title="Edit Profil"
                className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors hover:bg-slate-100"
              >
                <ProfileAvatar
                  nama={namaUser}
                  fotoProfil={user?.foto_profil}
                  sizeClass="h-10 w-10"
                  textClass="text-sm"
                />

                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-slate-800">
                    {namaUser}
                  </p>

                  <p className="mt-0.5 text-[10px] font-medium text-[#004AC6]">
                    {roleUser}
                  </p>
                </div>
              </Link>

              {/* BUTTON LOGOUT */}
              <button
                type="button"
                onClick={handleLogout}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Keluar"
                aria-label="Keluar dari akun"
              >
                <LogOut size={18} />
              </button>
            </div>
          </header>

          {/* MENU MOBILE */}
          {mobileMenuOpen && (
            <div className="fixed inset-0 top-[88px] z-40 bg-slate-900/40 backdrop-blur-[2px] lg:hidden print:hidden">
              {/* BACKDROP */}
              <button
                type="button"
                className="absolute inset-0 cursor-default"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
              />

              {/* SIDEBAR MOBILE */}
              <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl">
                <nav className="flex-1 space-y-7 overflow-y-auto px-3 py-6">
                  {renderNavigasi()}
                </nav>

                <div className="border-t border-slate-100 p-4 text-[10px] text-slate-400">
                  SIMA · Sistem Manajemen Inventaris
                </div>
              </div>
            </div>
          )}

          {/* KONTEN HALAMAN */}
          <main className="min-w-0 flex-1">
            {routeAllowed ? children : <AccessDeniedState />}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function MainLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
          Memeriksa sesi login...
        </div>
      }
    >
      <MainLayoutContent>
        {children}
      </MainLayoutContent>
    </Suspense>
  );
}