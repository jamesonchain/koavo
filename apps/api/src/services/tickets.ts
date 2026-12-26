import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * The voice socket goes straight to Railway, not through the Next.js rewrite,
 * so it cannot carry our cookie. Instead the browser asks for a ticket over
 * the normal path and spends it on the socket within a minute.
 *
 * A ticket is signed, short lived and single use, so copying one out of a log
 * buys nothing.
 */
const lifetimeMs = 60_000;

function secret(): string {
  const value = process.env["TICKET_SECRET"];
  if (value === undefined || value.length < 16) {
    // A weak secret would make tickets forgeable, so refuse rather than pretend.
    throw new Error("TICKET_SECRET must be set to at least 16 characters.");
  }
  return value;
}

export interface Ticket {
  readonly value: string;
  readonly expiresInSeconds: number;
}

const spent = new Set<string>();

export function issueTicket(sessionId: string): Ticket {
  const nonce = randomBytes(12).toString("hex");
  const expiresAt = Date.now() + lifetimeMs;
  const body = `${sessionId}.${nonce}.${expiresAt}`;
  const signature = createHmac("sha256", secret()).update(body).digest("hex");
  return { value: `${body}.${signature}`, expiresInSeconds: Math.round(lifetimeMs / 1000) };
}

export interface TicketCheck {
  readonly ok: boolean;
  readonly sessionId: string;
  readonly reason: string;
}

export function spendTicket(value: string): TicketCheck {
  const parts = value.split(".");
  if (parts.length !== 4) return { ok: false, sessionId: "", reason: "That ticket is not readable." };
  const [sessionId = "", nonce = "", expiresAt = "", signature = ""] = parts;

  const expected = createHmac("sha256", secret()).update(`${sessionId}.${nonce}.${expiresAt}`).digest("hex");
  const given = Buffer.from(signature, "hex");
  const want = Buffer.from(expected, "hex");
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    return { ok: false, sessionId: "", reason: "That ticket is not signed by us." };
  }
  if (Number(expiresAt) < Date.now()) {
    return { ok: false, sessionId: "", reason: "That ticket has expired. Ask for another." };
  }
  if (spent.has(nonce)) {
    return { ok: false, sessionId: "", reason: "That ticket has already been used." };
  }

  spent.add(nonce);
  // Forget old nonces, so the set cannot grow without limit.
  if (spent.size > 5000) spent.clear();
  return { ok: true, sessionId, reason: "" };
}
