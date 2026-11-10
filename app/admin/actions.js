"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminConfigured, checkPassword, endSession, requireAdmin, startSession } from "@/lib/admin/auth";
import { rateLimited, requestIp } from "@/lib/ratelimit";
import { safeRedirect } from "@/lib/url";
import { clean } from "@/lib/forms";
import {
  STATUS_IDS,
  addEnquiryNote,
  clearSampleData,
  deleteEnquiry,
  deleteEnquiryNote,
  loadSampleData,
  recordActivity,
  removeSubscriber,
  setEnquiryStatus,
} from "@/lib/admin/store";

// Only allow paths inside /admin on this site after login.
const safeNext = (v) => safeRedirect(v, "/admin", "/admin");

export async function login(_prev, formData) {
  if (!adminConfigured()) return { error: "Admin access isn't set up yet. Add ADMIN_PASSWORD to the environment and restart." };
  const ip = await requestIp();
  // There's one shared password, so also cap attempts across all IPs: a botnet rotating addresses
  // gets at most 40 guesses per 15 minutes in total.
  const [byIp, overall] = await Promise.all([rateLimited(`admin-login:${ip}`, 8, 15 * 60_000), rateLimited("admin-login:*", 40, 15 * 60_000)]);
  if (byIp || overall) return { error: "Too many attempts. Wait 15 minutes and try again." };
  if (!checkPassword(String(formData.get("password") || ""))) {
    console.warn(`[admin] failed sign-in from ${ip}`);
    return { error: "That password isn't right." };
  }
  await startSession();
  await recordActivity("admin", `Admin signed in from ${ip}`).catch(() => {});
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function updateStatus(id, status) {
  await requireAdmin();
  if (!STATUS_IDS.includes(status)) return { error: "Unknown status" };
  await setEnquiryStatus(String(id), status);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function bulkStatus(ids, status) {
  await requireAdmin();
  if (!STATUS_IDS.includes(status) || !Array.isArray(ids)) return { error: "Invalid request" };
  for (const id of ids.slice(0, 500)) await setEnquiryStatus(String(id), status);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function addNote(id, _prev, formData) {
  await requireAdmin();
  const text = clean(formData.get("note"), 2000, { multiline: true });
  if (!text) return { error: "Write a note first." };
  await addEnquiryNote(String(id), text);
  revalidatePath(`/admin/enquiries/${id}`);
  return { ok: true, at: Date.now() };
}

export async function removeNote(id, noteId) {
  await requireAdmin();
  await deleteEnquiryNote(String(id), String(noteId));
  revalidatePath(`/admin/enquiries/${id}`);
}

export async function removeEnquiry(id, backTo = "/admin/enquiries") {
  await requireAdmin();
  await deleteEnquiry(String(id));
  revalidatePath("/admin", "layout");
  redirect(safeNext(backTo));
}

export async function deleteSubscriber(id) {
  await requireAdmin();
  await removeSubscriber(String(id));
  revalidatePath("/admin", "layout");
}

export async function seedSample() {
  await requireAdmin();
  await loadSampleData();
  revalidatePath("/admin", "layout");
}

export async function clearSample() {
  await requireAdmin();
  await clearSampleData();
  revalidatePath("/admin", "layout");
}
