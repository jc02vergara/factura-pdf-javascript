// Lógica de la interfaz: consulta la API y genera el PDF en el navegador
(function () {
  'use strict';

  const { jsPDF } = window.jspdf;
  const autoTable = (doc, opciones) => doc.autoTable(opciones);
  const cuerpo = document.getElementById('cuerpo-facturas');
  const mensaje = document.getElementById('mensaje');
  const vista = document.getElementById('vista-previa');

  async function obtenerJSON(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`Error ${respuesta.status} al consultar ${url}`);
    return respuesta.json();
  }

  async function construirPDF(idFactura) {
    const datos = await obtenerJSON(`/api/facturas/${idFactura}`);
    return { doc: FacturaPDF.generarFacturaPDF(jsPDF, autoTable, datos, LOGO_EMPRESA), datos };
  }

  async function verFactura(idFactura) {
    try {
      const { doc } = await construirPDF(idFactura);
      vista.src = doc.output('bloburl');
      vista.hidden = false;
      mensaje.textContent = '';
    } catch (error) {
      mensaje.textContent = error.message;
    }
  }

  async function descargarFactura(idFactura) {
    try {
      const { doc, datos } = await construirPDF(idFactura);
      doc.save(`Factura_${datos.factura.numero}.pdf`);
    } catch (error) {
      mensaje.textContent = error.message;
    }
  }

  function crearBoton(texto, accion) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = texto;
    boton.addEventListener('click', accion);
    return boton;
  }

  async function cargarFacturas() {
    try {
      const facturas = await obtenerJSON('/api/facturas');
      facturas.forEach((f) => {
        const fila = document.createElement('tr');
        [f.numero, f.fecha_emision, f.cliente].forEach((valor) => {
          const celda = document.createElement('td');
          celda.textContent = valor;
          fila.appendChild(celda);
        });
        const acciones = document.createElement('td');
        acciones.append(
          crearBoton('Ver PDF', () => verFactura(f.id_factura)),
          crearBoton('Descargar', () => descargarFactura(f.id_factura))
        );
        fila.appendChild(acciones);
        cuerpo.appendChild(fila);
      });
    } catch (error) {
      mensaje.textContent = error.message;
    }
  }

  cargarFacturas();
})();
