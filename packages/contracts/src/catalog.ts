import { z } from "zod";

export const trackingModeSchema = z.enum(["NONE", "LOT", "SERIAL", "LOT_AND_SERIAL"]);

const positiveDecimalFactorSchema = z
  .string()
  .regex(/^(?=.*[1-9])\\d{1,10}(?:\\.\\d{1,10})?$/, "Factor must be a positive decimal with at most 10 integer and 10 fractional digits.");

export const createUnitOfMeasureSchema = z.object({
  organizationId: z.string().uuid(),
  code: z.string().trim().min(1).max(24).transform((value) => value.toUpperCase()),
  name: z.string().trim().min(1).max(80)
}).strict();

export const createProductSchema = z.object({
  organizationId: z.string().uuid(),
  sku: z.string().trim().min(1).max(80).transform((value) => value.toUpperCase()),
  name: z.string().trim().min(1).max(200),
  baseUomId: z.string().uuid(),
  trackingMode: trackingModeSchema.default("NONE"),
  conversions: z.array(z.object({
    unitOfMeasureId: z.string().uuid(),
    factorToBase: positiveDecimalFactorSchema
  }).strict()).max(100).default([])
}).strict().superRefine((value, context) => {
  const ids = new Set<string>();
  value.conversions.forEach((conversion, index) => {
    if (conversion.unitOfMeasureId === value.baseUomId) {
      context.addIssue({
        code: "custom",
        path: ["conversions", index, "unitOfMeasureId"],
        message: "The base UOM must not be repeated as an alternate conversion."
      });
    }
    if (ids.has(conversion.unitOfMeasureId)) {
      context.addIssue({
        code: "custom",
        path: ["conversions", index, "unitOfMeasureId"],
        message: "Each alternate UOM may appear only once."
      });
    }
    ids.add(conversion.unitOfMeasureId);
  });
});

export type TrackingMode = z.infer<typeof trackingModeSchema>;
export type CreateUnitOfMeasureInput = z.input<typeof createUnitOfMeasureSchema>;
export type CreateProductInput = z.input<typeof createProductSchema>;
export type ValidatedCreateProductInput = z.output<typeof createProductSchema>;
