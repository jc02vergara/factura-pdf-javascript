// Acceso a datos (SQLite con better-sqlite3)
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const RUTA_BD = path.join(__dirname, '..', 'db', 'facturacion.db');

function inicializarBaseDatos() {
  const existe = fs.existsSync(RUTA_BD);
  const db = new Database(RUTA_BD);
  if (!existe) {
    db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.join(__dirname, '..', 'db', 'seed.sql'), 'utf8'));
  }
  return db;
}

const db = inicializarBaseDatos();

function listarFacturas() {
  return db.prepare(`
    SELECT f.id_factura, f.numero, f.fecha_emision, c.nombres AS cliente
    FROM facturas f
    JOIN clientes c ON c.id_cliente = f.id_cliente
    ORDER BY f.id_factura`).all();
}

function obtenerFacturaCompleta(idFactura) {
  const cabecera = db.prepare(`
    SELECT f.id_factura, f.numero, f.fecha_emision, f.forma_pago, f.porcentaje_iva,
           c.identificacion, c.nombres, c.direccion, c.telefono, c.correo
    FROM facturas f
    JOIN clientes c ON c.id_cliente = f.id_cliente
    WHERE f.id_factura = ?`).get(idFactura);
  if (!cabecera) return null;

  const detalle = db.prepare(`
    SELECT p.codigo, p.descripcion, p.aplica_iva,
           d.cantidad, d.precio_unitario, d.descuento
    FROM detalle_factura d
    JOIN productos p ON p.id_producto = d.id_producto
    WHERE d.id_factura = ?
    ORDER BY d.id_detalle`).all(idFactura);

  const empresa = db.prepare('SELECT * FROM empresa WHERE id_empresa = 1').get();

  return {
    empresa,
    factura: {
      numero: cabecera.numero,
      fechaEmision: cabecera.fecha_emision,
      formaPago: cabecera.forma_pago,
      porcentajeIva: cabecera.porcentaje_iva,
    },
    cliente: {
      identificacion: cabecera.identificacion,
      nombres: cabecera.nombres,
      direccion: cabecera.direccion,
      telefono: cabecera.telefono,
      correo: cabecera.correo,
    },
    detalle,
  };
}

module.exports = { listarFacturas, obtenerFacturaCompleta };
