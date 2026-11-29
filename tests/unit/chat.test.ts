import { describe, expect, it } from "vitest";
import { ANSWERS, greetingFor, matchAnswer } from "@/lib/chat";

describe("chat matching", () => {
  it.each([
    ["How long does shipping take?", "shipping"],
    ["which straps for deadlifts", "straps"],
    ["Is this real money?", "test"],
  ])("%s → %s", (q, id) => {
    expect(matchAnswer(q).id).toBe(id);
  });

  it.each([
    "Can I return opened straps?",
    "I want a refund",
    "My order arrived damaged",
    "Can I talk to a person?",
    "Where is my order?",
  ])("sends '%s' to a human, even if it mentions a product", (q) => {
    const hit = matchAnswer(q);
    expect(hit.id).toBe("human");
    expect(hit.answer.handoff).toBe(true);
  });

  it("offers the team when it has no instant answer", () => {
    const hit = matchAnswer("Do you sponsor powerlifting meets?");
    expect(hit.id).toBe("unknown");
    expect(hit.answer.handoff).toBe(true);
  });

  it("uses the chip that was tapped", () => {
    for (const a of ANSWERS) expect(matchAnswer("", a.id).id).toBe(a.id);
  });

  it("greets visitors by the product they're looking at", () => {
    expect(greetingFor("/equipment/custom-lifting-straps")).toContain("Custom Lifting Straps");
    expect(greetingFor("/cart")).toMatch(/check out/i);
    expect(greetingFor("/")).toMatch(/helper/i);
  });
});
