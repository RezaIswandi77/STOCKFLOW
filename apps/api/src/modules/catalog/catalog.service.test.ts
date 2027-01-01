import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { CatalogService } from "./catalog.service.js";
import {
  CatalogError,
  type CatalogRepository,
  type CreateProductRecord,
  type CreateUnitOfMeasureRecord,
  type ProductRecord,
  type UnitOfMeasureRecord
} from "./catalog.types.js";

function createRepository(): CatalogRepository {
  const uoms = new Map<string, UnitOfMeasureRecord>();
  const products = new Map<string, ProductRecord>();
  const key = (organizationId: string, id: string) => `${organizationId}:${id}`;
  return {
    async findUnitOfMeasure(organizationId, id) {
      return uoms.get(key(organizationId, id)) ?? null;
    },
    async findUnitOfMeasureByCode(organizationId, code) {
      return [...uoms.values()].find((uom) => uom.organizationId === organizationId && uom.code === code) ?? null;
    },
    async createUnitOfMeasure(input: CreateUnitOfMeasureRecord) {
      const record = { id: randomUUID(), ...input };
      uoms.set(key(record.organizationId, record.id), record);
      return record;
    },
    async findProductBySku(organizationId, sku) {
      return [...products.values()].find((product) => product.organizationId === organizationId && product.sku === sku) ?? null;
    },
    async createProduct(input: CreateProductRecord) {
      const record = { id: randomUUID(), ...input };
      products.set(key(record.organizationId, record.id), record);
      return record;
    }
  };
}

const organizationId = "11111111-1111-4111-8111-111111111111";
const otherOrganizationId = "44444444-4444-4444-8444-444444444444";

test("normalizes UOM codes and rejects duplicate codes within an organization", async () => {
  const service = new CatalogService(createRepository());
  const created = await service.createUnitOfMeasure({ organizationId, code: " pcs ", name: "Pieces" });
  assert.equal(created.code, "PCS");
  await assert.rejects(
    service.createUnitOfMeasure({ organizationId, code: "PCS", name: "Piece" }),
    (error: unknown) => error instanceof CatalogError && error.code === "DUPLICATE_UOM_CODE"
  );
});

test("creates product with exact decimal conversion and tracking policy", async () => {
  const repository = createRepository();
  const service = new CatalogService(repository);
  const base = await service.createUnitOfMeasure({ organizationId, code: "PCS", name: "Pieces" });
  const carton = await service.createUnitOfMeasure({ organizationId, code: "CTN", name: "Carton" });

  const created = await service.createProduct({
    organizationId,
    sku: " sku-001 ",
    name: "Widget",
    baseUomId: base.id,
    trackingMode: "LOT",
    conversions: [{ unitOfMeasureId: carton.id, factorToBase: "24.0000000000" }]
  });
  assert.equal(created.sku, "SKU-001");
  assert.equal(created.trackingMode, "LOT");
  assert.equal(created.conversions[0]?.factorToBase, "24.0000000000");
});

test("rejects a base UOM reference from another organization", async () => {
  const repository = createRepository();
  const service = new CatalogService(repository);
  const foreignUom = await service.createUnitOfMeasure({
    organizationId: otherOrganizationId,
    code: "PCS",
    name: "Pieces"
  });
  await assert.rejects(
    service.createProduct({
      organizationId,
      sku: "A",
      name: "A",
      baseUomId: foreignUom.id,
      conversions: []
    }),
    (error: unknown) => error instanceof CatalogError && error.code === "UOM_NOT_FOUND"
  );
});

test("rejects base UOM repeated as an alternate conversion", async () => {
  const service = new CatalogService(createRepository());
  await assert.rejects(
    service.createProduct({
      organizationId,
      sku: "A",
      name: "A",
      baseUomId: "22222222-2222-4222-8222-222222222222",
      conversions: [{
        unitOfMeasureId: "22222222-2222-4222-8222-222222222222",
        factorToBase: "1"
      }]
    }),
    (error: unknown) => error instanceof CatalogError && error.code === "VALIDATION_ERROR"
  );
});

test("rejects duplicate alternate UOMs and excessive decimal precision", async () => {
  const service = new CatalogService(createRepository());
  const duplicateUom = "33333333-3333-4333-8333-333333333333";
  await assert.rejects(
    service.createProduct({
      organizationId,
      sku: "A",
      name: "A",
      baseUomId: "22222222-2222-4222-8222-222222222222",
      conversions: [
        { unitOfMeasureId: duplicateUom, factorToBase: "24" },
        { unitOfMeasureId: duplicateUom, factorToBase: "12" }
      ]
    }),
    (error: unknown) => error instanceof CatalogError && error.code === "VALIDATION_ERROR"
  );
  await assert.rejects(
    service.createProduct({
      organizationId,
      sku: "B",
      name: "B",
      baseUomId: "22222222-2222-4222-8222-222222222222",
      conversions: [{ unitOfMeasureId: duplicateUom, factorToBase: "0.00000000001" }]
    }),
    (error: unknown) => error instanceof CatalogError && error.code === "VALIDATION_ERROR"
  );
});

test("SKU uniqueness is scoped to an organization", async () => {
  const repository = createRepository();
  const service = new CatalogService(repository);
  const base = await service.createUnitOfMeasure({ organizationId, code: "PCS", name: "Pieces" });
  const otherBase = await service.createUnitOfMeasure({ organizationId: otherOrganizationId, code: "PCS", name: "Pieces" });
  await service.createProduct({ organizationId, sku: "DUP", name: "One", baseUomId: base.id, conversions: [] });
  await service.createProduct({ organizationId: otherOrganizationId, sku: "DUP", name: "Two", baseUomId: otherBase.id, conversions: [] });
  await assert.rejects(
    service.createProduct({ organizationId, sku: "DUP", name: "Three", baseUomId: base.id, conversions: [] }),
    (error: unknown) => error instanceof CatalogError && error.code === "DUPLICATE_SKU"
  );
});
