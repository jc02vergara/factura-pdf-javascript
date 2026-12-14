// Servidor web: expone la API de facturas y la interfaz que genera el PDF con JavaScript
const path = require('path');
const express = require('express');
const { listarFacturas, obtenerFacturaCompleta } = require('./db');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/vendor/jspdf', express.static(path.join(__dirname, '..', 'node_modules', 'jspdf', 'dist')));
app.use('/vendor/autotable', express.static(path.join(__dirname, '..', 'node_modules', 'jspdf-autotable', 'dist')));

app.get('/api/facturas', (req, res) => {
  res.json(listarFacturas());
});

app.get('/api/facturas/:id', (req, res) => {
  const datos = obtenerFacturaCompleta(Number(req.params.id));
  if (!datos) return res.status(404).json({ mensaje: 'Factura no encontrada' });
  res.json(datos);
});

app.listen(PUERTO, () => console.log(`Servidor en http://localhost:${PUERTO}`));
