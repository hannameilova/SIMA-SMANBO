"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CloudUpload,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import ProfileAvatar from "./ProfileAvatar";
import {
  deleteProfilePhotoRequest,
  updateProfilePhotoRequest,
} from "@/lib/api";

const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

export default function UbahFotoModal({
  isOpen,
  user,
  onClose,
  onSuccess,
}) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isBusy = isSaving || isDeleting;
  const hasSavedPhoto = Boolean(user?.foto_profil);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !isBusy) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  function validateAndSelectFile(file) {
    if (!file) return;

    setErrorMessage("");
    setConfirmDelete(false);

    const mimeValid = ALLOWED_TYPES.has(String(file.type || "").toLowerCase());
    const extValid = ALLOWED_EXTENSIONS.test(file.name || "");

    if (!mimeValid || !extValid) {
      setErrorMessage(
        "Format file tidak didukung. Gunakan foto berformat JPG, PNG, atau WEBP."
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setErrorMessage(
        "Ukuran file melebihi batas maksimal 2 MB. Silakan pilih foto lain."
      );
      return;
    }

    const nextPreview = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return nextPreview;
    });
    setSelectedFile(file);
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    validateAndSelectFile(file);
    event.target.value = "";
  }

  function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!isBusy) {
      setIsDragging(true);
    }
  }

  function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);

    if (isBusy) return;
    const file = event.dataTransfer?.files?.[0];
    validateAndSelectFile(file);
  }

  function triggerFilePicker() {
    if (!isBusy) {
      fileInputRef.current?.click();
    }
  }

  async function handleSavePhoto() {
    if (!selectedFile || isBusy) return;

    setErrorMessage("");
    setIsSaving(true);

    try {
      const response = await updateProfilePhotoRequest(selectedFile);
<<<<<<< HEAD
      onSuccess(response.user, response.message || "Foto profil berhasil diperbarui.");
=======
      onSuccess(
        response.user,
        response.message || "Foto profil berhasil diperbarui."
      );
>>>>>>> feature/stok-opname
      onClose();
    } catch (error) {
      setErrorMessage(
        error.message || "Gagal menyimpan foto profil. Silakan coba lagi."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeletePhoto() {
    if (!hasSavedPhoto || isBusy) return;

    setErrorMessage("");
    setIsDeleting(true);

    try {
      const response = await deleteProfilePhotoRequest();
<<<<<<< HEAD
      onSuccess(response.user, response.message || "Foto profil berhasil dihapus.");
=======
      onSuccess(
        response.user,
        response.message || "Foto profil berhasil dihapus."
      );
>>>>>>> feature/stok-opname
      onClose();
    } catch (error) {
      setErrorMessage(
        error.message || "Gagal menghapus foto profil. Silakan coba lagi."
      );
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-ubah-foto-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
<<<<<<< HEAD
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div>
=======
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
>>>>>>> feature/stok-opname
            <h2
              id="modal-ubah-foto-title"
              className="text-base font-bold text-slate-900"
            >
              Ubah Foto Profil
            </h2>
<<<<<<< HEAD
            <p className="mt-0.5 text-xs text-slate-500">
=======
            <p className="mt-0.5 truncate text-xs text-slate-500">
>>>>>>> feature/stok-opname
              {user?.nama || "Pengguna SIMA"}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-700 disabled:opacity-50"
            aria-label="Tutup modal"
          >
            <X size={16} />
          </button>
        </div>

        {/* PREVIEW AVATAR */}
        <div className="my-6 flex justify-center">
          <div className="relative">
            <ProfileAvatar
              nama={user?.nama}
              fotoProfil={user?.foto_profil}
              previewUrl={previewUrl}
              sizeClass="h-24 w-24"
              textClass="text-2xl"
            />
            <button
              type="button"
              onClick={triggerFilePicker}
              disabled={isBusy}
              title="Pilih foto"
              aria-label="Pilih foto baru"
              className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-white ring-2 ring-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              <Camera size={14} />
            </button>
          </div>
        </div>

        {/* AREA UNGGAH */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />

        <div
          role="button"
          tabIndex={0}
          onClick={triggerFilePicker}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              triggerFilePicker();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
            isDragging
              ? "border-blue-500 bg-blue-50/70"
              : "border-slate-200 bg-slate-50/40 hover:border-blue-400 hover:bg-blue-50/30"
          }`}
        >
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
            <CloudUpload size={20} />
          </div>
          <p className="text-xs font-semibold text-blue-600">
            Pilih atau unggah foto baru
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Format JPG, PNG, atau WEBP (maksimal 2 MB)
          </p>
          {selectedFile && (
            <p className="mt-2 max-w-full truncate rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              {selectedFile.name}
            </p>
          )}
        </div>

        {/* ERROR MESSAGE */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* HAPUS FOTO */}
        <div className="mt-4 flex flex-col items-center">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={!hasSavedPhoto || isBusy}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={14} />
              <span>Hapus Foto</span>
            </button>
          ) : (
<<<<<<< HEAD
            <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
=======
            <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5">
>>>>>>> feature/stok-opname
              <span className="text-xs font-medium text-red-700">
                Hapus foto profil saat ini?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={isBusy}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDeletePhoto}
                  disabled={isBusy}
                  className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {isDeleting && <Loader2 size={12} className="animate-spin" />}
                  <span>Ya, Hapus</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER MODAL */}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSavePhoto}
            disabled={!selectedFile || isBusy}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving && <Loader2 size={14} className="animate-spin" />}
            <span>{isSaving ? "Menyimpan..." : "Simpan Foto"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
