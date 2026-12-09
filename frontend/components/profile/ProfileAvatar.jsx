"use client";

import { useState } from "react";
import { getUserInitials } from "@/lib/auth";
import { getMediaUrl } from "@/lib/api";

export default function ProfileAvatar({
  nama,
  fotoProfil,
  previewUrl = null,
  sizeClass = "h-10 w-10",
  textClass = "text-sm",
}) {
  const [imgError, setImgError] = useState(false);

  const resolvedUrl = previewUrl || (!imgError ? getMediaUrl(fotoProfil) : null);
  const initials = getUserInitials(nama);

  if (resolvedUrl) {
    return (
      <div
        className={`${sizeClass} shrink-0 overflow-hidden rounded-full bg-blue-100 ring-1 ring-slate-200/80`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={resolvedUrl}
          alt={`Foto profil ${nama || "pengguna"}`}
          className="h-full w-full object-cover"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} ${textClass} flex shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-700 ring-1 ring-blue-100`}
    >
      {initials}
    </div>
  );
}
