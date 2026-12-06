"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { adminConfigured, checkPassword, endSession, requireAdmin, startSession } from "@/lib/admin/auth";
import { rateLimited, requestIp } from "@/lib/ratelimit";
import { safeRedirect } from "@/lib/url";
import { clean, isEmail } from "@/lib/forms";
import { CURRENCIES, PRIORITY_IDS, parseTags } from "@/lib/admin/lead";
import {
  STATUS_IDS,
  addEnquiryNote,
  assignEnquiries,
  clearSampleData,
  deleteEnquiry,
  deleteEnquiryNote,
  loadSampleData,
  recordActivity,
  removeSubscriber,
  setEnquiryStatus,
  updateEnquiryContact,
  updateEnquiryLead,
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

// ---- Lead fields ----------------------------------------------------------------

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (v) => DATE_RE.test(v) && !Number.isNaN(new Date(`${v}T00:00:00Z`).getTime()) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);

export async function saveLead(id, _prev, formData) {
  await requireAdmin();
  const owner = clean(formData.get("owner"), 60);
  const priority = String(formData.get("priority") || "normal");
  const followUpOn = String(formData.get("followUpOn") || "").trim();
  const rawValue = String(formData.get("dealValue") || "").replace(/[,\s]/g, "");
  const dealCurrency = String(formData.get("dealCurrency") || "NGN");
  const tags = parseTags(formData.get("tags"));

  if (!PRIORITY_IDS.includes(priority)) return { error: "Choose a priority from the list." };
  if (followUpOn && !validDate(followUpOn)) return { error: "Enter the follow-up date as a real date." };
  if (!CURRENCIES.includes(dealCurrency)) return { error: "Choose NGN or USD." };
  let dealValue = null;
  if (rawValue) {
    dealValue = Number(rawValue);
    if (!Number.isFinite(dealValue) || dealValue < 0 || dealValue >= 1e13) return { error: "Enter the deal value as a positive number, e.g. 2500000." };
    dealValue = Math.round(dealValue * 100) / 100;
  }

  const saved = await updateEnquiryLead(String(id), { owner, priority, followUpOn, dealValue, dealCurrency, tags });
  if (!saved) return { error: "This enquiry no longer exists." };
  revalidatePath("/admin", "layout");
  return { ok: true, at: Date.now() };
}

export async function saveContact(id, _prev, formData) {
  await requireAdmin();
  const fields = {
    fullName: clean(formData.get("fullName"), 120),
    company: clean(formData.get("company"), 160),
    email: clean(formData.get("email"), 200).toLowerCase(),
    phone: clean(formData.get("phone"), 40),
    role: clean(formData.get("role"), 160),
  };
  if (fields.fullName.length < 2) return { error: "Enter the person's full name." };
  if (!isEmail(fields.email)) return { error: "Enter a valid email address." };
  if (fields.phone && !/^[+\d][\d\s()\-]{5,}$/.test(fields.phone)) return { error: "Enter the phone number with digits only, e.g. +234 803 123 4567." };
  const saved = await updateEnquiryContact(String(id), fields);
  if (!saved) return { error: "This enquiry no longer exists." };
  revalidatePath("/admin", "layout");
  return { ok: true, at: Date.now() };
}

export async function bulkAssign(ids, owner) {
  await requireAdmin();
  if (!Array.isArray(ids)) return { error: "Invalid request" };
  await assignEnquiries(ids.slice(0, 500), clean(owner, 60));
  revalidatePath("/admin", "layout");
  return { ok: true };
}
