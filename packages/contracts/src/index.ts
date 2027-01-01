import { z } from "zod";
export {
  createProductSchema,
  createUnitOfMeasureSchema,
  trackingModeSchema
} from "./catalog.js";
export type {
  CreateProductInput,
  CreateUnitOfMeasureInput,
  TrackingMode,
  ValidatedCreateProductInput
} from "./catalog.js";

export const healthResponseSchema = z.object({
  status: z.literal("ok")
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;
