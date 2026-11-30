import assert from "node:assert/strict";
import { test } from "node:test";
import { onboardingSchema } from "../validations/auth.schema.ts";
import { updateCognitoToken } from "../lib/auth/token-session.ts";

const organisation = { name: "Example", email: "office@example.com", phone: "+91 9000012345", address: "Street 1", city: "Delhi", state: "Delhi", pincode: "110001", country: "India" };

test("onboarding requires details for business and Other types", () => {
  assert.equal(onboardingSchema.safeParse({ userType: "normal" }).success, true);
  assert.equal(onboardingSchema.safeParse({ userType: "other", otherUserType: " " }).success, false);
  assert.equal(onboardingSchema.parse({ userType: "other", otherUserType: " Consultant " }).otherUserType, "Consultant");
  for (const userType of ["dealer", "oem", "epc"]) {
    assert.equal(onboardingSchema.safeParse({ userType }).success, false);
    assert.equal(onboardingSchema.safeParse({ userType, organisation }).success, true);
    assert.equal(onboardingSchema.safeParse({ userType, organisation: { ...organisation, email: "invalid" } }).success, false);
  }
  assert.equal(onboardingSchema.safeParse({ userType: "normal", isAccountVerified: true }).success, false);
});

test("initial sign-in stores Cognito tokens; valid sessions do not refresh", async () => {
  const account = { provider: "cognito", providerAccountId: "subject", type: "oidc", access_token: "access", refresh_token: "refresh", expires_at: 5000 };
  const token = await updateCognitoToken({ sub: "subject" }, account, () => { throw new Error("Unexpected refresh"); }, 1000_000);
  assert.equal(token.accessToken, "access");
  assert.equal(token.refreshToken, "refresh");
  assert.equal(await updateCognitoToken(token, null, () => { throw new Error("Unexpected refresh"); }, 1000_000), token);
});

test("expired access tokens refresh and preserve or rotate the refresh token", async () => {
  const token = { sub: "subject", accessToken: "expired", refreshToken: "refresh", accessTokenExpires: 900 };
  const next = await updateCognitoToken(token, null, async (value) => {
    assert.equal(value, "refresh"); return { access_token: "new-access", expires_in: 3600 };
  }, 1000_000);
  assert.equal(next.accessToken, "new-access");
  assert.equal(next.accessTokenExpires, 4600);
  assert.equal(next.refreshToken, "refresh");
  const rotated = await updateCognitoToken(token, null, async () => ({ access_token: "new-access", expires_in: 3600, refresh_token: "rotated" }), 1000_000);
  assert.equal(rotated.refreshToken, "rotated");
});

test("failed, malformed, or missing refresh credentials require a new sign-in", async () => {
  const expired = { accessToken: "expired", refreshToken: "refresh", accessTokenExpires: 900 };
  for (const exchange of [async () => { throw new Error("rejected"); }, async () => ({ access_token: "invalid", expires_in: -1 })]) {
    const token = await updateCognitoToken(expired, null, exchange, 1000_000);
    assert.equal(token.error, "RefreshTokenError"); assert.equal(token.accessToken, undefined);
  }
  const missing = await updateCognitoToken({ accessToken: "expired", accessTokenExpires: 900 }, null, async () => { throw new Error("must not call"); }, 1000_000);
  assert.equal(missing.error, "RefreshTokenError");
});

test("local login rejects cross-site, missing-origin, and non-JSON submissions", async () => {
  const { isSameOriginLogin } = await import("../lib/auth/request-origin.ts");
  assert.equal(isSameOriginLogin("http://localhost:3001", "application/json;charset=utf-8", "http://localhost:3001"), true);
  assert.equal(isSameOriginLogin("https://other.example", "application/json", "http://localhost:3001"), false);
  assert.equal(isSameOriginLogin(null, "application/json", "http://localhost:3001"), false);
  assert.equal(isSameOriginLogin("http://localhost:3001", "application/x-www-form-urlencoded", "http://localhost:3001"), false);
});
