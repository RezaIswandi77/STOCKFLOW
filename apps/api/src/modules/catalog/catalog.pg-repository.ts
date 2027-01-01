import { randomUUID } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { CatalogError, type CatalogRepository, type CreateProductRecord, type CreateUnitOfMeasureRecord, type ProductRecord, type UnitOfMeasureRecord } from "./catalog.types.js";

interface UomRow {
  id: string;
  organization_id: string;
  code: string;
  name: string;
}

interface ProductRow {
  id: string;
  organization_id: string;
  sku: string;
  name: string;
  base_uom_id: string;
  tracking_mode: ProductRecord["trackingMode"];
}

function mapUom(row: UomRow): UnitOfMeasureRecord {
  return { id: row.id, organizationId: row.organization_id, code: row.code, name: row.name };
}

function mapProduct(row: ProductRow, conversions: ProductRecord["conversions"] = []): ProductRecord {
  return {
    id: row.id,
    organizationId: row.organization_id,
    sku: row.sku,
    name: row.name,
    baseUomId: row.base_uom_id,
    trackingMode: row.tracking_mode,
    conversions
  };
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error &&
    (error as { code?: string }).code === "23505";
}

export class PgCatalogRepository implements CatalogRepository {
  constructor(private readonly pool: Pool) {}

  async findUnitOfMeasure(organizationId: string, id: string): Promise<UnitOfMeasureRecord | null> {
    const result = await this.pool.query<UomRow>(
      "SELECT id, organization_id, code, name FROM units_of_measure WHERE organization_id = $1 AND id = $2",
      [organizationId, id]
    );
    return result.rows[0] ? mapUom(result.rows[0]) : null;
  }

  async findUnitOfMeasureByCode(organizationId: string, code: string): Promise<UnitOfMeasureRecord | null> {
    const result = await this.pool.query<UomRow>(
      "SELECT id, organization_id, code, name FROM units_of_measure WHERE organization_id = $1 AND code = $2",
      [organizationId, code]
    );
    return result.rows[0] ? mapUom(result.rows[0]) : null;
  }

  async createUnitOfMeasure(input: CreateUnitOfMeasureRecord): Promise<UnitOfMeasureRecord> {
    try {
      const result = await this.pool.query<UomRow>(
        "INSERT INTO units_of_measure (id, organization_id, code, name) VALUES ($1, $2, $3, $4) RETURNING id, organization_id, code, name",
        [randomUUID(), input.organizationId, input.code, input.name]
      );
      return mapUom(result.rows[0]!);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new CatalogError("DUPLICATE_UOM_CODE", "A UOM with this code already exists in the organization.");
      }
      throw error;
    }
  }

  async findProductBySku(organizationId: string, sku: string): Promise<ProductRecord | null> {
    const result = await this.pool.query<ProductRow>(
      "SELECT id, organization_id, sku, name, base_uom_id, tracking_mode FROM products WHERE organization_id = $1 AND sku = $2",
      [organizationId, sku]
    );
    if (!result.rows[0]) return null;

    const product = result.rows[0];
    const conversionResult = await this.pool.query<{ unit_of_measure_id: string; factor_to_base: string }>(
      "SELECT unit_of_measure_id, factor_to_base::text FROM product_unit_conversions WHERE product_id = $1 ORDER BY unit_of_measure_id",
      [product.id]
    );
    return mapProduct(product, conversionResult.rows.map((row) => ({
      unitOfMeasureId: row.unit_of_measure_id,
      factorToBase: row.factor_to_base
    })));
  }

  async createProduct(input: CreateProductRecord): Promise<ProductRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const result = await client.query<ProductRow>(
        "INSERT INTO products (id, organization_id, base_uom_id, sku, name, tracking_mode) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, organization_id, sku, name, base_uom_id, tracking_mode",
        [randomUUID(), input.organizationId, input.baseUomId, input.sku, input.name, input.trackingMode]
      );
      const product = result.rows[0]!;

      const conversions: ProductRecord["conversions"] = [];
      for (const conversion of input.conversions) {
        await client.query(
          "INSERT INTO product_unit_conversions (id, product_id, unit_of_measure_id, factor_to_base) VALUES ($1, $2, $3, $4)",
          [randomUUID(), product.id, conversion.unitOfMeasureId, conversion.factorToBase]
        );
        conversions.push(conversion);
      }

      await client.query("COMMIT");
      return mapProduct(product, conversions);
    } catch (error) {
      await client.query("ROLLBACK").catch(() => undefined);
      if (isUniqueViolation(error)) {
        throw new CatalogError("DUPLICATE_SKU", "A product or conversion with a conflicting unique key already exists.");
      }
      throw error;
    } finally {
      client.release();
    }
  }
}
