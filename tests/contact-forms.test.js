import { test } from "node:test";
import assert from "node:assert/strict";
import { validateEnquiry } from "../lib/forms.js";
import { MESSAGES } from "../lib/formOptions.js";
import { missingLegalDetails } from "../lib/legal.js";

const base = { fullName: "Ada Okafor", email: "ada@example.com", contactMethod: "Email", message: "Launch in Lagos." };

test("contact forms map onto stored enquiry types", () => {
  assert.equal(validateEnquiry({ ...base, form: "proposal" }).data.intent, "proposal");
  assert.equal(validateEnquiry({ ...base, form: "callback" }).data.intent, "call");
  assert.equal(validateEnquiry({ ...base, form: "enquiry" }).data.intent, "general");
  assert.equal(validateEnquiry({ ...base, form: "enquiry", service: "Creator or affiliate opportunity" }).data.intent, "creator");
});

test("company, role, service and budget are optional; budget is free text on proposals only", () => {
  const { data, errors } = validateEnquiry({ ...base, form: "proposal", budget: "NGN 5m – 10m" });
  assert.deepEqual(errors, {});
  assert.equal(data.budget, "NGN 5m – 10m");
  assert.equal(validateEnquiry({ ...base, form: "enquiry", budget: "x" }).data.budget, "");
});

test("validation uses the handbook messages", () => {
  const { errors } = validateEnquiry({ form: "enquiry", contactMethod: "Phone" });
  assert.equal(errors.fullName, MESSAGES.fullName);
  assert.equal(errors.email, MESSAGES.emailMissing);
  assert.equal(errors.phone, MESSAGES.phone);
  assert.equal(errors.message, MESSAGES.message);
  assert.equal(validateEnquiry({ ...base, email: "ada@" }).errors.email, MESSAGES.emailInvalid);
  assert.equal(validateEnquiry({ ...base, contactMethod: "Phone", phone: "0803 123 4567" }).errors.phone, MESSAGES.phone);
  assert.deepEqual(validateEnquiry({ ...base, contactMethod: "Phone", phone: "+234 803 123 4567" }).errors, {});
  assert.ok(validateEnquiry({ ...base, service: "Something else" }).errors.service);
  assert.ok(validateEnquiry({ ...base, contactMethod: "WhatsApp" }).errors.contactMethod);
});

test("missing policy details are listed until filled", () => {
  assert.ok(missingLegalDetails().includes("Full registered legal name"));
  const filled = {
    legalName: "x", businessAddress: "x", privacyEmail: "x", businessEmail: "x", dataProtectionOfficer: "x",
    effective: { privacy: "x", cookies: "x", terms: "x" }, processingLocations: "x",
    retention: { enquiries: "x", proposals: "x", creators: "x", logs: "x", marketing: "x", privacyRequests: "x" },
    noAutomatedDecisions: true, cookieInventoryVerified: true,
  };
  assert.deepEqual(missingLegalDetails(filled), []);
});
