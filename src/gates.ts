/**
 * Marker for the quality-gates skeleton.
 * Calculator behavior is intentionally absent; it lands in a later change.
 */
export const GATES_SKELETON_STATUS = "ready" as const;

export function isGatesSkeletonReady(): boolean {
  return GATES_SKELETON_STATUS === "ready";
}
