import type { MuscleCode } from "./exercise-catalog";
import type { BodyMuscle } from "./body-model";

/** Which polygons of the body model belong to a muscle seen from the front. */
export const FRONT_MUSCLES: Partial<Record<MuscleCode, BodyMuscle[]>> = {
  abdominals: ["abs", "obliques"], abductors: ["abductors"], biceps: ["biceps"], calves: ["calves"], chest: ["chest"],
  forearms: ["forearm"], neck: ["neck"], quadriceps: ["quadriceps"], shoulders: ["front-deltoids"], triceps: ["triceps"],
};

/** The same seen from the back. */
export const BACK_MUSCLES: Partial<Record<MuscleCode, BodyMuscle[]>> = {
  adductors: ["adductor"], calves: ["calves", "left-soleus", "right-soleus"], forearms: ["forearm"], glutes: ["gluteal"],
  hamstrings: ["hamstring"], lats: ["upper-back"], "lower-back": ["lower-back"], "middle-back": ["upper-back"],
  shoulders: ["back-deltoids"], traps: ["trapezius"], triceps: ["triceps"],
};

/** The polygon names to fill for these muscles on one side of the body. */
export function muscleSet(codes: readonly MuscleCode[], map: Partial<Record<MuscleCode, BodyMuscle[]>>): Set<BodyMuscle> {
  return new Set(codes.flatMap((code) => map[code] ?? []));
}
