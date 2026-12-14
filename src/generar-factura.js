// Genera el PDF de una factura desde la línea de comandos (Node.js)
// Uso: node src/generar-factura.js [idFactura]
const fs = require('fs');
const path = require('path');
const { jsPDF } = require('jspdf');
const { autoTable } = require('jspdf-autotable');
const { obtenerFacturaCompleta } = require('./db');
const { generarFacturaPDF } = require('../public/js/factura-pdf');
const LOGO = require('../public/js/logo');

const id = Number(process.argv[2] || 1);
const datos = obtenerFacturaCompleta(id);
if (!datos) {
  console.error(`No existe la factura con id ${id}`);
  process.exit(1);
}

const doc = generarFacturaPDF(jsPDF, autoTable, datos, LOGO);
const carpeta = path.join(__dirname, '..', 'salida');
fs.mkdirSync(carpeta, { recursive: true });
const archivo = path.join(carpeta, `Factura_${datos.factura.numero}.pdf`);
fs.writeFileSync(archivo, Buffer.from(doc.output('arraybuffer')));
console.log(`PDF generado: ${archivo}`);
