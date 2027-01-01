import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { Pool } from "pg";
import { CatalogService } from "./catalog.service.js";
import { PgCatalogRepository } from "./catalog.pg-repository.js";

const databaseUrl = process.env.DATABASE_URL;

test("PostgreSQL catalog persistence is scoped and transactional", { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const repository = new PgCatalogRepository(pool);
  const service = new CatalogService(repository);
  const organizationId = randomUUID();
  const otherOrganizationId = randomUUID();
  const productIds: string[] = [];

  try {
    await pool.query(
      "INSERT INTO organizations (id, name) VALUES ($1, $2), ($3, $4)",
      [organizationId, "Catalog integration", otherOrganizationId, "Other organization"]
    );

    const baseUom = await service.createUnitOfMeasure({
      organizationId,
      code: " pcs ",
      name: "Pieces"
    });
    const cartonUom = await service.createUnitOfMeasure({
      organizationId,
      code: "CTN",
      name: "Carton"
    });
    const foreignUom = await service.createUnitOfMeasure({
      organizationId: otherOrganizationId,
      code: "PCS",
      name: "Pieces"
    });

    assert.equal(await repository.findUnitOfMeasure(organizationId, foreignUom.id), null);

    const product = await service.createProduct({
      organizationId,
      sku: " sf-001 ",
      name: "Sample product",
      baseUomId: baseUom.id,
      trackingMode: "LOT",
      conversions: [{ unitOfMeasureId: cartonUom.id, factorToBase: "24.0000000000" }]
    });
    productIds.push(product.id);
    assert.equal(product.sku, "SF-001");
    assert.equal(product.conversions[0]?.factorToBase, "24.0000000000");

    await assert.rejects(
      service.createUnitOfMeasure({ organizationId, code: "PCS", name: "Duplicate pieces" }),
      (error: unknown) => typeof error === "object" && error !== null &&
        "code" in error && (error as { code?: string }).code === "DUPLICATE_UOM_CODE"
    );

    const concurrentSku = "RACE-001";
    const concurrentResults = await Promise.allSettled([
      service.createProduct({ organizationId, sku: concurrentSku, name: "Race A", baseUomId: baseUom.id, conversions: [] }),
      service.createProduct({ organizationId, sku: concurrentSku, name: "Race B", baseUomId: baseUom.id, conversions: [] })
    ]);
    const successes = concurrentResults.filter((result) => result.status === "fulfilled");
    const failures = concurrentResults.filter((result) => result.status === "rejected");
    assert.equal(successes.length, 1);
    assert.equal(failures.length, 1);
    if (successes[0]?.status === "fulfilled") productIds.push(successes[0].value.id);

    const rollbackSku = "ROLLBACK-001";
    await assert.rejects(
      repository.createProduct({
        organizationId,
        sku: rollbackSku,
        name: "Must roll back",
        baseUomId: baseUom.id,
        trackingMode: "NONE",
        conversions: [{ unitOfMeasureId: randomUUID(), factorToBase: "2" }]
      })
    );
    const rolledBack = await repository.findProductBySku(organizationId, rollbackSku);
    assert.equal(rolledBack, null);
  } finally {
    if (productIds.length > 0) {
      await pool.query("DELETE FROM product_unit_conversions WHERE product_id = ANY($1::uuid[])", [productIds]);
      await pool.query("DELETE FROM products WHERE id = ANY($1::uuid[])", [productIds]);
    }
    // The concurrency winner is discovered by SKU because its id is not otherwise guaranteed.
    await pool.query("DELETE FROM products WHERE organization_id = $1 AND sku = $2", [organizationId, "RACE-001"]);
    await pool.query("DELETE FROM units_of_measure WHERE organization_id = ANY($1::uuid[])", [[organizationId, otherOrganizationId]]);
    await pool.query("DELETE FROM organizations WHERE id = ANY($1::uuid[])", [[organizationId, otherOrganizationId]]);
    await pool.end();
  }
});
