CREATE DATABASE IF NOT EXISTS bonanza_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE bonanza_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS historial_reportes;
DROP TABLE IF EXISTS detalle_venta;
DROP TABLE IF EXISTS ventas;
DROP TABLE IF EXISTS movimientos_inventario;
DROP TABLE IF EXISTS alertas_stock;
DROP TABLE IF EXISTS lotes_produccion;
DROP TABLE IF EXISTS predicciones_demanda;
DROP TABLE IF EXISTS analisis_rotacion;
DROP TABLE IF EXISTS recomendaciones_ia;
DROP TABLE IF EXISTS reportes;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS empleados;
DROP TABLE IF EXISTS roles;
DROP TABLE IF EXISTS metodos_pago;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS categorias_producto;
DROP TABLE IF EXISTS eficiencia_produccion;
DROP TABLE IF EXISTS configuracion_empresa;
DROP TABLE IF EXISTS configuracion_inventario;
DROP TABLE IF EXISTS configuracion_notificaciones;
DROP TABLE IF EXISTS respaldos_sistema;
DROP TABLE IF EXISTS resumen_dashboard;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE categorias_producto (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nombre_categoria VARCHAR(100) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE productos (
  id_producto INT AUTO_INCREMENT PRIMARY KEY,
  nombre_producto VARCHAR(150) NOT NULL,
  descripcion VARCHAR(255),
  precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_actual INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  fecha_vencimiento DATE,
  estado_stock VARCHAR(30) NOT NULL DEFAULT 'good',
  estado VARCHAR(30) NOT NULL DEFAULT 'activo',
  id_categoria INT NOT NULL,
  CONSTRAINT fk_productos_categoria
    FOREIGN KEY (id_categoria) REFERENCES categorias_producto(id_categoria)
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE roles (
  id_rol INT AUTO_INCREMENT PRIMARY KEY,
  nombre_rol VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE empleados (
  id_empleado INT AUTO_INCREMENT PRIMARY KEY,
  nombres VARCHAR(120) NOT NULL,
  apellidos VARCHAR(120) NOT NULL,
  dni VARCHAR(20) UNIQUE,
  telefono VARCHAR(30),
  correo VARCHAR(150) UNIQUE,
  cargo VARCHAR(80),
  estado VARCHAR(30) NOT NULL DEFAULT 'activo'
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'active',
  ultimo_acceso DATETIME,
  id_empleado INT,
  id_rol INT NOT NULL,
  CONSTRAINT fk_usuarios_empleado
    FOREIGN KEY (id_empleado) REFERENCES empleados(id_empleado)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT fk_usuarios_rol
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE metodos_pago (
  id_metodo_pago INT AUTO_INCREMENT PRIMARY KEY,
  nombre_metodo VARCHAR(80) NOT NULL UNIQUE,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE ventas (
  id_venta INT AUTO_INCREMENT PRIMARY KEY,
  codigo_venta VARCHAR(60) NOT NULL UNIQUE,
  fecha_venta DATETIME NOT NULL,
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  estado VARCHAR(30) NOT NULL DEFAULT 'completada',
  id_usuario INT,
  id_metodo_pago INT,
  CONSTRAINT fk_ventas_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT fk_ventas_metodo_pago
    FOREIGN KEY (id_metodo_pago) REFERENCES metodos_pago(id_metodo_pago)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE detalle_venta (
  id_detalle_venta INT AUTO_INCREMENT PRIMARY KEY,
  cantidad INT NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,
  CONSTRAINT fk_detalle_venta_venta
    FOREIGN KEY (id_venta) REFERENCES ventas(id_venta)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_detalle_venta_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE movimientos_inventario (
  id_movimiento INT AUTO_INCREMENT PRIMARY KEY,
  tipo_movimiento VARCHAR(30) NOT NULL,
  cantidad INT NOT NULL,
  fecha_movimiento DATETIME NOT NULL,
  observacion VARCHAR(255),
  id_producto INT NOT NULL,
  id_usuario INT,
  CONSTRAINT fk_movimientos_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE,
  CONSTRAINT fk_movimientos_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE alertas_stock (
  id_alerta INT AUTO_INCREMENT PRIMARY KEY,
  tipo_alerta VARCHAR(30) NOT NULL,
  mensaje VARCHAR(255) NOT NULL,
  fecha_alerta DATETIME NOT NULL,
  estado VARCHAR(30) NOT NULL DEFAULT 'pendiente',
  id_producto INT NOT NULL,
  CONSTRAINT fk_alertas_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE lotes_produccion (
  id_lote INT AUTO_INCREMENT PRIMARY KEY,
  codigo_lote VARCHAR(60) NOT NULL UNIQUE,
  cantidad INT NOT NULL,
  fecha_inicio DATE,
  fecha_fin DATE,
  progreso INT NOT NULL DEFAULT 0,
  estado VARCHAR(30) NOT NULL DEFAULT 'pending',
  id_producto INT NOT NULL,
  CONSTRAINT fk_lotes_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE eficiencia_produccion (
  id_eficiencia INT AUTO_INCREMENT PRIMARY KEY,
  mes VARCHAR(20) NOT NULL,
  anio INT NOT NULL,
  porcentaje_eficiencia DECIMAL(5,2) NOT NULL,
  observacion VARCHAR(255),
  UNIQUE KEY uk_eficiencia_mes_anio (mes, anio)
) ENGINE=InnoDB;

CREATE TABLE predicciones_demanda (
  id_prediccion INT AUTO_INCREMENT PRIMARY KEY,
  semana VARCHAR(20) NOT NULL,
  demanda_real INT NOT NULL DEFAULT 0,
  demanda_predicha INT NOT NULL DEFAULT 0,
  porcentaje_precision DECIMAL(5,2) NOT NULL DEFAULT 0,
  fecha_prediccion DATE NOT NULL,
  id_producto INT NOT NULL,
  CONSTRAINT fk_predicciones_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE analisis_rotacion (
  id_rotacion INT AUTO_INCREMENT PRIMARY KEY,
  porcentaje_rotacion DECIMAL(5,2) NOT NULL,
  periodo VARCHAR(30) NOT NULL,
  estado_rotacion VARCHAR(30) NOT NULL,
  id_producto INT NOT NULL,
  CONSTRAINT fk_rotacion_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE recomendaciones_ia (
  id_recomendacion INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  descripcion VARCHAR(255) NOT NULL,
  prioridad VARCHAR(30) NOT NULL,
  accion_sugerida VARCHAR(255) NOT NULL,
  impacto_estimado VARCHAR(120),
  estado VARCHAR(30) NOT NULL DEFAULT 'activa',
  fecha_generacion DATETIME NOT NULL,
  id_producto INT NOT NULL,
  CONSTRAINT fk_recomendaciones_producto
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reportes (
  id_reporte INT AUTO_INCREMENT PRIMARY KEY,
  nombre_reporte VARCHAR(150) NOT NULL,
  tipo_reporte VARCHAR(80) NOT NULL,
  fecha_generacion DATETIME NOT NULL,
  formato VARCHAR(20),
  tamano_archivo VARCHAR(30),
  id_usuario INT,
  CONSTRAINT fk_reportes_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE historial_reportes (
  id_historial INT AUTO_INCREMENT PRIMARY KEY,
  fecha_descarga DATETIME NOT NULL,
  formato_descarga VARCHAR(20) NOT NULL,
  id_reporte INT NOT NULL,
  id_usuario INT,
  CONSTRAINT fk_historial_reporte
    FOREIGN KEY (id_reporte) REFERENCES reportes(id_reporte)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE configuracion_empresa (
  id_empresa INT AUTO_INCREMENT PRIMARY KEY,
  nombre_empresa VARCHAR(150) NOT NULL,
  ruc VARCHAR(20),
  direccion VARCHAR(255),
  telefono VARCHAR(30),
  email VARCHAR(150)
) ENGINE=InnoDB;

CREATE TABLE configuracion_inventario (
  id_config_inventario INT AUTO_INCREMENT PRIMARY KEY,
  nivel_stock_critico INT NOT NULL DEFAULT 20,
  nivel_stock_bajo INT NOT NULL DEFAULT 40,
  dias_alerta_vencimiento INT NOT NULL DEFAULT 7,
  reorden_automatico BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE configuracion_notificaciones (
  id_config_notificacion INT AUTO_INCREMENT PRIMARY KEY,
  stock_bajo BOOLEAN NOT NULL DEFAULT TRUE,
  productos_vencidos BOOLEAN NOT NULL DEFAULT TRUE,
  ventas_diarias BOOLEAN NOT NULL DEFAULT TRUE,
  produccion BOOLEAN NOT NULL DEFAULT TRUE,
  recomendaciones_ia BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB;

CREATE TABLE respaldos_sistema (
  id_respaldo INT AUTO_INCREMENT PRIMARY KEY,
  frecuencia_backup VARCHAR(30),
  fecha_ultimo_backup DATETIME,
  ubicacion_backup VARCHAR(255),
  estado VARCHAR(30)
) ENGINE=InnoDB;

CREATE TABLE resumen_dashboard (
  id_resumen INT AUTO_INCREMENT PRIMARY KEY,
  ventas_mes DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_productos INT NOT NULL DEFAULT 0,
  stock_normal INT NOT NULL DEFAULT 0,
  stock_bajo INT NOT NULL DEFAULT 0,
  stock_critico INT NOT NULL DEFAULT 0,
  margen_ganancia DECIMAL(5,2) NOT NULL DEFAULT 0,
  rotacion_stock DECIMAL(5,2) NOT NULL DEFAULT 0,
  fecha_actualizacion DATETIME NOT NULL
) ENGINE=InnoDB;

INSERT INTO categorias_producto (id_categoria, nombre_categoria, descripcion) VALUES
  (1, 'Yogurt', 'Productos derivados de yogurt'),
  (2, 'Helado', 'Helados artesanales'),
  (3, 'Queso', 'Quesos frescos y procesados'),
  (4, 'Mantequilla', 'Mantequillas y untables'),
  (5, 'Leche', 'Productos lacteos');

INSERT INTO productos
  (id_producto, nombre_producto, descripcion, precio, stock_actual, stock_minimo, fecha_vencimiento, estado_stock, estado, id_categoria)
VALUES
  (1, 'Yogurt Natural 1L', 'Yogurt natural familiar', 8.50, 450, 200, '2026-06-15', 'good', 'activo', 1),
  (2, 'Helado Vainilla 1L', 'Helado artesanal de vainilla', 12.00, 180, 150, '2026-07-20', 'good', 'activo', 2),
  (3, 'Queso Fresco 500g', 'Queso fresco pasteurizado', 15.50, 85, 100, '2026-05-25', 'low', 'activo', 3),
  (4, 'Mantequilla 250g', 'Mantequilla cremosa', 6.00, 320, 200, '2026-08-10', 'good', 'activo', 4),
  (5, 'Leche Entera 1L', 'Leche entera pasteurizada', 4.50, 45, 100, '2026-05-18', 'critical', 'activo', 5),
  (6, 'Yogurt Fresa 1L', 'Yogurt sabor fresa', 9.00, 380, 200, '2026-06-10', 'good', 'activo', 1),
  (7, 'Helado Chocolate 1L', 'Helado artesanal de chocolate', 12.50, 95, 150, '2026-06-15', 'critical', 'activo', 2),
  (8, 'Queso Mozzarella 500g', 'Queso mozzarella para cocina', 17.50, 210, 150, '2026-06-05', 'good', 'activo', 3);

INSERT INTO roles (id_rol, nombre_rol, descripcion) VALUES
  (1, 'Administrador', 'Acceso completo'),
  (2, 'Gerente', 'Gestion comercial'),
  (3, 'Vendedor', 'Punto de venta'),
  (4, 'Almacenero', 'Inventario'),
  (5, 'Produccion', 'Produccion');

INSERT INTO empleados (id_empleado, nombres, apellidos, dni, telefono, correo, cargo, estado) VALUES
  (1, 'Carlos', 'Mendoza', '00000001', '999111222', 'cmendoza@bonanza.pe', 'Administrador', 'activo'),
  (2, 'Ana', 'Garcia', '00000002', '999111223', 'agarcia@bonanza.pe', 'Gerente', 'activo'),
  (3, 'Luis', 'Torres', '00000003', '999111224', 'ltorres@bonanza.pe', 'Vendedor', 'activo'),
  (4, 'Maria', 'Rodriguez', '00000004', '999111225', 'mrodriguez@bonanza.pe', 'Almacenero', 'activo'),
  (5, 'Pedro', 'Sanchez', '00000005', '999111226', 'psanchez@bonanza.pe', 'Produccion', 'inactivo'),
  (6, 'Laura', 'Flores', '00000006', '999111227', 'lflores@bonanza.pe', 'Vendedor', 'activo');

INSERT INTO usuarios (id_usuario, usuario, password, estado, ultimo_acceso, id_empleado, id_rol) VALUES
  (1, 'admin', '$2b$10$example', 'active', '2026-05-10 14:30:00', 1, 1),
  (2, 'agarcia', '$2b$10$example', 'active', '2026-05-10 13:45:00', 2, 2),
  (3, 'ltorres', '$2b$10$example', 'active', '2026-05-10 14:15:00', 3, 3),
  (4, 'mrodriguez', '$2b$10$example', 'active', '2026-05-09 08:20:00', 4, 4),
  (5, 'psanchez', '$2b$10$example', 'inactive', '2026-05-05 16:00:00', 5, 5),
  (6, 'lflores', '$2b$10$example', 'active', '2026-05-10 12:30:00', 6, 3);

INSERT INTO metodos_pago (id_metodo_pago, nombre_metodo, descripcion) VALUES
  (1, 'Efectivo', 'Pago en caja'),
  (2, 'Tarjeta', 'Tarjeta de debito o credito'),
  (3, 'Transferencia', 'Transferencia bancaria');

INSERT INTO ventas (id_venta, codigo_venta, fecha_venta, total, estado, id_usuario, id_metodo_pago) VALUES
  (1, '#001234', '2026-05-10 14:30:00', 125.50, 'completada', 3, 1),
  (2, '#001233', '2026-05-10 13:15:00', 89.00, 'completada', 3, 2),
  (3, '#001232', '2026-05-10 12:45:00', 245.00, 'completada', 6, 3),
  (4, '#001231', '2026-05-10 11:20:00', 42.50, 'completada', 6, 1);

INSERT INTO detalle_venta (id_detalle_venta, cantidad, precio_unitario, subtotal, id_venta, id_producto) VALUES
  (1, 5, 8.50, 42.50, 1, 1),
  (2, 3, 12.00, 36.00, 2, 2),
  (3, 8, 15.50, 124.00, 3, 3),
  (4, 2, 6.00, 12.00, 4, 4);

INSERT INTO movimientos_inventario
  (id_movimiento, tipo_movimiento, cantidad, fecha_movimiento, observacion, id_producto, id_usuario)
VALUES
  (1, 'entrada', 500, '2026-05-08 09:00:00', 'Produccion lote L-245', 1, 4),
  (2, 'salida', 5, '2026-05-10 14:30:00', 'Venta #001234', 1, 3),
  (3, 'salida', 3, '2026-05-10 13:15:00', 'Venta #001233', 2, 3),
  (4, 'ajuste', 20, '2026-05-09 10:00:00', 'Ajuste por inventario fisico', 5, 4);

INSERT INTO alertas_stock (id_alerta, tipo_alerta, mensaje, fecha_alerta, estado, id_producto) VALUES
  (1, 'critical', 'Stock Critico - Leche Entera', '2026-05-10 08:00:00', 'pendiente', 5),
  (2, 'warning', 'Stock Bajo - Queso Fresco', '2026-05-10 08:10:00', 'pendiente', 3),
  (3, 'critical', 'Stock Critico - Helado Chocolate', '2026-05-10 08:15:00', 'pendiente', 7);

INSERT INTO lotes_produccion (id_lote, codigo_lote, cantidad, fecha_inicio, fecha_fin, progreso, estado, id_producto) VALUES
  (1, 'L-245', 500, '2026-05-08', '2026-05-09', 100, 'completed', 1),
  (2, 'L-246', 300, '2026-05-09', '2026-05-10', 65, 'in-progress', 2),
  (3, 'L-247', 200, '2026-05-09', '2026-05-11', 40, 'in-progress', 3),
  (4, 'L-248', 150, '2026-05-10', '2026-05-12', 0, 'pending', 4);

INSERT INTO eficiencia_produccion (id_eficiencia, mes, anio, porcentaje_eficiencia, observacion) VALUES
  (1, 'Ene', 2026, 92, 'Buen rendimiento'),
  (2, 'Feb', 2026, 88, 'Mantenimiento preventivo'),
  (3, 'Mar', 2026, 95, 'Mejora de proceso'),
  (4, 'Abr', 2026, 91, 'Operacion estable'),
  (5, 'May', 2026, 98, 'Produccion optima');

INSERT INTO predicciones_demanda
  (id_prediccion, semana, demanda_real, demanda_predicha, porcentaje_precision, fecha_prediccion, id_producto)
VALUES
  (1, 'Sem 1', 4100, 4200, 97.62, '2026-05-01', 2),
  (2, 'Sem 2', 4600, 4500, 97.83, '2026-05-08', 2),
  (3, 'Sem 3', 5000, 5100, 98.04, '2026-05-15', 2),
  (4, 'Sem 4', 0, 5500, 0.00, '2026-05-22', 2);

INSERT INTO analisis_rotacion (id_rotacion, porcentaje_rotacion, periodo, estado_rotacion, id_producto) VALUES
  (1, 92, 'Mayo 2026', 'high', 1),
  (2, 85, 'Mayo 2026', 'high', 2),
  (3, 78, 'Mayo 2026', 'medium', 3),
  (4, 45, 'Mayo 2026', 'low', 4),
  (5, 88, 'Mayo 2026', 'high', 6);

INSERT INTO recomendaciones_ia
  (id_recomendacion, titulo, descripcion, prioridad, accion_sugerida, impacto_estimado, estado, fecha_generacion, id_producto)
VALUES
  (1, 'Alta demanda prevista', 'Se espera un aumento del 35% en la demanda de helados artesanales este fin de semana.', 'high', 'Aumentar produccion en 40%', '+S/ 8,500 en ventas estimadas', 'activa', '2026-05-10 09:00:00', 2),
  (2, 'Reabastecimiento critico', 'Stock de Leche Entera alcanzara nivel critico en 2 dias segun consumo actual.', 'high', 'Ordenar 200L adicionales', 'Evitar quiebre de stock', 'activa', '2026-05-10 09:05:00', 5),
  (3, 'Optimizacion de produccion', 'Producir Queso Mozzarella los martes genera mayor eficiencia.', 'medium', 'Reprogramar lotes al martes', 'Ahorrar S/ 450/mes', 'activa', '2026-05-10 09:10:00', 8),
  (4, 'Producto de baja rotacion', 'Mantequilla tiene rotacion menor al promedio.', 'low', 'Aplicar descuento 15%', 'Mejorar rotacion en 25%', 'activa', '2026-05-10 09:15:00', 4);

INSERT INTO reportes (id_reporte, nombre_reporte, tipo_reporte, fecha_generacion, formato, tamano_archivo, id_usuario) VALUES
  (1, 'Reporte de Ventas Mensual', 'Ventas', '2026-05-01 08:00:00', 'PDF', '2.5 MB', 1),
  (2, 'Reporte de Produccion Abril', 'Produccion', '2026-04-30 08:00:00', 'PDF', '1.8 MB', 1),
  (3, 'Reporte de Rotacion de Stock', 'Inventario', '2026-05-10 08:00:00', 'Excel', '1.1 MB', 2);

INSERT INTO historial_reportes (id_historial, fecha_descarga, formato_descarga, id_reporte, id_usuario) VALUES
  (1, '2026-05-01 10:30:00', 'PDF', 1, 1),
  (2, '2026-05-02 11:00:00', 'Excel', 1, 2),
  (3, '2026-05-10 12:00:00', 'PDF', 2, 1);

INSERT INTO configuracion_empresa (id_empresa, nombre_empresa, ruc, direccion, telefono, email) VALUES
  (1, 'Bonanza S.A.', '20123456789', 'Av. Los Lacteos 123, Lima, Peru', '+51 1 234-5678', 'contacto@bonanza.pe');

INSERT INTO configuracion_inventario
  (id_config_inventario, nivel_stock_critico, nivel_stock_bajo, dias_alerta_vencimiento, reorden_automatico)
VALUES
  (1, 20, 40, 7, TRUE);

INSERT INTO configuracion_notificaciones
  (id_config_notificacion, stock_bajo, productos_vencidos, ventas_diarias, produccion, recomendaciones_ia)
VALUES
  (1, TRUE, TRUE, TRUE, TRUE, TRUE);

INSERT INTO respaldos_sistema (id_respaldo, frecuencia_backup, fecha_ultimo_backup, ubicacion_backup, estado) VALUES
  (1, 'Diario', '2026-05-10 02:00:00', 'backups/bonanza_db_20260510.sql', 'completado');

INSERT INTO resumen_dashboard
  (id_resumen, ventas_mes, total_productos, stock_normal, stock_bajo, stock_critico, margen_ganancia, rotacion_stock, fecha_actualizacion)
VALUES
  (1, 58000.00, 12450, 892, 156, 8, 32.50, 8.20, '2026-05-10 14:30:00');
