import { strict as assert } from "node:assert";
import { test } from "node:test";
import type { Request } from "express";
import { GuestLimiter } from "./limits.js";

function asRequest(session: string, ip = "1.2.3.4", judge?: string): Request {
  return {
    headers: {
      "x-koavo-session": session,
      "x-forwarded-for": ip,
      ...(judge === undefined ? {} : { "x-koavo-judge": judge }),
    },
    ip,
  } as unknown as Request;
}

test("a guest gets the stated number of checks and no more", async () => {
  const limiter = new GuestLimiter({ lessons: 3, checks: 2, liveVoiceSeconds: 10 });
  assert.equal((await limiter.take(asRequest("a"), "check")).ok, true);
  assert.equal((await limiter.take(asRequest("a"), "check")).ok, true);
  const third = await limiter.take(asRequest("a"), "check");
  assert.equal(third.ok, false);
  assert.match(third.reason, /still plays/, "it says the lesson keeps working");
});

test("the address is counted too, so clearing a cookie does not reset it", async () => {
  const limiter = new GuestLimiter({ lessons: 3, checks: 2, liveVoiceSeconds: 10 });
  await limiter.take(asRequest("first", "9.9.9.9"), "check");
  await limiter.take(asRequest("first", "9.9.9.9"), "check");
  const fresh = await limiter.take(asRequest("second", "9.9.9.9"), "check");
  assert.equal(fresh.ok, false);
});

test("a judge key is never blocked", async () => {
  const limiter = new GuestLimiter({ lessons: 1, checks: 1, liveVoiceSeconds: 1 }, new Set(["judge-key"]));
  await limiter.take(asRequest("j", "5.5.5.5", "judge-key"), "check");
  await limiter.take(asRequest("j", "5.5.5.5", "judge-key"), "check");
  const more = await limiter.take(asRequest("j", "5.5.5.5", "judge-key"), "check");
  assert.equal(more.ok, true, "a judge spends from a reserve nobody else touches");
});

test("a wrong judge key is treated as a guest", async () => {
  const limiter = new GuestLimiter({ lessons: 1, checks: 1, liveVoiceSeconds: 1 }, new Set(["judge-key"]));
  await limiter.take(asRequest("k", "6.6.6.6", "not-the-key"), "check");
  assert.equal((await limiter.take(asRequest("k", "6.6.6.6", "not-the-key"), "check")).ok, false);
});

test("lessons, checks and talking time are counted separately", async () => {
  const limiter = new GuestLimiter({ lessons: 1, checks: 5, liveVoiceSeconds: 5 });
  await limiter.take(asRequest("m"), "lesson");
  assert.equal((await limiter.take(asRequest("m"), "lesson")).ok, false);
  assert.equal((await limiter.take(asRequest("m"), "check")).ok, true, "checks are a separate allowance");
});
