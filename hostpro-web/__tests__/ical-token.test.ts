import { icalToken, verifyIcalToken } from "@/lib/ical-token";

describe("jeton d'export iCal", () => {
  beforeAll(() => { process.env.ICAL_SECRET = "secret-de-test-ical"; });

  it("accepte le bon jeton", () => {
    expect(verifyIcalToken("prop_123", icalToken("prop_123"))).toBe(true);
  });
  it("refuse un jeton absent, tronqué ou d'un autre logement", () => {
    expect(verifyIcalToken("prop_123", null)).toBe(false);
    expect(verifyIcalToken("prop_123", icalToken("prop_123").slice(0, 31))).toBe(false);
    expect(verifyIcalToken("prop_123", icalToken("prop_456"))).toBe(false);
  });
  it("change si le secret change (rotation)", () => {
    const before = icalToken("prop_123");
    process.env.ICAL_SECRET = "autre-secret";
    expect(icalToken("prop_123")).not.toBe(before);
  });
});
