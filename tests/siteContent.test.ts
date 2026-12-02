import { describe, expect, it } from "vitest";
import { DEFAULT_SITE, legalEmail, mergeSite, productsEmail } from "@/lib/siteContent";
import { validateSiteContent } from "@/lib/siteContentValidation";

describe("per-page emails", () => {
  it("use the contact email when their own field is empty", () => {
    const site = mergeSite({ ...DEFAULT_SITE, contact: { ...DEFAULT_SITE.contact, email: "hi@example.com" } });
    expect(productsEmail(site)).toBe("hi@example.com");
    expect(legalEmail(site)).toBe("hi@example.com");
  });

  it("use their own email when it is set", () => {
    const site = mergeSite({ ...DEFAULT_SITE, productsEmail: "products@example.com", legalEmail: "legal@example.com" });
    expect(productsEmail(site)).toBe("products@example.com");
    expect(legalEmail(site)).toBe("legal@example.com");
  });

  it("stay empty after merging a saved copy that predates them", () => {
    const older: Partial<typeof DEFAULT_SITE> = { ...DEFAULT_SITE };
    delete older.productsEmail;
    delete older.legalEmail;
    const site = mergeSite(older);
    expect(site.productsEmail).toBe("");
    expect(site.legalEmail).toBe("");
  });
});

describe("validateSiteContent", () => {
  it("accepts empty per-page emails", () => {
    expect(validateSiteContent(DEFAULT_SITE).errors).toEqual([]);
  });

  it("rejects an invalid products email", () => {
    const { errors } = validateSiteContent({ ...DEFAULT_SITE, productsEmail: "not-an-email" });
    expect(errors.map((error) => error.path)).toContain("site.productsEmail");
  });

  it("keeps a valid legal email", () => {
    const { data } = validateSiteContent({ ...DEFAULT_SITE, legalEmail: "legal@example.com" });
    expect(data?.legalEmail).toBe("legal@example.com");
  });
});
