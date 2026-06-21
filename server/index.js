import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, query } from './db.js';
import { syncSqlFile, syncSqlFileSafe } from './sqlSync.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json(data);
const fail = (res, error) => {
  console.error(error);
  res.status(500).json({
    error: 'Error al consultar MariaDB',
    detail: error?.message || String(error),
    code: error?.code,
  });
};

const stockStatus = (stock, min) => {
  const current = Number(stock || 0);
  const minimum = Number(min || 0);
  if (minimum > 0 && current <= minimum * 0.5) return 'critical';
  if (minimum > 0 && current <= minimum) return 'low';
  return 'good';
};

async function ensureCategory(name = 'Lacteos') {
  const categoryName = String(name || 'Lacteos').trim();
  const [existing] = await query('SELECT id_categoria AS id FROM categorias_producto WHERE nombre_categoria = ? LIMIT 1', [categoryName]);
  if (existing) return existing.id;
  const result = await query('INSERT INTO categorias_producto (nombre_categoria, descripcion) VALUES (?, ?)', [categoryName, categoryName]);
  return Number(result.insertId);
}

async function ensureRole(name = 'Vendedor') {
  const roleName = String(name || 'Vendedor').trim();
  const [existing] = await query('SELECT id_rol AS id FROM roles WHERE nombre_rol = ? LIMIT 1', [roleName]);
  if (existing) return existing.id;
  const result = await query('INSERT INTO roles (nombre_rol, descripcion) VALUES (?, ?)', [roleName, roleName]);
  return Number(result.insertId);
}

async function getProductById(id) {
  const [product] = await query(`
    SELECT
      p.id_producto AS id,
      p.nombre_producto AS name,
      COALESCE(c.nombre_categoria, 'Sin categoria') AS category,
      p.precio AS price,
      p.stock_actual AS stock,
      p.stock_minimo AS min,
      DATE_FORMAT(p.fecha_vencimiento, '%Y-%m-%d') AS expiry,
      p.estado_stock AS status
    FROM productos p
    LEFT JOIN categorias_producto c ON c.id_categoria = p.id_categoria
    WHERE p.id_producto = ?
  `, [id]);
  return product;
}

async function getUserById(id) {
  const [user] = await query(`
    SELECT
      u.id_usuario AS id,
      CONCAT(COALESCE(e.nombres, u.usuario), ' ', COALESCE(e.apellidos, '')) AS name,
      COALESCE(e.correo, CONCAT(u.usuario, '@bonanza.pe')) AS email,
      COALESCE(r.nombre_rol, 'Usuario') AS role,
      u.estado AS status,
      DATE_FORMAT(u.ultimo_acceso, '%Y-%m-%d %H:%i') AS lastActive
    FROM usuarios u
    LEFT JOIN empleados e ON e.id_empleado = u.id_empleado
    LEFT JOIN roles r ON r.id_rol = u.id_rol
    WHERE u.id_usuario = ?
  `, [id]);
  return user;
}

app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1 AS ok');
    ok(res, { ok: true, database: process.env.DB_NAME || 'bonanza_db' });
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/sync-sql', async (_req, res) => {
  try {
    await syncSqlFile();
    ok(res, { ok: true, file: 'database/bonanza_mariadb.sql' });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/products', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        p.id_producto AS id,
        p.nombre_producto AS name,
        COALESCE(c.nombre_categoria, 'Sin categoria') AS category,
        p.precio AS price,
        p.stock_actual AS stock,
        p.stock_minimo AS min,
        DATE_FORMAT(p.fecha_vencimiento, '%Y-%m-%d') AS expiry,
        p.estado_stock AS status
      FROM productos p
      LEFT JOIN categorias_producto c ON c.id_categoria = p.id_categoria
      WHERE p.estado = 'activo'
      ORDER BY p.id_producto DESC
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, category, price = 0, stock = 0, min = 0, expiry = null } = req.body;
    if (!name) return res.status(400).json({ error: 'El producto necesita nombre' });
    const categoryId = await ensureCategory(category);
    const status = stockStatus(stock, min);
    const result = await query(
      `INSERT INTO productos
        (nombre_producto, descripcion, precio, stock_actual, stock_minimo, fecha_vencimiento, estado_stock, estado, id_categoria)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'activo', ?)`,
      [name, name, Number(price), Number(stock), Number(min), expiry || null, status, categoryId],
    );
    const product = await getProductById(Number(result.insertId));
    await syncSqlFileSafe();
    ok(res, product);
  } catch (error) {
    fail(res, error);
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { name, category, price = 0, stock = 0, min = 0, expiry = null } = req.body;
    if (!name) return res.status(400).json({ error: 'El producto necesita nombre' });
    const categoryId = await ensureCategory(category);
    const status = stockStatus(stock, min);
    await query(
      `UPDATE productos
       SET nombre_producto = ?, descripcion = ?, precio = ?, stock_actual = ?, stock_minimo = ?,
           fecha_vencimiento = ?, estado_stock = ?, id_categoria = ?
       WHERE id_producto = ?`,
      [name, name, Number(price), Number(stock), Number(min), expiry || null, status, categoryId, req.params.id],
    );
    const product = await getProductById(req.params.id);
    await syncSqlFileSafe();
    ok(res, product);
  } catch (error) {
    fail(res, error);
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await query('UPDATE productos SET estado = ? WHERE id_producto = ?', ['inactivo', req.params.id]);
    await syncSqlFileSafe();
    ok(res, { ok: true });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/users', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        u.id_usuario AS id,
        CONCAT(COALESCE(e.nombres, u.usuario), ' ', COALESCE(e.apellidos, '')) AS name,
        COALESCE(e.correo, CONCAT(u.usuario, '@bonanza.pe')) AS email,
        COALESCE(r.nombre_rol, 'Usuario') AS role,
        u.estado AS status,
        DATE_FORMAT(u.ultimo_acceso, '%Y-%m-%d %H:%i') AS lastActive
      FROM usuarios u
      LEFT JOIN empleados e ON e.id_empleado = u.id_empleado
      LEFT JOIN roles r ON r.id_rol = u.id_rol
      ORDER BY u.id_usuario DESC
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/users', async (req, res) => {
  let connection;
  try {
    const { name, email, role = 'Vendedor', status = 'active' } = req.body;
    if (!name) return res.status(400).json({ error: 'El usuario necesita nombre' });
    const roleId = await ensureRole(role);
    const [firstName, ...lastParts] = String(name).trim().split(/\s+/);
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const employee = await connection.query(
      'INSERT INTO empleados (nombres, apellidos, correo, cargo, estado) VALUES (?, ?, ?, ?, ?)',
      [firstName, lastParts.join(' ') || '', email || '', role, status === 'active' ? 'activo' : 'inactivo'],
    );
    const username = String(email || name).split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, '') || `user${Date.now()}`;
    const user = await connection.query(
      'INSERT INTO usuarios (usuario, password, estado, ultimo_acceso, id_empleado, id_rol) VALUES (?, ?, ?, NOW(), ?, ?)',
      [username, '$2b$10$example', status, employee.insertId, roleId],
    );
    await connection.commit();
    const createdUser = await getUserById(Number(user.insertId));
    await syncSqlFileSafe();
    ok(res, createdUser);
  } catch (error) {
    if (connection) await connection.rollback();
    fail(res, error);
  } finally {
    if (connection) connection.release();
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, email, role = 'Vendedor', status = 'active' } = req.body;
    const roleId = await ensureRole(role);
    const [firstName, ...lastParts] = String(name || '').trim().split(/\s+/);
    const [current] = await query('SELECT id_empleado AS employeeId FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    if (current?.employeeId) {
      await query(
        'UPDATE empleados SET nombres = ?, apellidos = ?, correo = ?, cargo = ?, estado = ? WHERE id_empleado = ?',
        [firstName || name, lastParts.join(' ') || '', email || '', role, status === 'active' ? 'activo' : 'inactivo', current.employeeId],
      );
    }
    await query('UPDATE usuarios SET estado = ?, id_rol = ?, ultimo_acceso = NOW() WHERE id_usuario = ?', [status, roleId, req.params.id]);
    const updatedUser = await getUserById(req.params.id);
    await syncSqlFileSafe();
    ok(res, updatedUser);
  } catch (error) {
    fail(res, error);
  }
});

app.delete('/api/users/:id', async (req, res) => {
  try {
    const [current] = await query('SELECT id_empleado AS employeeId FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    await query('DELETE FROM usuarios WHERE id_usuario = ?', [req.params.id]);
    if (current?.employeeId) await query('DELETE FROM empleados WHERE id_empleado = ?', [current.employeeId]);
    await syncSqlFileSafe();
    ok(res, { ok: true });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/sales/recent', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        v.codigo_venta AS id,
        DATE_FORMAT(v.fecha_venta, '%Y-%m-%d %H:%i') AS date,
        COALESCE(SUM(d.cantidad), 0) AS items,
        v.total AS total,
        COALESCE(m.nombre_metodo, v.estado) AS method
      FROM ventas v
      LEFT JOIN detalle_venta d ON d.id_venta = v.id_venta
      LEFT JOIN metodos_pago m ON m.id_metodo_pago = v.id_metodo_pago
      GROUP BY v.id_venta, v.codigo_venta, v.fecha_venta, v.total, m.nombre_metodo, v.estado
      ORDER BY v.fecha_venta DESC
      LIMIT 10
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/sales', async (req, res) => {
  const { items, idUsuario = 1, idMetodoPago = 1 } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'La venta necesita productos' });
  }

  let connection;
  try {
    const { pool } = await import('./db.js');
    connection = await pool.getConnection();
    await connection.beginTransaction();

    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const total = Number((subtotal * 1.18).toFixed(2));
    const code = `V-${Date.now()}`;

    const sale = await connection.query(
      'INSERT INTO ventas (codigo_venta, fecha_venta, total, estado, id_usuario, id_metodo_pago) VALUES (?, NOW(), ?, ?, ?, ?)',
      [code, total, 'completada', idUsuario, idMetodoPago],
    );

    for (const item of items) {
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      await connection.query(
        'INSERT INTO detalle_venta (cantidad, precio_unitario, subtotal, id_venta, id_producto) VALUES (?, ?, ?, ?, ?)',
        [quantity, price, Number((quantity * price).toFixed(2)), sale.insertId, item.id],
      );
      await connection.query(
        'UPDATE productos SET stock_actual = stock_actual - ? WHERE id_producto = ?',
        [quantity, item.id],
      );
    }

    await connection.commit();
    await syncSqlFileSafe();
    ok(res, { id: sale.insertId.toString(), code, total });
  } catch (error) {
    if (connection) await connection.rollback();
    fail(res, error);
  } finally {
    if (connection) connection.release();
  }
});

app.get('/api/alerts', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        id_alerta AS id,
        tipo_alerta AS type,
        mensaje AS title,
        mensaje AS description,
        'Revisar en inventario' AS action,
        DATE_FORMAT(fecha_alerta, '%Y-%m-%d %H:%i') AS time,
        'Inventario' AS category
      FROM alertas_stock
      ORDER BY fecha_alerta DESC
      LIMIT 30
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.patch('/api/alerts/read-all', async (_req, res) => {
  try {
    await query('UPDATE alertas_stock SET estado = ?', ['leida']);
    await syncSqlFileSafe();
    ok(res, { ok: true });
  } catch (error) {
    fail(res, error);
  }
});

app.delete('/api/alerts/:id', async (req, res) => {
  try {
    await query('UPDATE alertas_stock SET estado = ? WHERE id_alerta = ?', ['leida', req.params.id]);
    await syncSqlFileSafe();
    ok(res, { ok: true });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/production/batches', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        l.codigo_lote AS id,
        p.nombre_producto AS product,
        l.cantidad AS quantity,
        l.estado AS status,
        l.progreso AS progress,
        DATE_FORMAT(l.fecha_inicio, '%Y-%m-%d') AS startDate,
        DATE_FORMAT(l.fecha_fin, '%Y-%m-%d') AS endDate
      FROM lotes_produccion l
      LEFT JOIN productos p ON p.id_producto = l.id_producto
      ORDER BY l.fecha_inicio DESC
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/production/batches', async (req, res) => {
  try {
    const { product, quantity = 0, startDate = null, endDate = null } = req.body;
    const [existingProduct] = await query('SELECT id_producto AS id FROM productos WHERE nombre_producto = ? LIMIT 1', [product]);
    const productId = existingProduct?.id || 1;
    const code = `L-${Date.now().toString().slice(-6)}`;
    await query(
      'INSERT INTO lotes_produccion (codigo_lote, cantidad, fecha_inicio, fecha_fin, progreso, estado, id_producto) VALUES (?, ?, ?, ?, 0, ?, ?)',
      [code, Number(quantity), startDate || new Date(), endDate || null, 'pending', productId],
    );
    const [batch] = await query(`
      SELECT
        l.codigo_lote AS id,
        p.nombre_producto AS product,
        l.cantidad AS quantity,
        l.estado AS status,
        l.progreso AS progress,
        DATE_FORMAT(l.fecha_inicio, '%Y-%m-%d') AS startDate,
        DATE_FORMAT(l.fecha_fin, '%Y-%m-%d') AS endDate
      FROM lotes_produccion l
      LEFT JOIN productos p ON p.id_producto = l.id_producto
      WHERE l.codigo_lote = ?
    `, [code]);
    await syncSqlFileSafe();
    ok(res, batch);
  } catch (error) {
    fail(res, error);
  }
});

app.patch('/api/production/batches/:code', async (req, res) => {
  try {
    const { status, progress } = req.body;
    await query('UPDATE lotes_produccion SET estado = ?, progreso = ? WHERE codigo_lote = ?', [status, Number(progress), req.params.code]);
    await syncSqlFileSafe();
    ok(res, { ok: true });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/production/efficiency', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT mes AS month, porcentaje_eficiencia AS efficiency
      FROM eficiencia_produccion
      ORDER BY anio, id_eficiencia
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/dashboard', async (_req, res) => {
  try {
    const [summary] = await query(`
      SELECT
        COALESCE(SUM(CASE WHEN DATE(fecha_venta) = CURDATE() THEN total ELSE 0 END), 0) AS dailySales,
        COALESCE((
          SELECT SUM(d.cantidad)
          FROM detalle_venta d
          JOIN ventas v2 ON v2.id_venta = d.id_venta
          WHERE DATE(v2.fecha_venta) = CURDATE()
        ), 0) AS productsSold,
        COALESCE((SELECT COUNT(*) FROM productos WHERE estado_stock = 'critical'), 0) AS criticalStock,
        COALESCE((SELECT COUNT(*) FROM lotes_produccion WHERE estado IN ('pending', 'in-progress')), 0) AS pendingOrders
      FROM ventas
    `);
    const salesData = await query(`
      SELECT DATE_FORMAT(fecha_venta, '%a') AS day, SUM(total) AS ventas
      FROM ventas
      WHERE fecha_venta >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(fecha_venta), DATE_FORMAT(fecha_venta, '%a')
      ORDER BY DATE(fecha_venta)
    `);
    const productData = await query(`
      SELECT p.nombre_producto AS name, SUM(d.cantidad) AS value, '#A7D8DE' AS color
      FROM detalle_venta d
      JOIN productos p ON p.id_producto = d.id_producto
      GROUP BY p.id_producto, p.nombre_producto
      ORDER BY value DESC
      LIMIT 5
    `);
    ok(res, { summary, salesData, productData, recentActivity: [] });
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/reports', async (_req, res) => {
  try {
    const rows = await query(`
      SELECT
        id_reporte AS id,
        nombre_reporte AS title,
        tipo_reporte AS type,
        DATE_FORMAT(fecha_generacion, '%Y-%m-%d') AS date,
        tamano_archivo AS size
      FROM reportes
      ORDER BY fecha_generacion DESC
    `);
    ok(res, rows);
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/reports', async (req, res) => {
  try {
    const { title, type = 'General', format = 'PDF', size = '1.2 MB', idUsuario = 1 } = req.body;
    const result = await query(
      'INSERT INTO reportes (nombre_reporte, tipo_reporte, fecha_generacion, formato, tamano_archivo, id_usuario) VALUES (?, ?, NOW(), ?, ?, ?)',
      [title || `Reporte de ${type}`, type, format, size, idUsuario],
    );
    const [report] = await query(`
      SELECT
        id_reporte AS id,
        nombre_reporte AS title,
        tipo_reporte AS type,
        DATE_FORMAT(fecha_generacion, '%Y-%m-%d') AS date,
        tamano_archivo AS size
      FROM reportes
      WHERE id_reporte = ?
    `, [result.insertId]);
    await syncSqlFileSafe();
    ok(res, report);
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/settings/company', async (_req, res) => {
  try {
    const [company] = await query(`
      SELECT
        nombre_empresa AS name,
        ruc,
        direccion AS address,
        telefono AS phone,
        email
      FROM configuracion_empresa
      ORDER BY id_empresa
      LIMIT 1
    `);
    ok(res, company || {});
  } catch (error) {
    fail(res, error);
  }
});

app.put('/api/settings/company', async (req, res) => {
  try {
    const { name, ruc, address, phone, email } = req.body;
    await query(`
      INSERT INTO configuracion_empresa (id_empresa, nombre_empresa, ruc, direccion, telefono, email)
      VALUES (1, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        nombre_empresa = VALUES(nombre_empresa),
        ruc = VALUES(ruc),
        direccion = VALUES(direccion),
        telefono = VALUES(telefono),
        email = VALUES(email)
    `, [name || 'Bonanza S.A.', ruc || '', address || '', phone || '', email || '']);
    const [company] = await query(`
      SELECT nombre_empresa AS name, ruc, direccion AS address, telefono AS phone, email
      FROM configuracion_empresa
      WHERE id_empresa = 1
    `);
    await syncSqlFileSafe();
    ok(res, company);
  } catch (error) {
    fail(res, error);
  }
});

app.get('/api/settings/notifications', async (_req, res) => {
  try {
    const [notifications] = await query(`
      SELECT
        stock_bajo AS lowStock,
        productos_vencidos AS expiredProducts,
        ventas_diarias AS dailySales,
        produccion AS production,
        recomendaciones_ia AS aiRecommendations
      FROM configuracion_notificaciones
      ORDER BY id_config_notificacion
      LIMIT 1
    `);
    ok(res, notifications || {});
  } catch (error) {
    fail(res, error);
  }
});

app.put('/api/settings/notifications', async (req, res) => {
  try {
    const {
      lowStock = true,
      expiredProducts = true,
      dailySales = true,
      production = true,
      aiRecommendations = true,
    } = req.body;
    await query(`
      INSERT INTO configuracion_notificaciones
        (id_config_notificacion, stock_bajo, productos_vencidos, ventas_diarias, produccion, recomendaciones_ia)
      VALUES (1, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        stock_bajo = VALUES(stock_bajo),
        productos_vencidos = VALUES(productos_vencidos),
        ventas_diarias = VALUES(ventas_diarias),
        produccion = VALUES(produccion),
        recomendaciones_ia = VALUES(recomendaciones_ia)
    `, [Boolean(lowStock), Boolean(expiredProducts), Boolean(dailySales), Boolean(production), Boolean(aiRecommendations)]);
    await syncSqlFileSafe();
    ok(res, { lowStock, expiredProducts, dailySales, production, aiRecommendations });
  } catch (error) {
    fail(res, error);
  }
});

app.post('/api/backups', async (req, res) => {
  try {
    const { frequency = 'Diario', location = 'backup-bonanza.json' } = req.body;
    const result = await query(
      'INSERT INTO respaldos_sistema (frecuencia_backup, fecha_ultimo_backup, ubicacion_backup, estado) VALUES (?, NOW(), ?, ?)',
      [frequency, location, 'completado'],
    );
    await syncSqlFileSafe();
    ok(res, { id: Number(result.insertId), frequency, location, status: 'completado' });
  } catch (error) {
    fail(res, error);
  }
});

app.listen(port, () => {
  console.log(`API MariaDB escuchando en http://localhost:${port}`);
});
