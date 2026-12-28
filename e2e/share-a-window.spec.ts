import { expect, test, type Page } from "@playwright/test";

/**
 * Work with me must send a real picture of the shared window.
 *
 * This failed on a real laptop: the preview stayed blank and every question
 * went out with no frame, because `setSharing(true)` is what puts the <video>
 * on the page, so `videoRef.current` was still null inside startSharing and the
 * stream was never attached to anything.
 *
 * So the test does not check that a video element exists. It checks that the
 * bytes of an actual frame reach the server, which is the only thing that
 * matters to an answer.
 */

/**
 * A stand in for the screen picker that returns a real MediaStream: a canvas
 * painted a known colour. Real frames, real pixels, no picker dialog.
 */
async function fakeASharedWindow(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const paint = (): void => {
      const context = canvas.getContext("2d");
      if (!context) return;
      // Not a flat fill: a flat image compresses to almost nothing, and we want
      // to be able to tell a real frame from an empty one by its size.
      for (let i = 0; i < 400; i += 1) {
        context.fillStyle = `hsl(${(i * 7) % 360} 70% 50%)`;
        context.fillRect((i * 37) % 1280, (i * 53) % 720, 40, 24);
      }
      context.fillStyle = "#000";
      context.font = "48px monospace";
      context.fillText("TypeError: total is not a function", 40, 400);
    };
    paint();
    setInterval(paint, 200);

    const stream = (canvas as HTMLCanvasElement & { captureStream(fps: number): MediaStream }).captureStream(10);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getDisplayMedia: () => Promise.resolve(stream),
        getUserMedia: () => Promise.resolve(stream),
      },
    });
  });
}

test("sharing a window sends a real frame with the question", async ({ page }) => {
  await fakeASharedWindow(page);

  // Catch the request rather than let it reach Sarvam. We are testing the
  // browser's half of this, and a reply we invent here costs nothing.
  const asked = page.waitForRequest((request) => request.url().includes("/api/work/ask"));
  await page.route("**/api/work/ask", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ok: true,
        say: "That is a test reply.",
        answer: {
          sees: "an editor",
          answer: "That is a test reply.",
          lookAt: "",
          snippet: "",
          confidence: 0.9,
          needs: "",
          risky: false,
          formulaBar: "",
        },
        trustworthy: true,
        grounded: 0.9,
        contradicted: 0.1,
        model: "gemma4",
        milliseconds: 100,
      }),
    });
  });

  await page.goto("/work");
  await page.getByRole("button", { name: "Share a window and start" }).click();

  // The preview is really showing something, not a blank box.
  //
  // Poll rather than read once. videoWidth stays 0 until the first frame is
  // decoded, which is a few milliseconds after the click and occasionally
  // longer on a loaded machine. Reading it immediately made this fail about
  // once in five full runs for a reason that had nothing to do with the bug
  // it is here to catch. It still fails, after ten seconds, if the frame
  // never arrives at all.
  await expect
    .poll(
      async () =>
        page.locator("video").evaluate((element) => {
          const video = element as HTMLVideoElement;
          return Math.min(video.videoWidth, video.videoHeight);
        }),
      { message: "the shared window never reached the preview", timeout: 10_000 },
    )
    .toBeGreaterThan(0);

  await page.getByLabel(/type a question/i).fill("why does my total show NaN");
  await page.getByRole("button", { name: /^ask$/i }).click();

  const request = await asked;
  const body = request.postDataJSON() as { frame?: string };

  expect(body.frame, "no frame was sent with the question").toBeTruthy();
  expect(body.frame).toMatch(/^data:image\/jpeg;base64,/);
  // A blank or unpainted canvas compresses to a few hundred bytes. A real
  // picture of a screen does not.
  expect(
    (body.frame ?? "").length,
    "the frame was sent but it is too small to be a real picture",
  ).toBeGreaterThan(20_000);
});
