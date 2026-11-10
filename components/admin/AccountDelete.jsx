"use client";

import { useActionState, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { deleteAccount } from "@/app/admin/accounts-actions";

// Deleting an account removes the login, sessions and campaign links for good, so it asks first.
export default function AccountDelete({ id, email }) {
  const [state, action, pending] = useActionState(deleteAccount, {});
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-red-700 hover:underline">
        <Trash2 className="size-3.5" aria-hidden="true" /> Delete account
      </button>
    );
  }

  return (
    <form action={action} className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
      <input type="hidden" name="id" value={id} />
      <p className="text-[12px] font-semibold text-red-800">Delete {email}? They lose access immediately. This can&apos;t be undone.</p>
      <div className="mt-2 flex gap-2">
        <button type="submit" disabled={pending} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-red-600 px-3 text-[12px] font-bold text-white hover:bg-red-700 disabled:opacity-60">
          {pending && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />} Delete
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="h-8 rounded-md px-3 text-[12px] font-semibold text-forest/70 hover:bg-white">
          Cancel
        </button>
      </div>
      {state?.error && <p role="alert" className="mt-2 text-[12px] font-semibold text-red-700">{state.error}</p>}
    </form>
  );
}
