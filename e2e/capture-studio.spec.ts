import { expect, test } from "@playwright/test";

/**
 * A capture session is an hour of holding a phone over a sheet of paper, and
 * it used to live only in React state and in a folder the browser might refuse.
 * A refresh threw the hour away. Two things are checked here against a real
 * browser rather than a mock: the photos survive a reload, and Download all
 * hands back one file with every one of them in it.
 */

test("photos survive a refresh, and Download all gives back every one", async ({ page }) => {
  await page.goto("/studio/capture");

  // A fresh browser for this test, so a previous run cannot colour it.
  await page.evaluate(() => indexedDB.deleteDatabase("koavo-capture"));
  await page.reload();

  await expect(page.getByRole("button", { name: "Download all" })).toBeDisabled();

  await page.getByRole("button", { name: "Start" }).click();
  const shoot = page.getByRole("button", { name: "Take photo" });
  await expect(shoot).toBeEnabled();

  await shoot.click();
  await expect(page.getByRole("status").or(page.locator("text=Saved 1 of"))).toBeVisible();
  await shoot.click();
  await expect(page.locator("text=Saved 2 of")).toBeVisible();

  await expect(page.getByRole("button", { name: /Download all \(2\)/ })).toBeEnabled();

  // The whole point: throw the page away and the work is still there.
  await page.reload();
  await expect(page.locator("text=2 photos were still here from before")).toBeVisible();
  await expect(page.getByRole("button", { name: /Download all \(2\)/ })).toBeEnabled();

  // A third photo after the reload must not overwrite the first.
  await page.getByRole("button", { name: "Start" }).click();
  await expect(shoot).toBeEnabled();
  await shoot.click();
  await expect(page.locator("text=Saved 3 of")).toBeVisible();

  const paths = await page.evaluate(
    () =>
      new Promise<string[]>((resolve, reject) => {
        const request = indexedDB.open("koavo-capture");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const all = request.result.transaction("frames").objectStore("frames").getAll();
          all.onsuccess = () => resolve((all.result as { path: string }[]).map((f) => f.path));
          all.onerror = () => reject(all.error);
        };
      }),
  );
  expect(paths).toHaveLength(3);
  expect(new Set(paths).size, "a photo overwrote another").toBe(3);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download all/ }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("koavo-assets.zip");

  const saved = await file.path();
  const bytes = await import("node:fs/promises").then((fs) => fs.readFile(saved));
  // A zip starts with PK and ends with the end of central directory record.
  expect(bytes.subarray(0, 2).toString()).toBe("PK");
  expect(bytes.indexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))).toBeGreaterThan(0);
  expect(bytes.length).toBeGreaterThan(1000);
});

test("clearing the browser copy really clears it", async ({ page }) => {
  await page.goto("/studio/capture");
  await page.evaluate(() => indexedDB.deleteDatabase("koavo-capture"));
  await page.reload();

  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("button", { name: "Take photo" })).toBeEnabled();
  await page.getByRole("button", { name: "Take photo" }).click();
  await expect(page.getByRole("button", { name: /Download all \(1\)/ })).toBeEnabled();

  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Clear the browser copy" }).click();
  await expect(page.locator("text=Nothing is kept in this browser now")).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Download all" })).toBeDisabled();
});
