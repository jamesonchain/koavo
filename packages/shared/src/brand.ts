/**
 * Every user facing name and line lives here, so the product can be renamed
 * in one commit. Nothing else in the repo should hard code the name.
 */
export const brand = {
  name: "Koavo",
  pronunciation: "koh AH voh",
  tagline: "It watches you work and helps you get it right.",
  secondLine: "AI can do it for you. Koavo teaches you to do it yourself.",
  domainLabel: "koavo.app",
  supportEmail: "hello@koavo.app",
} as const;

export type Brand = typeof brand;
