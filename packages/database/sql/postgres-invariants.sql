-- STOCKFLOW PostgreSQL invariants.
-- These statements are embedded into the Prisma ORM 8 initial migration by
-- scripts/augment-initial-migration.mjs. Keep each statement after a marker.

-- statement
ALTER TABLE product_unit_conversions
  ADD CONSTRAINT product_unit_conversions_factor_positive
  CHECK (factor_to_base > 0);

-- statement
ALTER TABLE inventory_lots
  ADD CONSTRAINT inventory_lots_expiry_after_manufacture
  CHECK (expires_at IS NULL OR manufactured_at IS NULL OR expires_at >= manufactured_at);

-- statement
ALTER TABLE inventory_balances
  ADD CONSTRAINT inventory_balances_quantity_nonnegative
  CHECK (quantity >= 0);

-- statement
ALTER TABLE inventory_lot_balances
  ADD CONSTRAINT inventory_lot_balances_quantity_nonnegative
  CHECK (quantity >= 0);

-- statement
ALTER TABLE inventory_movement_lines
  ADD CONSTRAINT inventory_movement_lines_quantity_valid
  CHECK (input_quantity > 0 AND conversion_factor > 0 AND base_quantity_delta <> 0);

-- statement
ALTER TABLE stock_transfers
  ADD CONSTRAINT stock_transfers_distinct_warehouses
  CHECK (source_warehouse_id <> destination_warehouse_id);

-- statement
ALTER TABLE stock_transfer_lines
  ADD CONSTRAINT stock_transfer_lines_quantity_positive
  CHECK (dispatched_quantity > 0);

-- statement
ALTER TABLE stock_transfer_receipt_lines
  ADD CONSTRAINT stock_transfer_receipt_lines_quantities_valid
  CHECK (
    accepted_quantity >= 0
    AND damaged_quantity >= 0
    AND missing_quantity >= 0
    AND accepted_quantity + damaged_quantity + missing_quantity > 0
    AND (
      (damaged_quantity = 0 AND missing_quantity = 0)
      OR coalesce(length(trim(exception_reason)) > 0, false)
    )
  );

-- statement
ALTER TABLE stock_receipt_lines
  ADD CONSTRAINT stock_receipt_lines_quantity_positive
  CHECK (quantity > 0);

-- statement
ALTER TABLE stock_issue_lines
  ADD CONSTRAINT stock_issue_lines_quantity_positive
  CHECK (quantity > 0);

-- statement
ALTER TABLE stock_adjustment_lines
  ADD CONSTRAINT stock_adjustment_lines_delta_nonzero
  CHECK (quantity_delta <> 0);

-- statement
ALTER TABLE stock_count_lines
  ADD CONSTRAINT stock_count_lines_quantities_nonnegative
  CHECK (snapshot_quantity >= 0 AND (counted_quantity IS NULL OR counted_quantity >= 0));

-- statement
CREATE UNIQUE INDEX stock_count_lines_without_lot_uq
  ON stock_count_lines (count_id, product_id, location_id)
  WHERE lot_id IS NULL;

-- statement
CREATE UNIQUE INDEX stock_count_lines_with_lot_uq
  ON stock_count_lines (count_id, product_id, location_id, lot_id)
  WHERE lot_id IS NOT NULL;

-- statement
CREATE OR REPLACE FUNCTION stockflow_assert_movement_tracking_dimensions()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_line_id uuid;
  v_tracking text;
  v_lot_id uuid;
  v_expected numeric;
  v_serial_count bigint;
BEGIN
  IF TG_TABLE_NAME = 'inventory_movement_lines' THEN
    IF TG_OP = 'DELETE' THEN
      v_line_id := OLD.id;
    ELSE
      v_line_id := NEW.id;
    END IF;
  ELSE
    IF TG_OP = 'DELETE' THEN
      v_line_id := OLD.movement_line_id;
    ELSE
      v_line_id := NEW.movement_line_id;
    END IF;
  END IF;

  SELECT p.tracking_mode::text, l.lot_id, abs(l.base_quantity_delta)
    INTO v_tracking, v_lot_id, v_expected
  FROM inventory_movement_lines l
  JOIN products p ON p.id = l.product_id
  WHERE l.id = v_line_id;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  IF v_tracking IN ('LOT', 'LOT_AND_SERIAL') AND v_lot_id IS NULL THEN
    RAISE EXCEPTION 'Lot-tracked product requires a lot on every movement line'
      USING ERRCODE = '23514';
  END IF;

  IF v_tracking NOT IN ('LOT', 'LOT_AND_SERIAL') AND v_lot_id IS NOT NULL THEN
    RAISE EXCEPTION 'A lot may only be attached to a lot-tracked product'
      USING ERRCODE = '23514';
  END IF;

  SELECT count(*) INTO v_serial_count
  FROM movement_line_serials
  WHERE movement_line_id = v_line_id;

  IF v_tracking IN ('SERIAL', 'LOT_AND_SERIAL') THEN
    IF v_expected <> trunc(v_expected) OR v_serial_count::numeric <> v_expected THEN
      RAISE EXCEPTION 'Serial-tracked movement quantity must equal the number of linked serials'
        USING ERRCODE = '23514';
    END IF;
  ELSIF v_serial_count <> 0 THEN
    RAISE EXCEPTION 'Serial identities may only be linked to serial-tracked products'
      USING ERRCODE = '23514';
  END IF;

  RETURN NULL;
END;
$$;

-- statement
CREATE CONSTRAINT TRIGGER inventory_movement_lines_tracking_dimensions_ct
AFTER INSERT OR UPDATE ON inventory_movement_lines
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION stockflow_assert_movement_tracking_dimensions();

-- statement
CREATE CONSTRAINT TRIGGER movement_line_serials_tracking_dimensions_ct
AFTER INSERT OR DELETE ON movement_line_serials
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION stockflow_assert_movement_tracking_dimensions();

-- statement
CREATE OR REPLACE FUNCTION stockflow_assert_internal_movement_balanced()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_movement_id uuid;
  v_kind text;
BEGIN
  IF TG_TABLE_NAME = 'inventory_movements' THEN
    v_movement_id := NEW.id;
  ELSIF TG_OP = 'DELETE' THEN
    v_movement_id := OLD.movement_id;
  ELSE
    v_movement_id := NEW.movement_id;
  END IF;

  SELECT kind::text INTO v_kind
  FROM inventory_movements
  WHERE id = v_movement_id;

  IF v_kind IN ('TRANSFER_DISPATCH', 'TRANSFER_RECEIPT') THEN
    IF NOT EXISTS (
      SELECT 1 FROM inventory_movement_lines WHERE movement_id = v_movement_id
    ) OR EXISTS (
      SELECT 1
      FROM inventory_movement_lines
      WHERE movement_id = v_movement_id
      GROUP BY product_id, lot_id
      HAVING sum(base_quantity_delta) <> 0
    ) THEN
      RAISE EXCEPTION 'Internal transfer movement must balance to zero per product and lot'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NULL;
END;
$$;

-- statement
CREATE CONSTRAINT TRIGGER inventory_movements_balanced_ct
AFTER INSERT ON inventory_movements
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION stockflow_assert_internal_movement_balanced();

-- statement
CREATE CONSTRAINT TRIGGER inventory_movement_lines_balanced_ct
AFTER INSERT OR UPDATE OR DELETE ON inventory_movement_lines
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION stockflow_assert_internal_movement_balanced();

-- statement
CREATE OR REPLACE FUNCTION stockflow_assert_transfer_receipt_limit()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_line_id uuid;
  v_dispatched numeric;
  v_received numeric;
  v_receipt_transfer uuid;
  v_line_transfer uuid;
BEGIN
  IF TG_OP = 'DELETE' THEN
    v_line_id := OLD.transfer_line_id;
  ELSE
    v_line_id := NEW.transfer_line_id;
  END IF;

  SELECT transfer_id INTO v_receipt_transfer
  FROM stock_transfer_receipts
  WHERE id = CASE WHEN TG_OP = 'DELETE' THEN OLD.receipt_id ELSE NEW.receipt_id END;

  SELECT transfer_id, dispatched_quantity
    INTO v_line_transfer, v_dispatched
  FROM stock_transfer_lines
  WHERE id = v_line_id
  FOR UPDATE;

  IF v_receipt_transfer IS DISTINCT FROM v_line_transfer THEN
    RAISE EXCEPTION 'Transfer receipt line must reference a line from the same transfer'
      USING ERRCODE = '23514';
  END IF;

  SELECT coalesce(sum(accepted_quantity + damaged_quantity + missing_quantity), 0)
    INTO v_received
  FROM stock_transfer_receipt_lines
  WHERE transfer_line_id = v_line_id;

  IF v_received > v_dispatched THEN
    RAISE EXCEPTION 'Cumulative transfer receipt quantity exceeds dispatched quantity'
      USING ERRCODE = '23514';
  END IF;

  RETURN NULL;
END;
$$;

-- statement
CREATE CONSTRAINT TRIGGER stock_transfer_receipt_limit_ct
AFTER INSERT OR UPDATE OR DELETE ON stock_transfer_receipt_lines
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW
EXECUTE FUNCTION stockflow_assert_transfer_receipt_limit();

-- statement
CREATE OR REPLACE FUNCTION stockflow_reject_ledger_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'Inventory ledger history is append-only; use a compensating movement'
    USING ERRCODE = '55000';
END;
$$;

-- statement
CREATE TRIGGER inventory_movements_immutable
BEFORE UPDATE OR DELETE ON inventory_movements
FOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();

-- statement
CREATE TRIGGER inventory_movement_lines_immutable
BEFORE UPDATE OR DELETE ON inventory_movement_lines
FOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();

-- statement
CREATE TRIGGER movement_line_serials_immutable
BEFORE UPDATE OR DELETE ON movement_line_serials
FOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();
