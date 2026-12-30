const applyStockMovement = async (
  client,
  { productId, movementType, quantity, sourceReference, userId, notes = null }
) => {
  const qtyNum = Number(quantity);
  if (!Number.isFinite(qtyNum) || qtyNum === 0) {
    const err = new Error('Stock movement quantity must be non-zero');
    err.statusCode = 400;
    throw err;
  }

  const { rows } = await client.query(
    'SELECT id, name, current_stock FROM products WHERE id = $1 FOR UPDATE',
    [productId]
  );

  if (rows.length === 0) {
    const err = new Error(`Product ${productId} not found`);
    err.statusCode = 404;
    throw err;
  }

  const currentStock = Number(rows[0].current_stock);
  const newStock = currentStock + qtyNum;

  if (newStock < 0) {
    const err = new Error(
      `Insufficient stock for product '${rows[0].name}' (available: ${currentStock}, requested change: ${qtyNum})`
    );
    err.statusCode = 409;
    throw err;
  }

  await client.query(
    'UPDATE products SET current_stock = $1, updated_at = NOW() WHERE id = $2',
    [newStock.toFixed(3), productId]
  );

  const movementRes = await client.query(
    `INSERT INTO stock_movements (product_id, movement_type, quantity, source_reference, user_id, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [productId, movementType, qtyNum.toFixed(3), sourceReference, userId || null, notes]
  );

  return movementRes.rows[0];
};

module.exports = {
  applyStockMovement,
};
