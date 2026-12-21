import type { SIEMEvent } from "./types";

export interface IntegrityResult {
  readonly ok: boolean;
  readonly computed: string;
  readonly expected: string;
}

/* Recursively sorts object keys so JSON output is deterministic */
// This method is importannt because is possible that the same event arrives with the same keys but
// in different order and that makes SHA256 changes.
function sortKeys(value: unknown): unknown {

  if(Array.isArray(value)) {
    // Sort function only sort the elements and change/mutate the original array
    // while mapping take each element of the array and apply the needed function. OJO
    return value.map(sortKeys);
  }

  if(value !== null && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    // Object.keys returns an array and sort is able to apply on it
    const sortedKeys = Object.keys(obj).sort();
    const result = Object.fromEntries(
      sortedKeys.map((key) => [key, obj[key]]
      ));
    return result;
  }

  return value;

}
