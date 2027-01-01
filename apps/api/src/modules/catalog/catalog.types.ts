import type { TrackingMode } from "@stockflow/contracts";

export interface UnitOfMeasureRecord {
  id: string;
  organizationId: string;
  code: string;
  name: string;
}

export interface ProductUnitConversionRecord {
  unitOfMeasureId: string;
  factorToBase: string;
}

export interface ProductRecord {
  id: string;
  organizationId: string;
  sku: string;
  name: string;
  baseUomId: string;
  trackingMode: TrackingMode;
  conversions: ProductUnitConversionRecord[];
}

export interface CreateUnitOfMeasureRecord {
  organizationId: string;
  code: string;
  name: string;
}

export interface CreateProductRecord {
  organizationId: string;
  sku: string;
  name: string;
  baseUomId: string;
  trackingMode: TrackingMode;
  conversions: ProductUnitConversionRecord[];
}

export interface CatalogRepository {
  findUnitOfMeasure(organizationId: string, id: string): Promise<UnitOfMeasureRecord | null>;
  findUnitOfMeasureByCode(organizationId: string, code: string): Promise<UnitOfMeasureRecord | null>;
  createUnitOfMeasure(input: CreateUnitOfMeasureRecord): Promise<UnitOfMeasureRecord>;
  findProductBySku(organizationId: string, sku: string): Promise<ProductRecord | null>;
  createProduct(input: CreateProductRecord): Promise<ProductRecord>;
}

export type CatalogErrorCode =
  | "VALIDATION_ERROR"
  | "UOM_NOT_FOUND"
  | "DUPLICATE_UOM_CODE"
  | "DUPLICATE_SKU"
  | "DUPLICATE_CONVERSION_UOM";

export class CatalogError extends Error {
  constructor(public readonly code: CatalogErrorCode, message: string) {
    super(message);
    this.name = "CatalogError";
  }
}
