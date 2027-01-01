#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/3bbbe9921dc86ab36e57bcfe855e1cbc5761504e02d51ae8477135aebb2bac93/contract';
import endContract from '../../snapshots/3bbbe9921dc86ab36e57bcfe855e1cbc5761504e02d51ae8477135aebb2bac93/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, checkExpression, col, fn, lit, primaryKey, sql, rawSql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'audit_events',
        columns: [
          col('action', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('actor_user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('metadata', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('occurred_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('resource_id', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('resource_type', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'idempotency_records',
        columns: [
          col('actor_user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('command', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('key', 'character varying(200)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('request_hash', 'character(64)', {
            notNull: true,
            codecRef: { codecId: 'sql/char@1', typeParams: { length: 64 } },
          }),
          col('response_ref', 'character varying(160)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_balances',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'numeric(20,6)', {
            notNull: true,
            default: lit('0.000000'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_locations',
        columns: [
          col('code', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('warehouse_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'inventory_locations_kind_check_d718c9f0',
            sql`"kind" IN ('PHYSICAL', 'IN_TRANSIT', 'EXTERNAL', 'QUARANTINE', 'LOSS')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_lot_balances',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'numeric(20,6)', {
            notNull: true,
            default: lit('0.000000'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('updated_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_lots',
        columns: [
          col('code', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('expires_at', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('manufactured_at', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('ACTIVE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'inventory_lots_status_check_5296f881',
            sql`"status" IN ('ACTIVE', 'QUARANTINED', 'DAMAGED', 'EXPIRED', 'DISPOSED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_movement_lines',
        columns: [
          col('base_quantity_delta', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('conversion_factor', 'numeric(20,10)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 10 },
            },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('input_quantity', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('input_uom_code', 'character varying(24)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 24 } },
          }),
          col('location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('movement_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_movements',
        columns: [
          col('actor_user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('kind', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('occurred_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('reverses_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'inventory_movements_kind_check_64e42b8b',
            sql`"kind" IN ('RECEIPT', 'ISSUE', 'TRANSFER_DISPATCH', 'TRANSFER_RECEIPT', 'ADJUSTMENT', 'COUNT_RECONCILIATION', 'REVERSAL')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inventory_serials',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('current_location_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('serial_number', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('AVAILABLE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'inventory_serials_status_check_493467e9',
            sql`"status" IN ('AVAILABLE', 'QUARANTINED', 'DAMAGED', 'LOST', 'DISPOSED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'movement_line_serials',
        columns: [
          col('movement_line_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('serial_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['movement_line_id', 'serial_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'organizations',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'permissions',
        columns: [
          col('code', 'character varying(100)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 100 } },
          }),
          col('description', 'character varying(240)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 240 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'product_unit_conversions',
        columns: [
          col('factor_to_base', 'numeric(20,10)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 10 },
            },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('unit_of_measure_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'products',
        columns: [
          col('base_uom_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'character varying(200)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 200 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('sku', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('tracking_mode', 'text', {
            notNull: true,
            default: lit('NONE'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'products_tracking_mode_check_39d82225',
            sql`"tracking_mode" IN ('NONE', 'LOT', 'SERIAL', 'LOT_AND_SERIAL')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'role_permissions',
        columns: [
          col('permission_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('role_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['role_id', 'permission_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'roles',
        columns: [
          col('code', 'character varying(64)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 64 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_adjustment_lines',
        columns: [
          col('adjustment_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity_delta', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_adjustments',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('posted_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reason', 'character varying(500)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stock_adjustments_status_check_a8b0b304',
            sql`"status" IN ('DRAFT', 'POSTED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_count_lines',
        columns: [
          col('count_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('counted_quantity', 'numeric(20,6)', {
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('snapshot_quantity', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_counts',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reconciled_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('snapshot_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('OPEN'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('warehouse_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stock_counts_status_check_7bd40e43',
            sql`"status" IN ('OPEN', 'COUNTING', 'RECONCILED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_issue_lines',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('issue_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_issues',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('posted_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('warehouse_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stock_issues_status_check_a8b0b304',
            sql`"status" IN ('DRAFT', 'POSTED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_receipt_lines',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('quantity', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('receipt_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_receipts',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('posted_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('warehouse_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stock_receipts_status_check_a8b0b304',
            sql`"status" IN ('DRAFT', 'POSTED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_transfer_lines',
        columns: [
          col('dispatched_quantity', 'numeric(20,6)', {
            notNull: true,
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('lot_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('product_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('transfer_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        columns: [
          col('accepted_quantity', 'numeric(20,6)', {
            notNull: true,
            default: lit('0.000000'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('damaged_quantity', 'numeric(20,6)', {
            notNull: true,
            default: lit('0.000000'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('exception_reason', 'character varying(500)', {
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 500 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('missing_quantity', 'numeric(20,6)', {
            notNull: true,
            default: lit('0.000000'),
            codecRef: {
              codecId: 'pg/numeric-bignumber@1',
              typeParams: { precision: 20, scale: 6 },
            },
          }),
          col('receipt_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('transfer_line_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_transfer_receipts',
        columns: [
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('received_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('transfer_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'stock_transfers',
        columns: [
          col('completed_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('destination_warehouse_id', 'uuid', {
            notNull: true,
            codecRef: { codecId: 'pg/uuid@1' },
          }),
          col('dispatched_at', 'timestamptz(6)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reference', 'character varying(120)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 120 } },
          }),
          col('source_warehouse_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('transit_location_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'stock_transfers_status_check_da3381c3',
            sql`"status" IN ('DRAFT', 'IN_TRANSIT', 'PARTIALLY_RECEIVED', 'RECEIVED', 'CANCELLED')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'units_of_measure',
        columns: [
          col('code', 'character varying(24)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 24 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'character varying(80)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 80 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'user_roles',
        columns: [
          col('role_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['user_id', 'role_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'user_warehouse_access',
        columns: [
          col('user_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('warehouse_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['user_id', 'warehouse_id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('created_at', 'timestamptz(6)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 6 } },
          }),
          col('display_name', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('email', 'character varying(254)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 254 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'warehouses',
        columns: [
          col('code', 'character varying(40)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 40 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'character varying(160)', {
            notNull: true,
            codecRef: { codecId: 'sql/varchar@1', typeParams: { length: 160 } },
          }),
          col('organization_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'idempotency_records',
        constraint: 'idempotency_records_organization_id_actor_user_id_command_key_k',
        columns: ['organization_id', 'actor_user_id', 'command', 'key'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_balances',
        constraint: 'inventory_balances_product_id_location_id_key',
        columns: ['product_id', 'location_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_locations',
        constraint: 'inventory_locations_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_locations',
        constraint: 'inventory_locations_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_lot_balances',
        constraint: 'inventory_lot_balances_product_id_location_id_lot_id_key',
        columns: ['product_id', 'location_id', 'lot_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_lots',
        constraint: 'inventory_lots_id_product_id_key',
        columns: ['id', 'product_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_lots',
        constraint: 'inventory_lots_organization_id_product_id_code_key',
        columns: ['organization_id', 'product_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_movement_lines',
        constraint: 'inventory_movement_lines_id_product_id_key',
        columns: ['id', 'product_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_movements',
        constraint: 'inventory_movements_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_movements',
        constraint: 'inventory_movements_reverses_id_key',
        columns: ['reverses_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_serials',
        constraint: 'inventory_serials_id_product_id_key',
        columns: ['id', 'product_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inventory_serials',
        constraint: 'inventory_serials_organization_id_serial_number_key',
        columns: ['organization_id', 'serial_number'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'permissions',
        constraint: 'permissions_code_key',
        columns: ['code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'product_unit_conversions',
        constraint: 'product_unit_conversions_product_id_unit_of_measure_id_key',
        columns: ['product_id', 'unit_of_measure_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'products',
        constraint: 'products_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'products',
        constraint: 'products_organization_id_sku_key',
        columns: ['organization_id', 'sku'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'roles',
        constraint: 'roles_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'roles',
        constraint: 'roles_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_adjustments',
        constraint: 'stock_adjustments_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_count_lines',
        constraint: 'stock_count_lines_count_id_product_id_location_id_lot_id_key',
        columns: ['count_id', 'product_id', 'location_id', 'lot_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_counts',
        constraint: 'stock_counts_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_issues',
        constraint: 'stock_issues_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_receipts',
        constraint: 'stock_receipts_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        constraint: 'stock_transfer_receipt_lines_receipt_id_transfer_line_id_key',
        columns: ['receipt_id', 'transfer_line_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_transfer_receipts',
        constraint: 'stock_transfer_receipts_transfer_id_reference_key',
        columns: ['transfer_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_transfers',
        constraint: 'stock_transfers_organization_id_reference_key',
        columns: ['organization_id', 'reference'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'stock_transfers',
        constraint: 'stock_transfers_transit_location_id_key',
        columns: ['transit_location_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'units_of_measure',
        constraint: 'units_of_measure_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'units_of_measure',
        constraint: 'units_of_measure_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_organization_id_email_key',
        columns: ['organization_id', 'email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'warehouses',
        constraint: 'warehouses_id_organization_id_key',
        columns: ['id', 'organization_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'warehouses',
        constraint: 'warehouses_organization_id_code_key',
        columns: ['organization_id', 'code'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_events',
        index: 'audit_events_actor_user_id_idx_c46ca325',
        columns: ['actor_user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_events',
        index: 'audit_events_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_events',
        index: 'audit_events_organization_id_occurred_at_idx_8920bf96',
        columns: ['organization_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'audit_events',
        index: 'audit_events_resource_type_resource_id_idx_fa9a9d6e',
        columns: ['resource_type', 'resource_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_records',
        index: 'idempotency_records_actor_user_id_idx_c46ca325',
        columns: ['actor_user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'idempotency_records',
        index: 'idempotency_records_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_balances',
        index: 'inventory_balances_location_id_idx_6316b129',
        columns: ['location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_balances',
        index: 'inventory_balances_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_locations',
        index: 'inventory_locations_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_locations',
        index: 'inventory_locations_warehouse_id_idx_ead2e837',
        columns: ['warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_locations',
        index: 'inventory_locations_warehouse_id_kind_idx_2a7af0cd',
        columns: ['warehouse_id', 'kind'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lot_balances',
        index: 'inventory_lot_balances_location_id_idx_6316b129',
        columns: ['location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lot_balances',
        index: 'inventory_lot_balances_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lot_balances',
        index: 'inventory_lot_balances_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lots',
        index: 'inventory_lots_organization_id_expires_at_idx_07fcdccb',
        columns: ['organization_id', 'expires_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lots',
        index: 'inventory_lots_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_lots',
        index: 'inventory_lots_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_location_id_idx_6316b129',
        columns: ['location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_lot_id_idx_d3c959eb',
        columns: ['lot_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_movement_id_idx_7cb94757',
        columns: ['movement_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movement_lines',
        index: 'inventory_movement_lines_product_id_location_id_idx_b83d2f07',
        columns: ['product_id', 'location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movements',
        index: 'inventory_movements_actor_user_id_idx_c46ca325',
        columns: ['actor_user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movements',
        index: 'inventory_movements_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_movements',
        index: 'inventory_movements_organization_id_occurred_at_idx_8920bf96',
        columns: ['organization_id', 'occurred_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_serials',
        index: 'inventory_serials_current_location_id_idx_80554c9c',
        columns: ['current_location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_serials',
        index: 'inventory_serials_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_serials',
        index: 'inventory_serials_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inventory_serials',
        index: 'serial_position_idx',
        columns: ['product_id', 'current_location_id', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'movement_line_serials',
        index: 'movement_line_serials_movement_line_id_product_id_idx_bcef7000',
        columns: ['movement_line_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'movement_line_serials',
        index: 'movement_line_serials_serial_id_product_id_idx_6e83934f',
        columns: ['serial_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'product_unit_conversions',
        index: 'product_unit_conversions_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'product_unit_conversions',
        index: 'product_unit_conversions_unit_of_measure_id_idx_78bac677',
        columns: ['unit_of_measure_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_base_uom_id_idx_e6a9b552',
        columns: ['base_uom_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'products',
        index: 'products_organization_id_is_active_idx_2d537fe7',
        columns: ['organization_id', 'is_active'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'role_permissions',
        index: 'role_permissions_permission_id_idx_909cec36',
        columns: ['permission_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'role_permissions',
        index: 'role_permissions_role_id_idx_d9467c50',
        columns: ['role_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'roles',
        index: 'roles_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_adjustment_lines',
        index: 'stock_adjustment_lines_adjustment_id_idx_858d634a',
        columns: ['adjustment_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_adjustment_lines',
        index: 'stock_adjustment_lines_location_id_idx_6316b129',
        columns: ['location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_adjustment_lines',
        index: 'stock_adjustment_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_adjustment_lines',
        index: 'stock_adjustment_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_adjustments',
        index: 'stock_adjustments_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_count_lines',
        index: 'stock_count_lines_count_id_idx_eb55cd9e',
        columns: ['count_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_count_lines',
        index: 'stock_count_lines_location_id_idx_6316b129',
        columns: ['location_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_count_lines',
        index: 'stock_count_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_count_lines',
        index: 'stock_count_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_counts',
        index: 'stock_counts_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_counts',
        index: 'stock_counts_warehouse_id_idx_ead2e837',
        columns: ['warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_issue_lines',
        index: 'stock_issue_lines_issue_id_idx_67f9df47',
        columns: ['issue_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_issue_lines',
        index: 'stock_issue_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_issue_lines',
        index: 'stock_issue_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_issues',
        index: 'stock_issues_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_issues',
        index: 'stock_issues_warehouse_id_idx_ead2e837',
        columns: ['warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_receipt_lines',
        index: 'stock_receipt_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_receipt_lines',
        index: 'stock_receipt_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_receipt_lines',
        index: 'stock_receipt_lines_receipt_id_idx_db79c27e',
        columns: ['receipt_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_receipts',
        index: 'stock_receipts_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_receipts',
        index: 'stock_receipts_warehouse_id_idx_ead2e837',
        columns: ['warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_lines',
        index: 'stock_transfer_lines_lot_id_product_id_idx_131d2bf7',
        columns: ['lot_id', 'product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_lines',
        index: 'stock_transfer_lines_product_id_idx_22a2b7d2',
        columns: ['product_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_lines',
        index: 'stock_transfer_lines_transfer_id_idx_4f982657',
        columns: ['transfer_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        index: 'stock_transfer_receipt_lines_receipt_id_idx_db79c27e',
        columns: ['receipt_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        index: 'stock_transfer_receipt_lines_transfer_line_id_idx_935acbc6',
        columns: ['transfer_line_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfer_receipts',
        index: 'stock_transfer_receipts_transfer_id_idx_4f982657',
        columns: ['transfer_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfers',
        index: 'stock_transfers_destination_warehouse_id_idx_92de3ca8',
        columns: ['destination_warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfers',
        index: 'stock_transfers_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfers',
        index: 'stock_transfers_organization_id_status_created_at_idx_b2b3fa34',
        columns: ['organization_id', 'status', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'stock_transfers',
        index: 'stock_transfers_source_warehouse_id_idx_46995d70',
        columns: ['source_warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'units_of_measure',
        index: 'units_of_measure_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_roles',
        index: 'user_roles_role_id_idx_d9467c50',
        columns: ['role_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_roles',
        index: 'user_roles_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_warehouse_access',
        index: 'user_warehouse_access_user_id_idx_6c952402',
        columns: ['user_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'user_warehouse_access',
        index: 'user_warehouse_access_warehouse_id_idx_ead2e837',
        columns: ['warehouse_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'users',
        index: 'users_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'users',
        index: 'users_organization_id_is_active_idx_2d537fe7',
        columns: ['organization_id', 'is_active'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'warehouses',
        index: 'warehouses_organization_id_idx_1a5cd3f5',
        columns: ['organization_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_events',
        foreignKey: {
          name: 'audit_events_actor_user_id_fkey',
          columns: ['actor_user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'audit_events',
        foreignKey: {
          name: 'audit_events_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'idempotency_records',
        foreignKey: {
          name: 'idempotency_records_actor_user_id_fkey',
          columns: ['actor_user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'idempotency_records',
        foreignKey: {
          name: 'idempotency_records_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_balances',
        foreignKey: {
          name: 'inventory_balances_location_id_fkey',
          columns: ['location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_balances',
        foreignKey: {
          name: 'inventory_balances_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_locations',
        foreignKey: {
          name: 'inventory_locations_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_locations',
        foreignKey: {
          name: 'inventory_locations_warehouse_id_fkey',
          columns: ['warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_lot_balances',
        foreignKey: {
          name: 'inventory_lot_balances_location_id_fkey',
          columns: ['location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_lot_balances',
        foreignKey: {
          name: 'inventory_lot_balances_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_lot_balances',
        foreignKey: {
          name: 'inventory_lot_balances_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_lots',
        foreignKey: {
          name: 'inventory_lots_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_lots',
        foreignKey: {
          name: 'inventory_lots_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movement_lines',
        foreignKey: {
          name: 'inventory_movement_lines_location_id_fkey',
          columns: ['location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movement_lines',
        foreignKey: {
          name: 'inventory_movement_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movement_lines',
        foreignKey: {
          name: 'inventory_movement_lines_movement_id_fkey',
          columns: ['movement_id'],
          references: { schema: 'public', table: 'inventory_movements', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movement_lines',
        foreignKey: {
          name: 'inventory_movement_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movements',
        foreignKey: {
          name: 'inventory_movements_actor_user_id_fkey',
          columns: ['actor_user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movements',
        foreignKey: {
          name: 'inventory_movements_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_movements',
        foreignKey: {
          name: 'inventory_movements_reverses_id_fkey',
          columns: ['reverses_id'],
          references: { schema: 'public', table: 'inventory_movements', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_serials',
        foreignKey: {
          name: 'inventory_serials_current_location_id_fkey',
          columns: ['current_location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_serials',
        foreignKey: {
          name: 'inventory_serials_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inventory_serials',
        foreignKey: {
          name: 'inventory_serials_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'movement_line_serials',
        foreignKey: {
          name: 'movement_line_serials_movement_line_id_product_id_fkey',
          columns: ['movement_line_id', 'product_id'],
          references: {
            schema: 'public',
            table: 'inventory_movement_lines',
            columns: ['id', 'product_id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'movement_line_serials',
        foreignKey: {
          name: 'movement_line_serials_serial_id_product_id_fkey',
          columns: ['serial_id', 'product_id'],
          references: {
            schema: 'public',
            table: 'inventory_serials',
            columns: ['id', 'product_id'],
          },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'product_unit_conversions',
        foreignKey: {
          name: 'product_unit_conversions_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'product_unit_conversions',
        foreignKey: {
          name: 'product_unit_conversions_unit_of_measure_id_fkey',
          columns: ['unit_of_measure_id'],
          references: { schema: 'public', table: 'units_of_measure', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'products',
        foreignKey: {
          name: 'products_base_uom_id_fkey',
          columns: ['base_uom_id'],
          references: { schema: 'public', table: 'units_of_measure', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'products',
        foreignKey: {
          name: 'products_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role_permissions',
        foreignKey: {
          name: 'role_permissions_permission_id_fkey',
          columns: ['permission_id'],
          references: { schema: 'public', table: 'permissions', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'role_permissions',
        foreignKey: {
          name: 'role_permissions_role_id_fkey',
          columns: ['role_id'],
          references: { schema: 'public', table: 'roles', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'roles',
        foreignKey: {
          name: 'roles_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_adjustment_lines',
        foreignKey: {
          name: 'stock_adjustment_lines_adjustment_id_fkey',
          columns: ['adjustment_id'],
          references: { schema: 'public', table: 'stock_adjustments', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_adjustment_lines',
        foreignKey: {
          name: 'stock_adjustment_lines_location_id_fkey',
          columns: ['location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_adjustment_lines',
        foreignKey: {
          name: 'stock_adjustment_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_adjustment_lines',
        foreignKey: {
          name: 'stock_adjustment_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_adjustments',
        foreignKey: {
          name: 'stock_adjustments_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_count_lines',
        foreignKey: {
          name: 'stock_count_lines_count_id_fkey',
          columns: ['count_id'],
          references: { schema: 'public', table: 'stock_counts', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_count_lines',
        foreignKey: {
          name: 'stock_count_lines_location_id_fkey',
          columns: ['location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_count_lines',
        foreignKey: {
          name: 'stock_count_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_count_lines',
        foreignKey: {
          name: 'stock_count_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_counts',
        foreignKey: {
          name: 'stock_counts_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_counts',
        foreignKey: {
          name: 'stock_counts_warehouse_id_fkey',
          columns: ['warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_issue_lines',
        foreignKey: {
          name: 'stock_issue_lines_issue_id_fkey',
          columns: ['issue_id'],
          references: { schema: 'public', table: 'stock_issues', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_issue_lines',
        foreignKey: {
          name: 'stock_issue_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_issue_lines',
        foreignKey: {
          name: 'stock_issue_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_issues',
        foreignKey: {
          name: 'stock_issues_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_issues',
        foreignKey: {
          name: 'stock_issues_warehouse_id_fkey',
          columns: ['warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_receipt_lines',
        foreignKey: {
          name: 'stock_receipt_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_receipt_lines',
        foreignKey: {
          name: 'stock_receipt_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_receipt_lines',
        foreignKey: {
          name: 'stock_receipt_lines_receipt_id_fkey',
          columns: ['receipt_id'],
          references: { schema: 'public', table: 'stock_receipts', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_receipts',
        foreignKey: {
          name: 'stock_receipts_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_receipts',
        foreignKey: {
          name: 'stock_receipts_warehouse_id_fkey',
          columns: ['warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_lines',
        foreignKey: {
          name: 'stock_transfer_lines_lot_id_product_id_fkey',
          columns: ['lot_id', 'product_id'],
          references: { schema: 'public', table: 'inventory_lots', columns: ['id', 'product_id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_lines',
        foreignKey: {
          name: 'stock_transfer_lines_product_id_fkey',
          columns: ['product_id'],
          references: { schema: 'public', table: 'products', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_lines',
        foreignKey: {
          name: 'stock_transfer_lines_transfer_id_fkey',
          columns: ['transfer_id'],
          references: { schema: 'public', table: 'stock_transfers', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        foreignKey: {
          name: 'stock_transfer_receipt_lines_receipt_id_fkey',
          columns: ['receipt_id'],
          references: { schema: 'public', table: 'stock_transfer_receipts', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_receipt_lines',
        foreignKey: {
          name: 'stock_transfer_receipt_lines_transfer_line_id_fkey',
          columns: ['transfer_line_id'],
          references: { schema: 'public', table: 'stock_transfer_lines', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfer_receipts',
        foreignKey: {
          name: 'stock_transfer_receipts_transfer_id_fkey',
          columns: ['transfer_id'],
          references: { schema: 'public', table: 'stock_transfers', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfers',
        foreignKey: {
          name: 'stock_transfers_destination_warehouse_id_fkey',
          columns: ['destination_warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfers',
        foreignKey: {
          name: 'stock_transfers_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfers',
        foreignKey: {
          name: 'stock_transfers_source_warehouse_id_fkey',
          columns: ['source_warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'stock_transfers',
        foreignKey: {
          name: 'stock_transfers_transit_location_id_fkey',
          columns: ['transit_location_id'],
          references: { schema: 'public', table: 'inventory_locations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'units_of_measure',
        foreignKey: {
          name: 'units_of_measure_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_roles',
        foreignKey: {
          name: 'user_roles_role_id_fkey',
          columns: ['role_id'],
          references: { schema: 'public', table: 'roles', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_roles',
        foreignKey: {
          name: 'user_roles_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_warehouse_access',
        foreignKey: {
          name: 'user_warehouse_access_user_id_fkey',
          columns: ['user_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'user_warehouse_access',
        foreignKey: {
          name: 'user_warehouse_access_warehouse_id_fkey',
          columns: ['warehouse_id'],
          references: { schema: 'public', table: 'warehouses', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'users',
        foreignKey: {
          name: 'users_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'warehouses',
        foreignKey: {
          name: 'warehouses_organization_id_fkey',
          columns: ['organization_id'],
          references: { schema: 'public', table: 'organizations', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    rawSql({
      id: 'stockflow.postgres.invariants',
      label: 'Add STOCKFLOW PostgreSQL integrity constraints and triggers',
      operationClass: 'additive',
      target: { id: 'postgres' },
      precheck: [],
      execute:       [
        {
          "description": "Apply STOCKFLOW invariant 1",
          "sql": "-- STOCKFLOW PostgreSQL invariants.\n-- These statements are embedded into the Prisma ORM 8 initial migration by\n-- scripts/augment-initial-migration.mjs. Keep each statement after a marker."
        },
        {
          "description": "Apply STOCKFLOW invariant 2",
          "sql": "ALTER TABLE product_unit_conversions\n  ADD CONSTRAINT product_unit_conversions_factor_positive\n  CHECK (factor_to_base > 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 3",
          "sql": "ALTER TABLE inventory_lots\n  ADD CONSTRAINT inventory_lots_expiry_after_manufacture\n  CHECK (expires_at IS NULL OR manufactured_at IS NULL OR expires_at >= manufactured_at);"
        },
        {
          "description": "Apply STOCKFLOW invariant 4",
          "sql": "ALTER TABLE inventory_balances\n  ADD CONSTRAINT inventory_balances_quantity_nonnegative\n  CHECK (quantity >= 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 5",
          "sql": "ALTER TABLE inventory_lot_balances\n  ADD CONSTRAINT inventory_lot_balances_quantity_nonnegative\n  CHECK (quantity >= 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 6",
          "sql": "ALTER TABLE inventory_movement_lines\n  ADD CONSTRAINT inventory_movement_lines_quantity_valid\n  CHECK (input_quantity > 0 AND conversion_factor > 0 AND base_quantity_delta <> 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 7",
          "sql": "ALTER TABLE stock_transfers\n  ADD CONSTRAINT stock_transfers_distinct_warehouses\n  CHECK (source_warehouse_id <> destination_warehouse_id);"
        },
        {
          "description": "Apply STOCKFLOW invariant 8",
          "sql": "ALTER TABLE stock_transfer_lines\n  ADD CONSTRAINT stock_transfer_lines_quantity_positive\n  CHECK (dispatched_quantity > 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 9",
          "sql": "ALTER TABLE stock_transfer_receipt_lines\n  ADD CONSTRAINT stock_transfer_receipt_lines_quantities_valid\n  CHECK (\n    accepted_quantity >= 0\n    AND damaged_quantity >= 0\n    AND missing_quantity >= 0\n    AND accepted_quantity + damaged_quantity + missing_quantity > 0\n    AND (\n      (damaged_quantity = 0 AND missing_quantity = 0)\n      OR coalesce(length(trim(exception_reason)) > 0, false)\n    )\n  );"
        },
        {
          "description": "Apply STOCKFLOW invariant 10",
          "sql": "ALTER TABLE stock_receipt_lines\n  ADD CONSTRAINT stock_receipt_lines_quantity_positive\n  CHECK (quantity > 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 11",
          "sql": "ALTER TABLE stock_issue_lines\n  ADD CONSTRAINT stock_issue_lines_quantity_positive\n  CHECK (quantity > 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 12",
          "sql": "ALTER TABLE stock_adjustment_lines\n  ADD CONSTRAINT stock_adjustment_lines_delta_nonzero\n  CHECK (quantity_delta <> 0);"
        },
        {
          "description": "Apply STOCKFLOW invariant 13",
          "sql": "ALTER TABLE stock_count_lines\n  ADD CONSTRAINT stock_count_lines_quantities_nonnegative\n  CHECK (snapshot_quantity >= 0 AND (counted_quantity IS NULL OR counted_quantity >= 0));"
        },
        {
          "description": "Apply STOCKFLOW invariant 14",
          "sql": "CREATE UNIQUE INDEX stock_count_lines_without_lot_uq\n  ON stock_count_lines (count_id, product_id, location_id)\n  WHERE lot_id IS NULL;"
        },
        {
          "description": "Apply STOCKFLOW invariant 15",
          "sql": "CREATE UNIQUE INDEX stock_count_lines_with_lot_uq\n  ON stock_count_lines (count_id, product_id, location_id, lot_id)\n  WHERE lot_id IS NOT NULL;"
        },
        {
          "description": "Apply STOCKFLOW invariant 16",
          "sql": "CREATE OR REPLACE FUNCTION stockflow_assert_movement_tracking_dimensions()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nDECLARE\n  v_line_id uuid;\n  v_tracking text;\n  v_lot_id uuid;\n  v_expected numeric;\n  v_serial_count bigint;\nBEGIN\n  IF TG_TABLE_NAME = 'inventory_movement_lines' THEN\n    IF TG_OP = 'DELETE' THEN\n      v_line_id := OLD.id;\n    ELSE\n      v_line_id := NEW.id;\n    END IF;\n  ELSE\n    IF TG_OP = 'DELETE' THEN\n      v_line_id := OLD.movement_line_id;\n    ELSE\n      v_line_id := NEW.movement_line_id;\n    END IF;\n  END IF;\n\n  SELECT p.tracking_mode::text, l.lot_id, abs(l.base_quantity_delta)\n    INTO v_tracking, v_lot_id, v_expected\n  FROM inventory_movement_lines l\n  JOIN products p ON p.id = l.product_id\n  WHERE l.id = v_line_id;\n\n  IF NOT FOUND THEN\n    RETURN NULL;\n  END IF;\n\n  IF v_tracking IN ('LOT', 'LOT_AND_SERIAL') AND v_lot_id IS NULL THEN\n    RAISE EXCEPTION 'Lot-tracked product requires a lot on every movement line'\n      USING ERRCODE = '23514';\n  END IF;\n\n  IF v_tracking NOT IN ('LOT', 'LOT_AND_SERIAL') AND v_lot_id IS NOT NULL THEN\n    RAISE EXCEPTION 'A lot may only be attached to a lot-tracked product'\n      USING ERRCODE = '23514';\n  END IF;\n\n  SELECT count(*) INTO v_serial_count\n  FROM movement_line_serials\n  WHERE movement_line_id = v_line_id;\n\n  IF v_tracking IN ('SERIAL', 'LOT_AND_SERIAL') THEN\n    IF v_expected <> trunc(v_expected) OR v_serial_count::numeric <> v_expected THEN\n      RAISE EXCEPTION 'Serial-tracked movement quantity must equal the number of linked serials'\n        USING ERRCODE = '23514';\n    END IF;\n  ELSIF v_serial_count <> 0 THEN\n    RAISE EXCEPTION 'Serial identities may only be linked to serial-tracked products'\n      USING ERRCODE = '23514';\n  END IF;\n\n  RETURN NULL;\nEND;\n$$;"
        },
        {
          "description": "Apply STOCKFLOW invariant 17",
          "sql": "CREATE CONSTRAINT TRIGGER inventory_movement_lines_tracking_dimensions_ct\nAFTER INSERT OR UPDATE ON inventory_movement_lines\nDEFERRABLE INITIALLY DEFERRED\nFOR EACH ROW\nEXECUTE FUNCTION stockflow_assert_movement_tracking_dimensions();"
        },
        {
          "description": "Apply STOCKFLOW invariant 18",
          "sql": "CREATE CONSTRAINT TRIGGER movement_line_serials_tracking_dimensions_ct\nAFTER INSERT OR DELETE ON movement_line_serials\nDEFERRABLE INITIALLY DEFERRED\nFOR EACH ROW\nEXECUTE FUNCTION stockflow_assert_movement_tracking_dimensions();"
        },
        {
          "description": "Apply STOCKFLOW invariant 19",
          "sql": "CREATE OR REPLACE FUNCTION stockflow_assert_internal_movement_balanced()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nDECLARE\n  v_movement_id uuid;\n  v_kind text;\nBEGIN\n  IF TG_TABLE_NAME = 'inventory_movements' THEN\n    v_movement_id := NEW.id;\n  ELSIF TG_OP = 'DELETE' THEN\n    v_movement_id := OLD.movement_id;\n  ELSE\n    v_movement_id := NEW.movement_id;\n  END IF;\n\n  SELECT kind::text INTO v_kind\n  FROM inventory_movements\n  WHERE id = v_movement_id;\n\n  IF v_kind IN ('TRANSFER_DISPATCH', 'TRANSFER_RECEIPT') THEN\n    IF NOT EXISTS (\n      SELECT 1 FROM inventory_movement_lines WHERE movement_id = v_movement_id\n    ) OR EXISTS (\n      SELECT 1\n      FROM inventory_movement_lines\n      WHERE movement_id = v_movement_id\n      GROUP BY product_id, lot_id\n      HAVING sum(base_quantity_delta) <> 0\n    ) THEN\n      RAISE EXCEPTION 'Internal transfer movement must balance to zero per product and lot'\n        USING ERRCODE = '23514';\n    END IF;\n  END IF;\n\n  RETURN NULL;\nEND;\n$$;"
        },
        {
          "description": "Apply STOCKFLOW invariant 20",
          "sql": "CREATE CONSTRAINT TRIGGER inventory_movements_balanced_ct\nAFTER INSERT ON inventory_movements\nDEFERRABLE INITIALLY DEFERRED\nFOR EACH ROW\nEXECUTE FUNCTION stockflow_assert_internal_movement_balanced();"
        },
        {
          "description": "Apply STOCKFLOW invariant 21",
          "sql": "CREATE CONSTRAINT TRIGGER inventory_movement_lines_balanced_ct\nAFTER INSERT OR UPDATE OR DELETE ON inventory_movement_lines\nDEFERRABLE INITIALLY DEFERRED\nFOR EACH ROW\nEXECUTE FUNCTION stockflow_assert_internal_movement_balanced();"
        },
        {
          "description": "Apply STOCKFLOW invariant 22",
          "sql": "CREATE OR REPLACE FUNCTION stockflow_assert_transfer_receipt_limit()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nDECLARE\n  v_line_id uuid;\n  v_dispatched numeric;\n  v_received numeric;\n  v_receipt_transfer uuid;\n  v_line_transfer uuid;\nBEGIN\n  IF TG_OP = 'DELETE' THEN\n    v_line_id := OLD.transfer_line_id;\n  ELSE\n    v_line_id := NEW.transfer_line_id;\n  END IF;\n\n  SELECT transfer_id INTO v_receipt_transfer\n  FROM stock_transfer_receipts\n  WHERE id = CASE WHEN TG_OP = 'DELETE' THEN OLD.receipt_id ELSE NEW.receipt_id END;\n\n  SELECT transfer_id, dispatched_quantity\n    INTO v_line_transfer, v_dispatched\n  FROM stock_transfer_lines\n  WHERE id = v_line_id\n  FOR UPDATE;\n\n  IF v_receipt_transfer IS DISTINCT FROM v_line_transfer THEN\n    RAISE EXCEPTION 'Transfer receipt line must reference a line from the same transfer'\n      USING ERRCODE = '23514';\n  END IF;\n\n  SELECT coalesce(sum(accepted_quantity + damaged_quantity + missing_quantity), 0)\n    INTO v_received\n  FROM stock_transfer_receipt_lines\n  WHERE transfer_line_id = v_line_id;\n\n  IF v_received > v_dispatched THEN\n    RAISE EXCEPTION 'Cumulative transfer receipt quantity exceeds dispatched quantity'\n      USING ERRCODE = '23514';\n  END IF;\n\n  RETURN NULL;\nEND;\n$$;"
        },
        {
          "description": "Apply STOCKFLOW invariant 23",
          "sql": "CREATE CONSTRAINT TRIGGER stock_transfer_receipt_limit_ct\nAFTER INSERT OR UPDATE OR DELETE ON stock_transfer_receipt_lines\nDEFERRABLE INITIALLY DEFERRED\nFOR EACH ROW\nEXECUTE FUNCTION stockflow_assert_transfer_receipt_limit();"
        },
        {
          "description": "Apply STOCKFLOW invariant 24",
          "sql": "CREATE OR REPLACE FUNCTION stockflow_reject_ledger_mutation()\nRETURNS trigger\nLANGUAGE plpgsql\nAS $$\nBEGIN\n  RAISE EXCEPTION 'Inventory ledger history is append-only; use a compensating movement'\n    USING ERRCODE = '55000';\nEND;\n$$;"
        },
        {
          "description": "Apply STOCKFLOW invariant 25",
          "sql": "CREATE TRIGGER inventory_movements_immutable\nBEFORE UPDATE OR DELETE ON inventory_movements\nFOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();"
        },
        {
          "description": "Apply STOCKFLOW invariant 26",
          "sql": "CREATE TRIGGER inventory_movement_lines_immutable\nBEFORE UPDATE OR DELETE ON inventory_movement_lines\nFOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();"
        },
        {
          "description": "Apply STOCKFLOW invariant 27",
          "sql": "CREATE TRIGGER movement_line_serials_immutable\nBEFORE UPDATE OR DELETE ON movement_line_serials\nFOR EACH ROW EXECUTE FUNCTION stockflow_reject_ledger_mutation();"
        }
      ],
      postcheck: [],
    }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
