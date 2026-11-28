import { describe, expect, it } from "vitest";
import { computeTotals } from "@/lib/order-math";

describe("computeTotals", () => {
  it("sums quantity × price and adds delivery fee", () => {
    expect(computeTotals([{ quantity: 2, unit_price: 50 }, { quantity: 1, unit_price: 80 }], 30)).toEqual({
      subtotal: 180,
      delivery_fee: 30,
      total: 210,
    });
  });
  it("ignores negative quantities", () => {
    expect(computeTotals([{ quantity: -3, unit_price: 10 }], 0).total).toBe(0);
  });
});
