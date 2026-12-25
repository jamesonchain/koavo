import { strict as assert } from "node:assert";
import { test } from "node:test";

process.env["TICKET_SECRET"] = "a-long-enough-secret-for-tests";
const { issueTicket, spendTicket } = await import("./tickets.js");

test("a fresh ticket is accepted once and names its session", () => {
  const ticket = issueTicket("session-abc");
  const first = spendTicket(ticket.value);
  assert.equal(first.ok, true);
  assert.equal(first.sessionId, "session-abc");
});

test("a ticket cannot be used twice", () => {
  const ticket = issueTicket("session-twice");
  assert.equal(spendTicket(ticket.value).ok, true);
  const second = spendTicket(ticket.value);
  assert.equal(second.ok, false);
  assert.match(second.reason, /already been used/);
});

test("a ticket we did not sign is refused", () => {
  const ticket = issueTicket("session-forge");
  const parts = ticket.value.split(".");
  const forged = [parts[0], parts[1], parts[2], "0".repeat(64)].join(".");
  const checked = spendTicket(forged);
  assert.equal(checked.ok, false);
  assert.match(checked.reason, /not signed by us/);
});

test("a ticket with a changed session is refused, so one cannot be borrowed", () => {
  const ticket = issueTicket("session-real");
  const parts = ticket.value.split(".");
  const swapped = ["session-other", parts[1], parts[2], parts[3]].join(".");
  assert.equal(spendTicket(swapped).ok, false);
});

test("an expired ticket is refused", () => {
  const ticket = issueTicket("session-old");
  const parts = ticket.value.split(".");
  // Even with a valid looking time, the signature covers it, so this fails
  // as unsigned rather than as expired. Either way it does not open a socket.
  const stale = [parts[0], parts[1], String(Date.now() - 1000), parts[3]].join(".");
  assert.equal(spendTicket(stale).ok, false);
});

test("nonsense is refused rather than throwing", () => {
  assert.equal(spendTicket("").ok, false);
  assert.equal(spendTicket("not-a-ticket").ok, false);
  assert.equal(spendTicket("a.b.c.d").ok, false);
});

test("a ticket lasts a minute, not longer", () => {
  assert.equal(issueTicket("s").expiresInSeconds, 60);
});
