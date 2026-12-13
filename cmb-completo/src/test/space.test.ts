import { describe, expect, it } from "vitest";

import { entryPathAfterLogin } from "@/lib/space";

describe("where sign-in lands", () => {
  it("shows the space picker when no space is remembered", () => {
    expect(entryPathAfterLogin(null)).toBe("/espacios");
  });

  it("goes straight to the remembered space", () => {
    expect(entryPathAfterLogin("business")).toBe("/");
    expect(entryPathAfterLogin("personal")).toBe("/personal");
  });
});
