/**
 * The results file: `results.json`.
 * @module
 */
import type { InferOutput } from "valibot";
import type { ResultsSchema, TargetResultSchema, FailCheckSchema } from "../../../src/schema.js";

/**
 * The whole `results.json`.
 * @interface
 */
export type Results = InferOutput<typeof ResultsSchema>;
/**
 * One target's results.
 * @interface
 */
export type TargetResult = InferOutput<typeof TargetResultSchema>;
/**
 * The result of the `--fail-on` gate.
 * @interface
 */
export type FailCheck = InferOutput<typeof FailCheckSchema>;
