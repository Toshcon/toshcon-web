import assert from "node:assert/strict";
import { test } from "node:test";
import { inviteMemberSchema, receivedInvitationsSchema, organisationTeamSchema } from "../validations/membership.schema.ts";
import { organisationSchema } from "../validations/profile.schema.ts";

test("invitation requests normalize email without accepting privilege or organisation overrides", () => {
  assert.equal(inviteMemberSchema.parse({ email: " PERSON@EXAMPLE.COM " }).email, "person@example.com");
  assert.equal(inviteMemberSchema.safeParse({ email: "invalid" }).success, false);
  assert.equal(inviteMemberSchema.safeParse({ email: "person@example.com", role: "admin" }).success, false);
});

test("invitation and team responses preserve expiration and delivery state", () => {
  const id = "00000000-0000-4000-8000-000000000001";
  const expiresAt = "2026-12-10T10:00:00.000Z";
  assert.equal(receivedInvitationsSchema.parse({ data: [{ id, organisationName: "Example", expiresAt }] }).data[0].expiresAt, expiresAt);
  const team = organisationTeamSchema.parse({ data: { members: [], invitations: [{ id, email: "person@example.com", expiresAt, acceptedAt: null, revokedAt: null, lastSentAt: null }] } });
  assert.equal(team.data.invitations[0].lastSentAt, null);
  assert.equal(organisationSchema.shape.approvalStatus.safeParse("rejected").success, true);
  assert.equal(organisationSchema.shape.approvalStatus.safeParse("unknown").success, false);
});
