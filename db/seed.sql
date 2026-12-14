-- Datos de prueba
INSERT INTO empresa VALUES (1, 'TECNOSOLUCIONES ANDINAS S.A.', 'TecnoSoluciones', '1891234567001',
  'Av. Cevallos y Montalvo, Ambato - Ecuador', '(03) 242-1234', 'facturacion@tecnosoluciones.ec');

INSERT INTO clientes (identificacion, nombres, direccion, telefono, correo) VALUES
 ('1804567890', 'María Fernanda López Castro', 'Calle Bolívar 12-45, Ambato', '0987654321', 'mflopez@correo.com'),
 ('1790012345001', 'Distribuidora El Sol Cía. Ltda.', 'Av. 10 de Agosto N25-14, Quito', '(02) 255-6677', 'compras@elsol.ec');

INSERT INTO productos (codigo, descripcion, precio_unitario, aplica_iva) VALUES
 ('PRD-001', 'Laptop Lenovo ThinkPad E14 Core i5 16GB', 845.00, 1),
 ('PRD-002', 'Monitor LED 24" Full HD', 159.90, 1),
 ('PRD-003', 'Teclado mecánico inalámbrico', 48.50, 1),
 ('PRD-004', 'Mouse óptico USB', 12.75, 1),
 ('PRD-005', 'Licencia antivirus 1 año', 35.00, 1),
 ('SRV-001', 'Servicio de instalación y configuración', 40.00, 1),
 ('PRD-006', 'Libro técnico "Desarrollo Web Moderno"', 28.00, 0);

INSERT INTO facturas (numero, fecha_emision, id_cliente, forma_pago, porcentaje_iva) VALUES
 ('001-001-000000123', '2026-12-13', 1, 'Tarjeta de crédito', 15),
 ('001-001-000000124', '2026-12-13', 2, 'Transferencia bancaria', 15);

INSERT INTO detalle_factura (id_factura, id_producto, cantidad, precio_unitario, descuento) VALUES
 (1, 1, 1, 845.00, 25.00),
 (1, 2, 2, 159.90, 0),
 (1, 3, 1, 48.50, 0),
 (1, 4, 2, 12.75, 0),
 (1, 5, 1, 35.00, 0),
 (1, 6, 1, 40.00, 0),
 (1, 7, 1, 28.00, 0),
 (2, 2, 10, 159.90, 79.95),
 (2, 4, 25, 12.75, 0),
 (2, 3, 10, 48.50, 24.25),
 (2, 6, 3, 40.00, 0);
