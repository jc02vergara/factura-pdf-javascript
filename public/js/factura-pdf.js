/**
 * Generador del reporte de factura en PDF con JavaScript (jsPDF + jspdf-autotable).
 * Equivalente en JavaScript al ejercicio de clase con FPDF:
 *   AddPage -> new jsPDF() / addPage()     Cell -> text() + rect()
 *   SetFont -> setFont()/setFontSize()     Image -> addImage()
 *   Header/Footer -> encabezado() / piePagina()   Tablas -> autoTable()
 * Funciona en el navegador y en Node.js.
 */
(function (global) {
  'use strict';

  const COLOR_PRIMARIO = [31, 58, 95];
  const COLOR_TEXTO = [33, 33, 33];
  const COLOR_GRIS = [110, 110, 110];
  const COLOR_LINEA = [190, 190, 190];
  const MARGEN = 15;

  const moneda = (valor) => '$ ' + Number(valor).toFixed(2);
  const redondear = (valor) => Math.round(valor * 100) / 100;

  function formatearFecha(fechaIso) {
    const [anio, mes, dia] = fechaIso.split('-');
    return `${dia}/${mes}/${anio}`;
  }

  /** Calcula subtotales, descuentos, IVA y total a partir del detalle. */
  function calcularTotales(detalle, porcentajeIva) {
    let subtotalGravado = 0;
    let subtotalCero = 0;
    let totalDescuento = 0;

    const lineas = detalle.map((item) => {
      const bruto = item.cantidad * item.precio_unitario;
      const subtotal = redondear(bruto - item.descuento);
      totalDescuento += item.descuento;
      if (item.aplica_iva) subtotalGravado += subtotal; else subtotalCero += subtotal;
      return { ...item, subtotal };
    });

    subtotalGravado = redondear(subtotalGravado);
    subtotalCero = redondear(subtotalCero);
    const iva = redondear(subtotalGravado * porcentajeIva / 100);
    const total = redondear(subtotalGravado + subtotalCero + iva);

    return { lineas, subtotalGravado, subtotalCero, totalDescuento: redondear(totalDescuento), iva, total };
  }

  /** Convierte un número a letras (dólares y centavos). */
  function numeroALetras(valor) {
    const unidades = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const especiales = ['DIEZ', 'ONCE', 'DOCE', 'TRECE', 'CATORCE', 'QUINCE', 'DIECISÉIS', 'DIECISIETE', 'DIECIOCHO', 'DIECINUEVE'];
    const decenas = ['', '', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const centenas = ['', 'CIENTO', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

    function menorMil(n) {
      if (n === 0) return '';
      if (n === 100) return 'CIEN';
      const c = Math.floor(n / 100);
      const resto = n % 100;
      let texto = centenas[c];
      if (resto > 0) {
        let parte;
        if (resto < 10) parte = unidades[resto];
        else if (resto < 20) parte = especiales[resto - 10];
        else if (resto < 30) parte = resto === 20 ? 'VEINTE' : 'VEINTI' + unidades[resto - 20];
        else parte = decenas[Math.floor(resto / 10)] + (resto % 10 ? ' Y ' + unidades[resto % 10] : '');
        texto = (texto ? texto + ' ' : '') + parte;
      }
      return texto;
    }

    function entero(n) {
      if (n === 0) return 'CERO';
      const millones = Math.floor(n / 1000000);
      const miles = Math.floor((n % 1000000) / 1000);
      const resto = n % 1000;
      const partes = [];
      if (millones) partes.push(millones === 1 ? 'UN MILLÓN' : menorMil(millones) + ' MILLONES');
      if (miles) partes.push(miles === 1 ? 'MIL' : menorMil(miles) + ' MIL');
      if (resto) partes.push(menorMil(resto));
      return partes.join(' ');
    }

    const dolares = Math.floor(valor);
    const centavos = Math.round((valor - dolares) * 100);
    return `${entero(dolares)} CON ${String(centavos).padStart(2, '0')}/100 DÓLARES`;
  }

  /** Encabezado: logo, datos del emisor y recuadro con el número de factura. */
  function encabezado(doc, datos, logo) {
    const { empresa, factura } = datos;
    const anchoPagina = doc.internal.pageSize.getWidth();

    if (logo) doc.addImage(logo, 'PNG', MARGEN, 12, 24, 24);

    doc.setTextColor(...COLOR_PRIMARIO);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(empresa.razon_social, MARGEN + 28, 17);

    doc.setTextColor(...COLOR_TEXTO);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Nombre comercial: ${empresa.nombre_comercial}`, MARGEN + 28, 23);
    doc.text(`RUC: ${empresa.ruc}`, MARGEN + 28, 27.5);
    doc.text(empresa.direccion, MARGEN + 28, 32);
    doc.text(`Tel.: ${empresa.telefono}  |  ${empresa.correo}`, MARGEN + 28, 36.5);

    // Recuadro de la factura (celda con borde)
    const anchoCaja = 58;
    const xCaja = anchoPagina - MARGEN - anchoCaja;
    doc.setDrawColor(...COLOR_PRIMARIO);
    doc.setLineWidth(0.5);
    doc.rect(xCaja, 12, anchoCaja, 25);
    doc.setFillColor(...COLOR_PRIMARIO);
    doc.rect(xCaja, 12, anchoCaja, 8, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('FACTURA', xCaja + anchoCaja / 2, 17.5, { align: 'center' });

    doc.setTextColor(...COLOR_TEXTO);
    doc.setFont('courier', 'bold');
    doc.setFontSize(11);
    doc.text(`No. ${factura.numero}`, xCaja + anchoCaja / 2, 26, { align: 'center' });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Fecha de emisión: ${formatearFecha(factura.fechaEmision)}`, xCaja + anchoCaja / 2, 32.5, { align: 'center' });

    doc.setDrawColor(...COLOR_LINEA);
    doc.setLineWidth(0.3);
    doc.line(MARGEN, 42, anchoPagina - MARGEN, 42);
  }

  /** Bloque de datos del cliente construido con celdas. */
  function bloqueCliente(doc, datos) {
    const { cliente, factura } = datos;
    const anchoUtil = doc.internal.pageSize.getWidth() - MARGEN * 2;
    const y = 47;

    doc.setFillColor(242, 244, 247);
    doc.rect(MARGEN, y, anchoUtil, 24, 'F');
    doc.setDrawColor(...COLOR_LINEA);
    doc.rect(MARGEN, y, anchoUtil, 24);

    const celda = (etiqueta, valor, x, yy) => {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_GRIS);
      doc.text(etiqueta, x, yy);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...COLOR_TEXTO);
      doc.text(String(valor || '-'), x + 28, yy);
    };

    const col2 = MARGEN + anchoUtil / 2 + 10;
    celda('Cliente:', cliente.nombres, MARGEN + 4, y + 7);
    celda('RUC / C.I.:', cliente.identificacion, MARGEN + 4, y + 13);
    celda('Dirección:', cliente.direccion, MARGEN + 4, y + 19);
    celda('Teléfono:', cliente.telefono, col2, y + 13);
    celda('Correo:', cliente.correo, col2, y + 19);
    celda('Forma de pago:', factura.formaPago, col2, y + 7);
  }

  /** Tabla de detalle de productos (autoTable gestiona saltos de página). */
  function tablaDetalle(doc, lineas, autoTable, datos, logo) {
    const filas = lineas.map((l) => [
      l.codigo,
      l.descripcion + (l.aplica_iva ? '' : ' (IVA 0%)'),
      Number(l.cantidad).toFixed(2),
      moneda(l.precio_unitario),
      moneda(l.descuento),
      moneda(l.subtotal),
    ]);

    autoTable(doc, {
      startY: 77,
      margin: { left: MARGEN, right: MARGEN, top: 48, bottom: 22 },
      head: [['Código', 'Descripción', 'Cant.', 'P. Unitario', 'Descuento', 'Subtotal']],
      body: filas,
      theme: 'grid',
      styles: { font: 'helvetica', fontSize: 9, cellPadding: 2, textColor: COLOR_TEXTO, lineColor: COLOR_LINEA, lineWidth: 0.2 },
      headStyles: { fillColor: COLOR_PRIMARIO, textColor: 255, fontStyle: 'bold', halign: 'center' },
      alternateRowStyles: { fillColor: [248, 249, 251] },
      columnStyles: {
        0: { cellWidth: 22 },
        1: { cellWidth: 'auto' },
        2: { cellWidth: 15, halign: 'right' },
        3: { cellWidth: 25, halign: 'right' },
        4: { cellWidth: 23, halign: 'right' },
        5: { cellWidth: 25, halign: 'right' },
      },
      // En páginas siguientes se repite el encabezado
      didDrawPage: (data) => {
        if (data.pageNumber > 1) encabezado(doc, datos, logo);
      },
    });

    return doc.lastAutoTable.finalY;
  }

  /** Resumen de totales y valor en letras. */
  function bloqueTotales(doc, totales, porcentajeIva, yInicio) {
    const anchoPagina = doc.internal.pageSize.getWidth();
    const altoPagina = doc.internal.pageSize.getHeight();
    let y = yInicio + 6;
    if (y + 45 > altoPagina - 22) { doc.addPage(); y = 50; }

    const anchoCaja = 75;
    const x = anchoPagina - MARGEN - anchoCaja;
    const filas = [
      [`Subtotal ${porcentajeIva}%`, totales.subtotalGravado],
      ['Subtotal 0%', totales.subtotalCero],
      ['Total descuento', totales.totalDescuento],
      [`IVA ${porcentajeIva}%`, totales.iva],
    ];

    doc.setDrawColor(...COLOR_LINEA);
    doc.setLineWidth(0.2);
    filas.forEach(([etiqueta, valor], i) => {
      const yy = y + i * 7;
      doc.rect(x, yy, anchoCaja, 7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...COLOR_TEXTO);
      doc.text(etiqueta, x + 3, yy + 4.8);
      doc.text(moneda(valor), x + anchoCaja - 3, yy + 4.8, { align: 'right' });
    });

    const yTotal = y + filas.length * 7;
    doc.setFillColor(...COLOR_PRIMARIO);
    doc.rect(x, yTotal, anchoCaja, 9, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('TOTAL A PAGAR', x + 3, yTotal + 6);
    doc.text(moneda(totales.total), x + anchoCaja - 3, yTotal + 6, { align: 'right' });

    // Información adicional a la izquierda
    const anchoIzq = x - MARGEN - 6;
    doc.setTextColor(...COLOR_GRIS);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Son:', MARGEN, y + 4.8);
    doc.setFont('times', 'italic');
    doc.setFontSize(10);
    doc.setTextColor(...COLOR_TEXTO);
    doc.text(doc.splitTextToSize(numeroALetras(totales.total), anchoIzq), MARGEN, y + 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...COLOR_GRIS);
    doc.text(doc.splitTextToSize('Gracias por su compra. Conserve este documento para cualquier reclamo o garantía.', anchoIzq), MARGEN, y + 24);
  }

  /** Pie de página en todas las hojas: línea, leyenda y "Página X de Y". */
  function piePagina(doc) {
    const total = doc.getNumberOfPages();
    const ancho = doc.internal.pageSize.getWidth();
    const alto = doc.internal.pageSize.getHeight();
    for (let i = 1; i <= total; i++) {
      doc.setPage(i);
      doc.setDrawColor(...COLOR_LINEA);
      doc.setLineWidth(0.3);
      doc.line(MARGEN, alto - 15, ancho - MARGEN, alto - 15);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...COLOR_GRIS);
      doc.text('Documento generado con JavaScript (jsPDF)', MARGEN, alto - 10);
      doc.text(`Página ${i} de ${total}`, ancho - MARGEN, alto - 10, { align: 'right' });
    }
  }

  /**
   * Genera el documento completo.
   * @param {Function} JsPDF   constructor jsPDF
   * @param {Function} autoTable  función del plugin jspdf-autotable
   * @param {Object} datos  { empresa, factura, cliente, detalle } traídos de la base de datos
   * @param {String} logo  imagen en Base64
   */
  function generarFacturaPDF(JsPDF, autoTable, datos, logo) {
    const doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    doc.setProperties({
      title: `Factura ${datos.factura.numero}`,
      subject: 'Reporte de factura',
      author: datos.empresa.razon_social,
    });

    const totales = calcularTotales(datos.detalle, datos.factura.porcentajeIva);
    encabezado(doc, datos, logo);
    bloqueCliente(doc, datos);
    const yFinal = tablaDetalle(doc, totales.lineas, autoTable, datos, logo);
    bloqueTotales(doc, totales, datos.factura.porcentajeIva, yFinal);
    piePagina(doc);
    return doc;
  }

  const api = { generarFacturaPDF, calcularTotales, numeroALetras };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else global.FacturaPDF = api;
})(typeof window !== 'undefined' ? window : globalThis);
