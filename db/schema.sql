-- Esquema de base de datos: Facturación
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS detalle_factura;
DROP TABLE IF EXISTS facturas;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS clientes;
DROP TABLE IF EXISTS empresa;

CREATE TABLE empresa (
  id_empresa      INTEGER PRIMARY KEY,
  razon_social    TEXT NOT NULL,
  nombre_comercial TEXT NOT NULL,
  ruc             TEXT NOT NULL,
  direccion       TEXT NOT NULL,
  telefono        TEXT,
  correo          TEXT
);

CREATE TABLE clientes (
  id_cliente      INTEGER PRIMARY KEY AUTOINCREMENT,
  identificacion  TEXT NOT NULL UNIQUE,
  nombres         TEXT NOT NULL,
  direccion       TEXT,
  telefono        TEXT,
  correo          TEXT
);

CREATE TABLE productos (
  id_producto     INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo          TEXT NOT NULL UNIQUE,
  descripcion     TEXT NOT NULL,
  precio_unitario REAL NOT NULL,
  aplica_iva      INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE facturas (
  id_factura      INTEGER PRIMARY KEY AUTOINCREMENT,
  numero          TEXT NOT NULL UNIQUE,
  fecha_emision   TEXT NOT NULL,
  id_cliente      INTEGER NOT NULL REFERENCES clientes(id_cliente),
  forma_pago      TEXT NOT NULL,
  porcentaje_iva  REAL NOT NULL DEFAULT 15
);

CREATE TABLE detalle_factura (
  id_detalle      INTEGER PRIMARY KEY AUTOINCREMENT,
  id_factura      INTEGER NOT NULL REFERENCES facturas(id_factura),
  id_producto     INTEGER NOT NULL REFERENCES productos(id_producto),
  cantidad        REAL NOT NULL,
  precio_unitario REAL NOT NULL,
  descuento       REAL NOT NULL DEFAULT 0
);
