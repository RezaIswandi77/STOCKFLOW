import {
  createProductSchema,
  createUnitOfMeasureSchema,
  type CreateProductInput,
  type CreateUnitOfMeasureInput
} from "@stockflow/contracts";
import { CatalogError, type CatalogRepository } from "./catalog.types.js";

export class CatalogService {
  constructor(private readonly repository: CatalogRepository) {}

  async createUnitOfMeasure(input: CreateUnitOfMeasureInput) {
    const parsed = createUnitOfMeasureSchema.safeParse(input);
    if (!parsed.success) {
      throw new CatalogError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid UOM input.");
    }

    const existing = await this.repository.findUnitOfMeasureByCode(
      parsed.data.organizationId,
      parsed.data.code
    );
    if (existing) {
      throw new CatalogError("DUPLICATE_UOM_CODE", "A UOM with this code already exists in the organization.");
    }
    return this.repository.createUnitOfMeasure(parsed.data);
  }

  async createProduct(input: CreateProductInput) {
    const parsed = createProductSchema.safeParse(input);
    if (!parsed.success) {
      throw new CatalogError("VALIDATION_ERROR", parsed.error.issues[0]?.message ?? "Invalid product input.");
    }
    const data = parsed.data;

    const baseUom = await this.repository.findUnitOfMeasure(data.organizationId, data.baseUomId);
    if (!baseUom) {
      throw new CatalogError("UOM_NOT_FOUND", "The selected base UOM does not exist in this organization.");
    }

    if (await this.repository.findProductBySku(data.organizationId, data.sku)) {
      throw new CatalogError("DUPLICATE_SKU", "A product with this SKU already exists in the organization.");
    }

    for (const conversion of data.conversions) {
      const alternateUom = await this.repository.findUnitOfMeasure(
        data.organizationId,
        conversion.unitOfMeasureId
      );
      if (!alternateUom) {
        throw new CatalogError("UOM_NOT_FOUND", "An alternate UOM does not exist in this organization.");
      }
    }

    // The adapter must persist the product and conversions in one database transaction.
    // Unique constraints remain authoritative when concurrent requests race.
    return this.repository.createProduct({
      organizationId: data.organizationId,
      sku: data.sku,
      name: data.name,
      baseUomId: data.baseUomId,
      trackingMode: data.trackingMode,
      conversions: data.conversions
    });
  }
}
