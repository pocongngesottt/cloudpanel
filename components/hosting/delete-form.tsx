"use client";

import type { FormEvent } from "react";

export function DeleteForm({
  action,
  id,
  label,
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  label: string;
}) {
  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Hapus ${label}? Tindakan ini tidak dapat dibatalkan.`)) {
      event.preventDefault();
    }
  }

  return (
    <form action={action} onSubmit={confirmDelete}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="rounded-lg border border-rose-100 px-3 py-2 text-[10px] font-semibold text-rose-600 transition hover:bg-rose-50">Delete</button>
    </form>
  );
}
