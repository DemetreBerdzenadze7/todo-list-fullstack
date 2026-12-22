"use client";

import { signOut } from "next-auth/react";
import { LogOutIcon } from "@/components/ui/icons";

export default function SignOutButton() {
  return (
    <button
      type="button"
      aria-label="Sign out"
      onClick={() => signOut({ callbackUrl: "/sign-in" })}
      className="flex h-9 items-center gap-2 rounded-field border border-border bg-white/[0.04] px-3 text-label text-muted transition-colors hover:border-error/40 hover:text-error"
    >
      <LogOutIcon />
      <span className="hidden tablet:inline">Sign out</span>
    </button>
  );
}
