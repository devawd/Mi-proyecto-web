import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const sqlFilePath = process.env.SQL_SYNC_PATH || path.join(projectRoot, 'database', 'bonanza_mariadb.sql');

const tableOrder = [
  'categorias_producto',
  'productos',
  'roles',
  'empleados',
  'usuarios',
  'metodos_pago',
  'ventas',
  'detalle_venta',
  'movimientos_inventario',
  'alertas_stock',
  'lotes_produccion',
  'eficiencia_produccion',
  'predicciones_demanda',
  'analisis_rotacion',
  'recomendaciones_ia',
  'reportes',
  'historial_reportes',
  'configuracion_empresa',
  'configuracion_inventario',
  'configuracion_notificaciones',
  'respaldos_sistema',
  'resumen_dashboard',
];

const primaryKeys = {
  categorias_producto: 'id_categoria',
  productos: 'id_producto',
  roles: 'id_rol',
  empleados: 'id_empleado',
  usuarios: 'id_usuario',
  metodos_pago: 'id_metodo_pago',
  ventas: 'id_venta',
  detalle_venta: 'id_detalle_venta',
  movimientos_inventario: 'id_movimiento',
  alertas_stock: 'id_alerta',
  lotes_produccion: 'id_lote',
  eficiencia_produccion: 'id_eficiencia',
  predicciones_demanda: 'id_prediccion',
  analisis_rotacion: 'id_rotacion',
  recomendaciones_ia: 'id_recomendacion',
  reportes: 'id_reporte',
  historial_reportes: 'id_historial',
  configuracion_empresa: 'id_empresa',
  configuracion_inventario: 'id_config_inventario',
  configuracion_notificaciones: 'id_config_notificacion',
  respaldos_sistema: 'id_respaldo',
  resumen_dashboard: 'id_resumen',
};

const formatDatePart = (value) => String(value).padStart(2, '0');

function formatDate(value, includeTime = true) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const datePart = [
    date.getFullYear(),
    formatDatePart(date.getMonth() + 1),
    formatDatePart(date.getDate()),
  ].join('-');

  if (!includeTime) return datePart;

  const timePart = [
    formatDatePart(date.getHours()),
    formatDatePart(date.getMinutes()),
    formatDatePart(date.getSeconds()),
  ].join(':');

  return `${datePart} ${timePart}`;
}

function sqlValue(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  if (value instanceof Date) return `'${formatDate(value)}'`;
  if (Buffer.isBuffer(value)) return `X'${value.toString('hex')}'`;

  const text = String(value);
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

async function getColumns(table) {
  const columns = await query(`SHOW COLUMNS FROM \`${table}\``);
  return columns.map((column) => column.Field);
}

async function buildInsertBlock(table) {
  const columns = await getColumns(table);
  const orderBy = primaryKeys[table] || columns[0];
  const rows = await query(`SELECT * FROM \`${table}\` ORDER BY \`${orderBy}\``);

  if (!rows.length) return `-- ${table}: sin datos\n`;

  const columnList = columns.map((column) => `\`${column}\``).join(', ');
  const values = rows
    .map((row) => `  (${columns.map((column) => sqlValue(row[column])).join(', ')})`)
    .join(',\n');

  return `INSERT INTO \`${table}\` (${columnList}) VALUES\n${values};\n`;
}

function getSchemaSection(sql) {
  const firstInsert = sql.search(/^INSERT INTO /m);
  if (firstInsert === -1) return `${sql.trim()}\n`;
  return sql.slice(0, firstInsert).trimEnd();
}

export async function syncSqlFile() {
  const currentSql = await fs.readFile(sqlFilePath, 'utf8');
  const schemaSection = getSchemaSection(currentSql);
  const insertBlocks = [];

  for (const table of tableOrder) {
    insertBlocks.push(await buildInsertBlock(table));
  }

  const generatedAt = formatDate(new Date());
  const nextSql = [
    schemaSection,
    '',
    `-- Datos sincronizados automaticamente desde la web: ${generatedAt}`,
    '',
    insertBlocks.join('\n').trimEnd(),
    '',
  ].join('\n');

  await fs.writeFile(sqlFilePath, nextSql, 'utf8');
}

export async function syncSqlFileSafe() {
  try {
    await syncSqlFile();
  } catch (error) {
    console.error('No se pudo sincronizar database/bonanza_mariadb.sql', error);
  }
}
