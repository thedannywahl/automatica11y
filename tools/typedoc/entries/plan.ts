/**
 * The plan: what `--plan` prints and what `--from-plan` reads back.
 * @module
 */
import type { InferOutput } from "valibot";
import type { PlanSchema, TargetSchema, FailConfigSchema, MappingEntrySchema } from "../../../src/schema.js";

/**
 * A saved plan.
 * @interface
 */
export type Plan = InferOutput<typeof PlanSchema>;
/**
 * One target in a plan.
 * @interface
 */
export type PlanTarget = InferOutput<typeof TargetSchema>;
/**
 * The gate `--fail-on` sets.
 * @interface
 */
export type FailConfig = InferOutput<typeof FailConfigSchema>;
/**
 * One archetype's mapping for an npm target.
 * @interface
 */
export type MappingEntry = InferOutput<typeof MappingEntrySchema>;
