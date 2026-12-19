import { describe, expect, it } from "vitest";
import { formatBytes, isSIEMEvent } from "../../../src/lib/siem/types";

describe("formatBytes", () => {
  it("Formats each magnitude", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 B");
  });
});

describe("isSIEMEvent", () => {
  it("Rejects garbage", () => {
    expect(isSIEMEvent(null)).toBe(false);
    expect(isSIEMEvent({ id: 1 })).toBe(false);
  });
});