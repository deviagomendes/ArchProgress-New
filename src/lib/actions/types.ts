/**
 * Shared types for Server Actions.
 */

/** Standard action result with field-level or form-level errors. */
export type ActionResult = {
  error?: Record<string, string[] | undefined>;
  data?: Record<string, unknown>;
};
