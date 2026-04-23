/**
 * Map a gut-wall health percentage to a brand-voice label.
 *
 * Thresholds track the player's recovery arc:
 *   [ 0,  25)  INFLAMED    — wall struggling, flares dominant
 *   [25,  50)  RESPONDING  — treatment is landing
 *   [50,  75)  HEALING     — real progress
 *   [75, 100]  CALM        — the game's destination state
 *
 * Boundary rule: each threshold is inclusive on the lower bound, so
 * exactly 25 -> RESPONDING, exactly 75 -> CALM, etc.
 */
export function getHealthLabel(healthPct) {
  if (healthPct >= 75) return 'CALM';
  if (healthPct >= 50) return 'HEALING';
  if (healthPct >= 25) return 'RESPONDING';
  return 'INFLAMED';
}
