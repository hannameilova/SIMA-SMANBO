"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  IdCard,
  KeyRound,
  Loader2,
  Lock,
} from "lucide-react";
import ProfileAvatar from "./ProfileAvatar";
import UbahFotoModal from "./UbahFotoModal";
import {
  changePasswordRequest,
  getCurrentUser,
  updateProfileRequest,
} from "@/lib/api";
import {
  USER_UPDATED_EVENT,
  getToken,
  getUser,
<<<<<<< HEAD
=======
  updateSessionUser,
>>>>>>> feature/stok-opname
  updateStoredSession,
} from "@/lib/auth";
import { getDefaultRouteByRole } from "@/lib/permissions";

function StatusBanner({ type, message }) {
  if (!message) return null;

  const isError = type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mt-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
        isError
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-emerald-200 bg-emerald-50 text-emerald-800"
      }`}
    >
      {isError ? (
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

function PasswordInputField({
  id,
  label,
  value,
  onChange,
  placeholder,
  showPassword,
  onToggleShow,
  icon: Icon,
  disabled,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold text-slate-700"
      >
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
          <Icon size={16} />
        </span>
        <input
          id={id}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete="off"
          className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-400"
        />
        <button
          type="button"
          onClick={onToggleShow}
          disabled={disabled}
          aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
          className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition-colors hover:text-slate-600 disabled:opacity-50"
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

export default function EditProfilView() {
  const router = useRouter();

  const [user, setUser] = useState(() => getUser());
  const [nama, setNama] = useState(() => getUser()?.nama || "");
  const [nip, setNip] = useState(() => getUser()?.nip || "");

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState({ type: "", message: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState({
    type: "",
    message: "",
  });

  const clearNotifications = useCallback(() => {
    setProfileStatus({ type: "", message: "" });
    setPasswordStatus({ type: "", message: "" });
  }, []);

  useEffect(() => {
    function handlePageShow(event) {
      if (event.persisted) {
        clearNotifications();
      }
    }

    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pageshow", handlePageShow);
      clearNotifications();
    };
  }, [clearNotifications]);

  useEffect(() => {
<<<<<<< HEAD
    const token = getToken();
    if (token) {
      getCurrentUser(token)
        .then((res) => {
          if (res?.user) {
            setUser(res.user);
            setNama(res.user.nama || "");
            setNip(res.user.nip || "");
            updateStoredSession({ user: res.user });
          }
=======
    const controller = new AbortController();
    const token = getToken();

    if (token) {
      getCurrentUser(token, controller.signal)
        .then((res) => {
          if (controller.signal.aborted || !res?.user) return;
          const serverUser = {
            id: res.user.id,
            nip: res.user.nip,
            nama: res.user.nama,
            role: res.user.role,
            foto_profil: res.user.foto_profil ?? null,
          };
          setUser(serverUser);
          setNama(serverUser.nama || "");
          setNip(serverUser.nip || "");
          updateSessionUser(serverUser);
>>>>>>> feature/stok-opname
        })
        .catch(() => {
          // 401 ditangani terpusat di apiRequest
        });
    }

    function handleUserUpdated() {
      const latestUser = getUser();
      if (latestUser) {
        setUser(latestUser);
      }
    }

    window.addEventListener(USER_UPDATED_EVENT, handleUserUpdated);
    return () => {
<<<<<<< HEAD
=======
      controller.abort();
>>>>>>> feature/stok-opname
      window.removeEventListener(USER_UPDATED_EVENT, handleUserUpdated);
    };
  }, []);

  function handleBack() {
    clearNotifications();
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(getDefaultRouteByRole(user?.role));
  }

  function handleResetProfile() {
    setNama(user?.nama || "");
    setNip(user?.nip || "");
    setProfileStatus({ type: "", message: "" });
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setProfileStatus({ type: "", message: "" });

    const trimmedNama = nama.trim();
    const trimmedNip = nip.trim();

    if (!trimmedNama) {
      setProfileStatus({
        type: "error",
        message: "Nama lengkap wajib diisi.",
      });
      return;
    }

    if (!trimmedNip) {
      setProfileStatus({
        type: "error",
        message: "Username (NIP) wajib diisi.",
      });
      return;
    }

    if (/\s/.test(trimmedNip)) {
      setProfileStatus({
        type: "error",
        message: "Username (NIP) tidak boleh mengandung spasi.",
      });
      return;
    }

    setIsSavingProfile(true);

    try {
      const response = await updateProfileRequest({
        nama: trimmedNama,
        nip: trimmedNip,
      });

      updateStoredSession({
        token: response.token,
        user: response.user,
      });

      setUser(response.user);
      setNama(response.user?.nama || trimmedNama);
      setNip(response.user?.nip || trimmedNip);
      setProfileStatus({
        type: "success",
        message: response.message || "Profil berhasil diperbarui.",
      });
    } catch (error) {
      setProfileStatus({
        type: "error",
        message: error.message || "Gagal memperbarui profil.",
      });
    } finally {
      setIsSavingProfile(false);
    }
  }

  function handlePhotoSuccess(updatedUser, message) {
    if (updatedUser) {
      updateStoredSession({ user: updatedUser });
      setUser(updatedUser);
    }
    setProfileStatus({
      type: "success",
      message,
    });
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setPasswordStatus({ type: "", message: "" });

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "Semua kolom password wajib diisi.",
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        message: "Password baru minimal 8 karakter.",
      });
      return;
    }

    if (!/[a-zA-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordStatus({
        type: "error",
        message: "Password baru harus memiliki kombinasi huruf dan angka.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        message: "Konfirmasi password baru tidak sama dengan password baru.",
      });
      return;
    }

    setIsSavingPassword(true);

    try {
      const response = await changePasswordRequest({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setPasswordStatus({
        type: "success",
        message: response.message || "Password berhasil diperbarui.",
      });
    } catch (error) {
      setPasswordStatus({
        type: "error",
        message: error.message || "Gagal memperbarui password.",
      });
    } finally {
      setIsSavingPassword(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* TOMBOL KEMBALI & HEADER HALAMAN */}
      <div>
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50"
        >
          <ArrowLeft size={14} />
          <span>Kembali</span>
        </button>

        <h1 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
<<<<<<< HEAD
          Edit Profil
=======
          Edit Profile
>>>>>>> feature/stok-opname
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
          Perbarui foto profil, nama lengkap, username (NIP), dan kata sandi
          Anda untuk keamanan akses SIMA SMAN 1 Bojonggede.
        </p>
      </div>

      {/* KARTU INFORMASI PROFIL */}
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-7">
        {/* BAGIAN ATAS CARD: AVATAR & IDENTITAS */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <ProfileAvatar
              nama={user?.nama}
              fotoProfil={user?.foto_profil}
              sizeClass="h-16 w-16"
              textClass="text-lg"
            />
            <button
              type="button"
              onClick={() => setIsPhotoModalOpen(true)}
              title="Ubah foto profil"
              aria-label="Ubah foto profil"
              className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-white ring-2 ring-white transition-colors hover:bg-blue-700"
            >
              <Camera size={12} />
            </button>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-slate-900">
              {user?.nama || "Pengguna SIMA"}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              {user?.role || "-"}
            </p>
          </div>
        </div>

        <hr className="my-6 border-slate-100" />

        {/* FORM INFORMASI PROFIL */}
        <form onSubmit={handleSaveProfile} noValidate>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* NAMA LENGKAP */}
            <div>
              <label
                htmlFor="nama-lengkap"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Nama Lengkap
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IdCard size={16} />
                </span>
                <input
                  id="nama-lengkap"
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  disabled={isSavingProfile}
                  placeholder="Masukkan nama lengkap"
                  maxLength={100}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
<<<<<<< HEAD
=======
              <p className="mt-1.5 text-[11px] text-slate-500">
                Nama ini ditampilkan pada laporan stok opname.
              </p>
>>>>>>> feature/stok-opname
            </div>

            {/* USERNAME (NIP) */}
            <div>
              <label
                htmlFor="username-nip"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Username (NIP)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <IdCard size={16} />
                </span>
                <input
                  id="username-nip"
                  type="text"
                  value={nip}
                  onChange={(e) => setNip(e.target.value)}
                  disabled={isSavingProfile}
                  placeholder="Masukkan NIP tanpa spasi"
                  maxLength={30}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-600 disabled:bg-slate-50 disabled:text-slate-400"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-slate-500">
                Gunakan Nomor Induk Pegawai (NIP) tanpa spasi.
              </p>
            </div>
          </div>

          <StatusBanner
            type={profileStatus.type}
            message={profileStatus.message}
          />

          <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleResetProfile}
              disabled={isSavingProfile}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
<<<<<<< HEAD
              {isSavingProfile && <Loader2 size={14} className="animate-spin" />}
=======
              {isSavingProfile && (
                <Loader2 size={14} className="animate-spin" />
              )}
>>>>>>> feature/stok-opname
              <span>{isSavingProfile ? "Menyimpan..." : "Simpan Profil"}</span>
            </button>
          </div>
        </form>
      </section>

      {/* CARD GANTI PASSWORD */}
      <section className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-7">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Ganti Password
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Gunakan kombinasi minimal 8 karakter dengan huruf dan angka untuk
            menjaga keamanan akun Anda.
          </p>
        </div>

        <hr className="my-5 border-slate-100" />

        <form onSubmit={handleChangePassword} noValidate>
          <div className="space-y-5">
            {/* PASSWORD SAAT INI */}
            <PasswordInputField
              id="current-password"
              label="Password Saat Ini"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini"
              showPassword={showCurrentPassword}
              onToggleShow={() => setShowCurrentPassword((v) => !v)}
              icon={Lock}
              disabled={isSavingPassword}
            />

            {/* PASSWORD BARU & KONFIRMASI */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <PasswordInputField
                id="new-password"
                label="Password Baru"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                showPassword={showNewPassword}
                onToggleShow={() => setShowNewPassword((v) => !v)}
                icon={KeyRound}
                disabled={isSavingPassword}
              />

              <PasswordInputField
                id="confirm-password"
                label="Konfirmasi Password Baru"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi password baru"
                showPassword={showConfirmPassword}
                onToggleShow={() => setShowConfirmPassword((v) => !v)}
                icon={KeyRound}
                disabled={isSavingPassword}
              />
            </div>
          </div>

          <StatusBanner
            type={passwordStatus.type}
            message={passwordStatus.message}
          />

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={isSavingPassword}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSavingPassword && (
                <Loader2 size={14} className="animate-spin" />
              )}
              <span>
                {isSavingPassword ? "Memperbarui..." : "Perbarui Password"}
              </span>
            </button>
          </div>
        </form>
      </section>

      {/* MODAL UBAH FOTO PROFIL */}
      {isPhotoModalOpen && (
        <UbahFotoModal
          isOpen={isPhotoModalOpen}
          user={user}
          onClose={() => setIsPhotoModalOpen(false)}
          onSuccess={handlePhotoSuccess}
        />
      )}
    </div>
  );
}
