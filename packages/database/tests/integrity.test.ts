import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { Pool } from "pg";

const databaseUrl = process.env["DATABASE_URL"];
const pool = databaseUrl ? new Pool({ connectionString: databaseUrl }) : null;
const skip = !pool;

async function fixture() {
  if (!pool) throw new Error("DATABASE_URL is required");
  const organizationId = randomUUID();
  const uomId = randomUUID();
  const productId = randomUUID();
  const locationId = randomUUID();

  await pool.query(
    "INSERT INTO organizations (id, name) VALUES ($1, $2)",
    [organizationId, "Integrity test organization"],
  );
  await pool.query(
    "INSERT INTO units_of_measure (id, organization_id, code, name) VALUES ($1, $2, $3, $4)",
    [uomId, organizationId, "PCS", "Pieces"],
  );
  await pool.query(
    "INSERT INTO products (id, organization_id, base_uom_id, sku, name) VALUES ($1, $2, $3, $4, $5)",
    [productId, organizationId, uomId, `SKU-${productId}`, "Test product"],
  );
  await pool.query(
    "INSERT INTO inventory_locations (id, organization_id, kind, code, name) VALUES ($1, $2, 'PHYSICAL', $3, $4)",
    [locationId, organizationId, `LOC-${locationId}`, "Test location"],
  );

  return {
    organizationId,
    uomId,
    productId,
    locationId,
    async cleanup() {
      await pool!.query("DELETE FROM inventory_balances WHERE product_id = $1", [productId]);
      await pool!.query("DELETE FROM inventory_lot_balances WHERE product_id = $1", [productId]);
      await pool!.query("DELETE FROM inventory_serials WHERE product_id = $1", [productId]);
      await pool!.query("DELETE FROM inventory_lots WHERE product_id = $1", [productId]);
      await pool!.query("DELETE FROM products WHERE id = $1", [productId]);
      await pool!.query("DELETE FROM inventory_locations WHERE id = $1", [locationId]);
      await pool!.query("DELETE FROM units_of_measure WHERE id = $1", [uomId]);
      await pool!.query("DELETE FROM organizations WHERE id = $1", [organizationId]);
    },
  };
}

test("physical relation integrity", { skip }, async (t) => {
  if (!pool) return;

  await t.test("product base UOM foreign key rejects an unknown UOM", async () => {
    const f = await fixture();
    try {
      await assert.rejects(
        pool!.query(
          "INSERT INTO products (id, organization_id, base_uom_id, sku, name) VALUES ($1, $2, $3, $4, $5)",
          [randomUUID(), f.organizationId, randomUUID(), `BAD-${randomUUID()}`, "Invalid product"],
        ),
        (error: { code?: string }) => error.code === "23503",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("SKU is unique within an organization", async () => {
    const f = await fixture();
    try {
      await assert.rejects(
        pool!.query(
          "INSERT INTO products (id, organization_id, base_uom_id, sku, name) VALUES ($1, $2, $3, $4, $5)",
          [randomUUID(), f.organizationId, f.uomId, `SKU-${f.productId}`, "Duplicate SKU"],
        ),
        (error: { code?: string }) => error.code === "23505",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("lot identity is unique per organization and product", async () => {
    const f = await fixture();
    try {
      const lotId = randomUUID();
      await pool!.query(
        "INSERT INTO inventory_lots (id, organization_id, product_id, code) VALUES ($1, $2, $3, $4)",
        [lotId, f.organizationId, f.productId, "LOT-001"],
      );
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_lots (id, organization_id, product_id, code) VALUES ($1, $2, $3, $4)",
          [randomUUID(), f.organizationId, f.productId, "LOT-001"],
        ),
        (error: { code?: string }) => error.code === "23505",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("UOM conversion factor must be positive", async () => {
    const f = await fixture();
    try {
      await assert.rejects(
        pool!.query(
          "INSERT INTO product_unit_conversions (id, product_id, unit_of_measure_id, factor_to_base) VALUES ($1, $2, $3, 0)",
          [randomUUID(), f.productId, f.uomId],
        ),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("aggregate balance cannot be negative", async () => {
    const f = await fixture();
    try {
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_balances (id, product_id, location_id, quantity, updated_at) VALUES ($1, $2, $3, -1, now())",
          [randomUUID(), f.productId, f.locationId],
        ),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("lot balance cannot be negative", async () => {
    const f = await fixture();
    try {
      const lotId = randomUUID();
      await pool!.query(
        "INSERT INTO inventory_lots (id, organization_id, product_id, code) VALUES ($1, $2, $3, $4)",
        [lotId, f.organizationId, f.productId, "LOT-NEGATIVE-001"],
      );
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_lot_balances (id, product_id, location_id, lot_id, quantity, updated_at) VALUES ($1, $2, $3, $4, -1, now())",
          [randomUUID(), f.productId, f.locationId, lotId],
        ),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("lot expiry cannot precede manufacture date", async () => {
    const f = await fixture();
    try {
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_lots (id, organization_id, product_id, code, manufactured_at, expires_at) VALUES ($1, $2, $3, $4, DATE '2027-02-01', DATE '2027-01-01')",
          [randomUUID(), f.organizationId, f.productId, "LOT-INVALID-DATE"],
        ),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("serial identity is unique within an organization", async () => {
    const f = await fixture();
    try {
      await pool!.query(
        "INSERT INTO inventory_serials (id, organization_id, product_id, serial_number) VALUES ($1, $2, $3, $4)",
        [randomUUID(), f.organizationId, f.productId, "SERIAL-001"],
      );
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_serials (id, organization_id, product_id, serial_number) VALUES ($1, $2, $3, $4)",
          [randomUUID(), f.organizationId, f.productId, "SERIAL-001"],
        ),
        (error: { code?: string }) => error.code === "23505",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("lot balance has one row per product, location and lot", async () => {
    const f = await fixture();
    try {
      const lotId = randomUUID();
      await pool!.query(
        "INSERT INTO inventory_lots (id, organization_id, product_id, code) VALUES ($1, $2, $3, $4)",
        [lotId, f.organizationId, f.productId, "LOT-BALANCE-001"],
      );
      await pool!.query(
        "INSERT INTO inventory_lot_balances (id, product_id, location_id, lot_id, quantity, updated_at) VALUES ($1, $2, $3, $4, 0, now())",
        [randomUUID(), f.productId, f.locationId, lotId],
      );
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_lot_balances (id, product_id, location_id, lot_id, quantity, updated_at) VALUES ($1, $2, $3, $4, 0, now())",
          [randomUUID(), f.productId, f.locationId, lotId],
        ),
        (error: { code?: string }) => error.code === "23505",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("aggregate balance has one row per product and location", async () => {
    const f = await fixture();
    try {
      await pool!.query(
        "INSERT INTO inventory_balances (id, product_id, location_id, quantity, updated_at) VALUES ($1, $2, $3, 0, now())",
        [randomUUID(), f.productId, f.locationId],
      );
      await assert.rejects(
        pool!.query(
          "INSERT INTO inventory_balances (id, product_id, location_id, quantity, updated_at) VALUES ($1, $2, $3, 0, now())",
          [randomUUID(), f.productId, f.locationId],
        ),
        (error: { code?: string }) => error.code === "23505",
      );
    } finally {
      await f.cleanup();
    }
  });

  await t.test("referenced products cannot be deleted", async () => {
    const f = await fixture();
    try {
      await pool!.query(
        "INSERT INTO inventory_balances (id, product_id, location_id, quantity, updated_at) VALUES ($1, $2, $3, 0, now())",
        [randomUUID(), f.productId, f.locationId],
      );
      await assert.rejects(
        pool!.query("DELETE FROM products WHERE id = $1", [f.productId]),
        (error: { message?: string }) => /violates RESTRICT setting of foreign key constraint/.test(error.message ?? ""),
      );
    } finally {
      await f.cleanup();
    }
  });
});

test("database pool closes cleanly", { skip }, async () => {
  await pool?.end();
});
