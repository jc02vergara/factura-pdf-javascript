# Reporte de factura en PDF con JavaScript

Semana 7 – Tarea 1 · Aplicaciones Web · Jean Vergara

Aplicación web que genera el reporte de una factura en PDF usando **JavaScript** (librería **jsPDF**
y su complemento **jspdf-autotable**), equivalente al ejercicio de clase hecho con FPDF.
Los datos de la factura (emisor, cliente y detalle) se leen de una base de datos **SQLite**.

## Equivalencias FPDF → jsPDF

| FPDF (PHP)            | jsPDF (JavaScript)                         |
|-----------------------|--------------------------------------------|
| `new FPDF()` / `AddPage()` | `new jsPDF({ format: 'a4' })` / `addPage()` |
| `SetFont()`           | `setFont()` + `setFontSize()`              |
| `Cell()` / `MultiCell()` | `text()`, `rect()`, `splitTextToSize()` |
| `Image()`             | `addImage()`                               |
| `Header()` / `Footer()` | `encabezado()` / `piePagina()`           |
| Tablas con celdas     | `autoTable()` (con salto de página)        |
| `Output()`            | `save()` / `output()`                      |

## Estructura

```
db/schema.sql            Tablas: empresa, clientes, productos, facturas, detalle_factura
db/seed.sql              Datos de prueba (2 facturas)
src/db.js                Consultas a la base de datos (se crea sola al iniciar)
src/server.js            Servidor Express: API /api/facturas y /api/facturas/:id
src/generar-factura.js   Genera el PDF desde consola (Node.js)
public/index.html        Interfaz: lista de facturas, vista previa y descarga
public/js/factura-pdf.js Generador del reporte (encabezado, celdas, tabla, totales, pie)
public/js/app.js         Consume la API y genera el PDF en el navegador
salida/                  PDFs de ejemplo generados
```

## Ejecución

Requisitos: Node.js 18 o superior.

```bash
npm install
npm start                 # abrir http://localhost:3000 → "Ver PDF" o "Descargar"
npm run pdf -- 1          # genera salida/Factura_<numero>.pdf desde consola
```

## Contenido del reporte

- Hoja A4, logo (imagen), datos del emisor y recuadro con número y fecha de factura.
- Datos del cliente y forma de pago.
- Tabla de detalle: código, descripción, cantidad, precio unitario, descuento y subtotal.
- Totales: subtotal 15 %, subtotal 0 %, descuento, IVA 15 % y total a pagar.
- Valor en letras, pie de página con "Página X de Y" en todas las hojas.
