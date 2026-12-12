import { describe, expect, it } from "vitest";
import {
  balance,
  canRedeem,
  createSeed,
  masteryFor,
  nextStatus,
  suggestsAutonomy,
  InvalidTransitionError,
} from "./index";

describe("task state machine", () => {
  it("a task with automatic confirmation completes directly", () => {
    expect(nextStatus("in_progress", "finish", "auto")).toBe("completed");
  });
  it("a task that requires a guardian goes to the queue", () => {
    expect(nextStatus("in_progress", "finish", "guardian")).toBe("submitted");
  });
  it("sending back does not punish: it becomes 'try again'", () => {
    expect(nextStatus("submitted", "send_back")).toBe("try_again");
    expect(nextStatus("try_again", "retry")).toBe("in_progress");
  });
  it("does not allow approving something that was not submitted", () => {
    expect(() => nextStatus("scheduled", "approve")).toThrow(InvalidTransitionError);
  });
});

describe("points", () => {
  it("the balance is the sum of the child's ledger", () => {
    const entries = [
      { id: "1", childId: "a", amount: 10, reason: "task" as const, refId: "o1", createdBy: "x", at: "" },
      { id: "2", childId: "a", amount: -4, reason: "redemption" as const, refId: "r1", createdBy: "x", at: "" },
      { id: "3", childId: "b", amount: 99, reason: "task" as const, refId: "o2", createdBy: "x", at: "" },
    ];
    expect(balance(entries, "a")).toBe(6);
  });
  it("does not redeem without enough balance", () => {
    expect(canRedeem(30, 40)).toBe(false);
    expect(canRedeem(40, 40)).toBe(true);
  });
});

describe("skill mastery", () => {
  it("levels up by thresholds", () => {
    expect(masteryFor(0).label).toBe("Descobrindo");
    expect(masteryFor(5).label).toBe("Praticando");
    expect(masteryFor(15).label).toBe("Consigo sozinho");
    expect(masteryFor(30).label).toBe("Ensino os outros");
  });
  it("suggests autonomy from 'Consigo sozinho'", () => {
    expect(suggestsAutonomy(14)).toBe(false);
    expect(suggestsAutonomy(15)).toBe(true);
  });
});

describe("sample data", () => {
  it("produce an approval queue and positive balances", () => {
    const seed = createSeed(new Date("2026-12-03T18:00:00"));
    expect(seed.occurrences.some((o) => o.status === "submitted")).toBe(true);
    for (const c of seed.children) expect(balance(seed.points, c.id)).toBeGreaterThan(0);
  });
});
