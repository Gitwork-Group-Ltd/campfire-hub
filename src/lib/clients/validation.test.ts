import { describe, expect, it } from "vitest";
import { NAV_LABEL_MAX, sanitiseNavLabels, validateNewClient } from "./validation";

describe("validateNewClient", () => {
  it("requires a name and at least one feature", () => {
    const errors = validateNewClient({ name: "  ", workspaceLabel: "", accent: "", features: [] });
    expect(errors.name).toBeDefined();
    expect(errors.features).toBeDefined();
  });

  it("accepts a valid client", () => {
    const errors = validateNewClient({ name: "Nike", workspaceLabel: "Nike", accent: "#FF0000", features: ["home"] });
    expect(errors).toEqual({});
  });

  it("rejects a non-hex accent", () => {
    const errors = validateNewClient({ name: "Nike", workspaceLabel: "", accent: "red", features: ["home"] });
    expect(errors.accent).toBeDefined();
  });
});

describe("sanitiseNavLabels", () => {
  const enabled = ["home", "campaigns", "reports"];

  it("keeps labels only for enabled features", () => {
    const out = sanitiseNavLabels({ campaigns: "Activations", invoices: "Billing" }, enabled);
    expect(out).toEqual({ campaigns: "Activations" });
  });

  it("drops empty and whitespace-only labels so the default is used", () => {
    const out = sanitiseNavLabels({ home: "", campaigns: "   " }, enabled);
    expect(out).toEqual({});
  });

  it("trims and collapses internal whitespace", () => {
    const out = sanitiseNavLabels({ campaigns: "  Brand   Deals  " }, enabled);
    expect(out).toEqual({ campaigns: "Brand Deals" });
  });

  it("strips control characters", () => {
    const out = sanitiseNavLabels({ campaigns: "Bea\u0000con\u001f" }, enabled);
    expect(out).toEqual({ campaigns: "Beacon" });
  });

  it(`caps a label at ${NAV_LABEL_MAX} characters`, () => {
    const long = "x".repeat(NAV_LABEL_MAX + 10);
    const out = sanitiseNavLabels({ campaigns: long }, enabled);
    expect(out.campaigns).toHaveLength(NAV_LABEL_MAX);
  });

  it("ignores non-string values and missing input", () => {
    // @ts-expect-error exercising the runtime guard against bad input
    expect(sanitiseNavLabels({ campaigns: 42 }, enabled)).toEqual({});
    expect(sanitiseNavLabels(undefined, enabled)).toEqual({});
    expect(sanitiseNavLabels(null, enabled)).toEqual({});
  });
});
