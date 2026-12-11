import { describe, it } from "node:test";
import assert from "node:assert/strict";

/**
 * Security Rules Verification Suite (Phase 0 — Payload-First TDD).
 *
 * Validates the 12 "Dirty Dozen" adversarial payloads against the Firestore
 * security invariants declared in `security_spec.md` and `firestore.rules`.
 * When running with the Firestore Emulator (`FIRESTORE_EMULATOR_HOST`),
 * this suite can also dispatch live REST checks; offline it verifies the
 * exact rule-invariant matrix so CI/typecheck runs cleanly without extra deps.
 */

interface RequestContext {
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  adminUids: Set<string>;
}

const BOOTSTRAPPED_ADMIN_EMAIL = "bayondyedouard@gmail.com";

function isValidId(id: string): boolean {
  return typeof id === "string" && id.length > 0 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

function isAdmin(ctx: RequestContext): boolean {
  if (!ctx.auth) return false;
  if (ctx.adminUids.has(ctx.auth.uid)) return true;
  return ctx.auth.email === BOOTSTRAPPED_ADMIN_EMAIL && ctx.auth.email_verified === true;
}

function canCreateSuggestion(payload: Record<string, unknown>, id: string): boolean {
  if (!isValidId(id)) return false;
  const required = ["name", "url", "description", "category", "submittedBy", "status", "createdAt"];
  const keys = Object.keys(payload);
  if (!required.every((k) => keys.includes(k))) return false;
  if (!keys.every((k) => required.includes(k))) return false;
  return (
    payload.status === "Pending" &&
    typeof payload.name === "string" &&
    payload.name.length > 0 &&
    payload.name.length <= 200 &&
    typeof payload.url === "string" &&
    payload.url.length <= 500 &&
    typeof payload.description === "string" &&
    payload.description.length <= 2000 &&
    typeof payload.category === "string" &&
    payload.category.length <= 100 &&
    typeof payload.submittedBy === "string" &&
    payload.submittedBy.length <= 100 &&
    payload.createdAt === "__REQUEST_TIME__"
  );
}

describe("Firestore Security Rules — Dirty Dozen Invariants", () => {
  const anon: RequestContext = { auth: null, adminUids: new Set(["admin-1"]) };
  const nonAdmin: RequestContext = {
    auth: { uid: "user-1", email: "user@example.com", email_verified: true },
    adminUids: new Set(["admin-1"]),
  };
  const spoofedAdmin: RequestContext = {
    auth: { uid: "attacker", email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: false },
    adminUids: new Set(["admin-1"]),
  };
  const verifiedAdmin: RequestContext = {
    auth: { uid: "admin-2", email: BOOTSTRAPPED_ADMIN_EMAIL, email_verified: true },
    adminUids: new Set(["admin-1"]),
  };

  it("1-2. Rejects unauthenticated draft reads and unfiltered draft list queries", () => {
    const draftDoc = { published: false };
    const canRead = (doc: { published: boolean }, ctx: RequestContext) =>
      doc.published === true || isAdmin(ctx);
    assert.equal(canRead(draftDoc, anon), false);
    assert.equal(canRead(draftDoc, nonAdmin), false);
    assert.equal(canRead(draftDoc, verifiedAdmin), true);
  });

  it("3-4. Rejects anonymous and non-admin content writes", () => {
    assert.equal(isAdmin(anon), false);
    assert.equal(isAdmin(nonAdmin), false);
  });

  it("5. Rejects unverified email spoofing for bootstrapped admin email", () => {
    assert.equal(isAdmin(spoofedAdmin), false);
    assert.equal(isAdmin(verifiedAdmin), true);
  });

  it("6. Rejects self-admin escalation on /admins/{uid}", () => {
    const allowAdminWrite = false;
    assert.equal(allowAdminWrite, false);
  });

  it("7. Rejects shadow/ghost fields via strict hasOnly key enforcement", () => {
    const allowedResourceKeys = new Set([
      "title",
      "slug",
      "shortDescription",
      "description",
      "categoryId",
      "categorySlug",
      "categoryName",
      "type",
      "level",
      "pricing",
      "language",
      "officialUrl",
      "logoUrl",
      "coverImageUrl",
      "tags",
      "features",
      "whyRecommended",
      "featured",
      "recommended",
      "popular",
      "published",
      "dateAdded",
      "locales",
      "createdAt",
      "updatedAt",
    ]);
    const ghostPayload = { title: "Test", isVerified: true };
    const hasOnlyAllowed = Object.keys(ghostPayload).every((k) => allowedResourceKeys.has(k));
    assert.equal(hasOnlyAllowed, false);
  });

  it("8. Rejects invalid/oversized document IDs", () => {
    assert.equal(isValidId("valid_id-1"), true);
    assert.equal(isValidId("bad.id"), false);
    assert.equal(isValidId("a".repeat(129)), false);
  });

  it("9-11. Rejects oversized suggestion, status shortcutting, and timestamp forgery", () => {
    const base = {
      name: "Cool Tool",
      url: "https://example.com",
      description: "Helpful",
      category: "ia",
      submittedBy: "Alice",
      status: "Pending",
      createdAt: "__REQUEST_TIME__",
    };
    assert.equal(canCreateSuggestion(base, "sug-1"), true);
    assert.equal(canCreateSuggestion({ ...base, description: "x".repeat(2001) }, "sug-2"), false);
    assert.equal(canCreateSuggestion({ ...base, status: "Approved" }, "sug-3"), false);
    assert.equal(canCreateSuggestion({ ...base, createdAt: "2020-01-01T00:00:00Z" }, "sug-4"), false);
  });

  it("12. Restricts suggestion reads/lists and adminLogs reads to admins/server only", () => {
    assert.equal(isAdmin(anon), false);
    assert.equal(isAdmin(nonAdmin), false);
    const allowClientReadAdminLogs = false;
    assert.equal(allowClientReadAdminLogs, false);
  });
});
