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
  await t.test("lot-tracked movement requires a lot identity", async () => {
    const f = await fixture();
    const client = await pool!.connect();
    try {
      await client.query("BEGIN");
      await client.query("UPDATE products SET tracking_mode = 'LOT' WHERE id = $1", [f.productId]);
      const actorId = randomUUID();
      await client.query(
        "INSERT INTO users (id, organization_id, email, display_name) VALUES ($1, $2, $3, $4)",
        [actorId, f.organizationId, `lot-test-${actorId}@example.test`, "Lot test actor"],
      );
      const movementId = randomUUID();
      await client.query(
        "INSERT INTO inventory_movements (id, organization_id, kind, reference, actor_user_id) VALUES ($1, $2, 'RECEIPT', $3, $4)",
        [movementId, f.organizationId, `LOT-MOVE-${movementId}`, actorId],
      );
      await client.query(
        "INSERT INTO inventory_movement_lines (id, movement_id, product_id, location_id, input_uom_code, input_quantity, conversion_factor, base_quantity_delta) VALUES ($1, $2, $3, $4, 'PCS', 2, 1, 2)",
        [randomUUID(), movementId, f.productId, f.locationId],
      );
      await assert.rejects(
        client.query("COMMIT"),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await client.query("ROLLBACK").catch(() => undefined);
      client.release();
      await f.cleanup();
    }
  });

  await t.test("serial-tracked movement requires one serial per base unit", async () => {
    const f = await fixture();
    const client = await pool!.connect();
    try {
      await client.query("BEGIN");
      await client.query("UPDATE products SET tracking_mode = 'SERIAL' WHERE id = $1", [f.productId]);
      const actorId = randomUUID();
      await client.query(
        "INSERT INTO users (id, organization_id, email, display_name) VALUES ($1, $2, $3, $4)",
        [actorId, f.organizationId, `serial-test-${actorId}@example.test`, "Serial test actor"],
      );
      const movementId = randomUUID();
      await client.query(
        "INSERT INTO inventory_movements (id, organization_id, kind, reference, actor_user_id) VALUES ($1, $2, 'RECEIPT', $3, $4)",
        [movementId, f.organizationId, `SERIAL-MOVE-${movementId}`, actorId],
      );
      await client.query(
        "INSERT INTO inventory_movement_lines (id, movement_id, product_id, location_id, input_uom_code, input_quantity, conversion_factor, base_quantity_delta) VALUES ($1, $2, $3, $4, 'PCS', 2, 1, 2)",
        [randomUUID(), movementId, f.productId, f.locationId],
      );
      await assert.rejects(
        client.query("COMMIT"),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await client.query("ROLLBACK").catch(() => undefined);
      client.release();
      await f.cleanup();
    }
  });

  await t.test("internal transfer movement must balance by product and lot", async () => {
    const f = await fixture();
    const client = await pool!.connect();
    try {
      await client.query("BEGIN");
      const transitLocationId = randomUUID();
      await client.query(
        "INSERT INTO inventory_locations (id, organization_id, kind, code, name) VALUES ($1, $2, 'IN_TRANSIT', $3, $4)",
        [transitLocationId, f.organizationId, `TRANSIT-${transitLocationId}`, "Transit"],
      );
      const actorId = randomUUID();
      await client.query(
        "INSERT INTO users (id, organization_id, email, display_name) VALUES ($1, $2, $3, $4)",
        [actorId, f.organizationId, `balance-test-${actorId}@example.test`, "Balance test actor"],
      );
      const movementId = randomUUID();
      await client.query(
        "INSERT INTO inventory_movements (id, organization_id, kind, reference, actor_user_id) VALUES ($1, $2, 'TRANSFER_DISPATCH', $3, $4)",
        [movementId, f.organizationId, `UNBALANCED-${movementId}`, actorId],
      );
      await client.query(
        "INSERT INTO inventory_movement_lines (id, movement_id, product_id, location_id, input_uom_code, input_quantity, conversion_factor, base_quantity_delta) VALUES ($1, $2, $3, $4, 'PCS', 5, 1, -5)",
        [randomUUID(), movementId, f.productId, f.locationId],
      );
      await client.query(
        "INSERT INTO inventory_movement_lines (id, movement_id, product_id, location_id, input_uom_code, input_quantity, conversion_factor, base_quantity_delta) VALUES ($1, $2, $3, $4, 'PCS', 4, 1, 4)",
        [randomUUID(), movementId, f.productId, transitLocationId],
      );
      await assert.rejects(
        client.query("COMMIT"),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await client.query("ROLLBACK").catch(() => undefined);
      client.release();
      await f.cleanup();
    }
  });

  await t.test("cumulative partial transfer receipts cannot exceed dispatch", async () => {
    const f = await fixture();
    const client = await pool!.connect();
    try {
      await client.query("BEGIN");
      const sourceWarehouseId = randomUUID();
      const destinationWarehouseId = randomUUID();
      const transitLocationId = randomUUID();
      await client.query(
        "INSERT INTO warehouses (id, organization_id, code, name) VALUES ($1, $2, $3, $4), ($5, $2, $6, $7)",
        [sourceWarehouseId, f.organizationId, "SRC", "Source", destinationWarehouseId, "DST", "Destination"],
      );
      await client.query(
        "INSERT INTO inventory_locations (id, organization_id, kind, code, name) VALUES ($1, $2, 'IN_TRANSIT', $3, $4)",
        [transitLocationId, f.organizationId, `TRANSIT-${transitLocationId}`, "Transit"],
      );
      const transferId = randomUUID();
      await client.query(
        "INSERT INTO stock_transfers (id, organization_id, reference, source_warehouse_id, destination_warehouse_id, transit_location_id) VALUES ($1, $2, $3, $4, $5, $6)",
        [transferId, f.organizationId, `TRANSFER-${transferId}`, sourceWarehouseId, destinationWarehouseId, transitLocationId],
      );
      const transferLineId = randomUUID();
      await client.query(
        "INSERT INTO stock_transfer_lines (id, transfer_id, product_id, dispatched_quantity) VALUES ($1, $2, $3, 5)",
        [transferLineId, transferId, f.productId],
      );
      const receiptId = randomUUID();
      await client.query(
        "INSERT INTO stock_transfer_receipts (id, transfer_id, reference) VALUES ($1, $2, $3)",
        [receiptId, transferId, `RECEIPT-${receiptId}`],
      );
      await client.query(
        "INSERT INTO stock_transfer_receipt_lines (id, receipt_id, transfer_line_id, accepted_quantity) VALUES ($1, $2, $3, 6)",
        [randomUUID(), receiptId, transferLineId],
      );
      await assert.rejects(
        client.query("COMMIT"),
        (error: { code?: string }) => error.code === "23514",
      );
    } finally {
      await client.query("ROLLBACK").catch(() => undefined);
      client.release();
      await f.cleanup();
    }
  });

  await t.test("posted inventory movement cannot be updated", async () => {
    const f = await fixture();
    const client = await pool!.connect();
    try {
      await client.query("BEGIN");
      const actorId = randomUUID();
      await client.query(
        "INSERT INTO users (id, organization_id, email, display_name) VALUES ($1, $2, $3, $4)",
        [actorId, f.organizationId, `immutable-test-${actorId}@example.test`, "Immutable test actor"],
      );
      const movementId = randomUUID();
      await client.query(
        "INSERT INTO inventory_movements (id, organization_id, kind, reference, actor_user_id) VALUES ($1, $2, 'RECEIPT', $3, $4)",
        [movementId, f.organizationId, `IMMUTABLE-${movementId}`, actorId],
      );
      await assert.rejects(
        client.query("UPDATE inventory_movements SET reference = 'MUTATED' WHERE id = $1", [movementId]),
        (error: { code?: string }) => error.code === "55000",
      );
    } finally {
      await client.query("ROLLBACK").catch(() => undefined);
      client.release();
      await f.cleanup();
    }
  });
});

test("database pool closes cleanly", { skip }, async () => {
  await pool?.end();
});
