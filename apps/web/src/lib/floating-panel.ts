"use client";

/**
 * Document picture in picture, so the coach panel stays above the editor the
 * learner is actually working in. Chrome and Edge on the desktop only; it is
 * offered where it exists and simply not offered where it does not.
 */

interface PictureInPictureWindow {
  readonly document: Document;
  close(): void;
  addEventListener(type: "pagehide", listener: () => void): void;
}

interface DocumentPictureInPicture {
  requestWindow(options?: { width?: number; height?: number }): Promise<PictureInPictureWindow>;
  readonly window: PictureInPictureWindow | null;
}

function api(): DocumentPictureInPicture | undefined {
  if (typeof window === "undefined") return undefined;
  const candidate = (window as unknown as { documentPictureInPicture?: DocumentPictureInPicture })
    .documentPictureInPicture;
  return candidate && typeof candidate.requestWindow === "function" ? candidate : undefined;
}

export function canFloat(): boolean {
  return api() !== undefined;
}

/**
 * The panel is rendered by React into this window's body. Without the page's
 * own styles copied over it would arrive unstyled, so every stylesheet and
 * style tag is carried across.
 */
export async function openFloatingPanel(options: {
  width?: number;
  height?: number;
  onClose: () => void;
}): Promise<Document | undefined> {
  const pip = api();
  if (!pip) return undefined;

  const floating = await pip.requestWindow({
    width: options.width ?? 420,
    height: options.height ?? 560,
  });

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = Array.from(sheet.cssRules)
        .map((rule) => rule.cssText)
        .join("");
      const style = floating.document.createElement("style");
      style.textContent = rules;
      floating.document.head.append(style);
    } catch {
      // A stylesheet from another origin cannot be read, so it is linked instead.
      if (sheet.href !== null) {
        const link = floating.document.createElement("link");
        link.rel = "stylesheet";
        link.href = sheet.href;
        floating.document.head.append(link);
      }
    }
  }

  // Fonts are loaded from the page, so the variables come across with the class.
  floating.document.documentElement.className = document.documentElement.className;
  floating.document.body.className = "min-h-dvh bg-paper font-sans text-ink";
  floating.addEventListener("pagehide", options.onClose);

  return floating.document;
}

export function closeFloatingPanel(): void {
  api()?.window?.close();
}
