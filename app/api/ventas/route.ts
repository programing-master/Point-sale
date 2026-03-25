import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const buscar = searchParams.get('buscar') || '';
    const fecha = searchParams.get('fecha') || '';
    const fechaInicio = searchParams.get('fechaInicio') || '';
    const fechaFin = searchParams.get('fechaFin') || '';
    const trabajadorId = searchParams.get('trabajador_id') || '';

    let query = `
      SELECT v.*, t.nombre as trabajador_nombre 
      FROM ventas v 
      LEFT JOIN trabajadores t ON v.trabajador_id = t.id 
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (buscar) {
      query += ` AND v.numero_venta LIKE ?`;
      params.push(`%${buscar}%`);
    }

    if (fecha) {
      query += ` AND date(v.created_at) = ?`;
      params.push(fecha);
    }

    if (fechaInicio) {
      query += ` AND date(v.created_at) >= ?`;
      params.push(fechaInicio);
    }

    if (fechaFin) {
      query += ` AND date(v.created_at) <= ?`;
      params.push(fechaFin);
    }

    if (trabajadorId) {
      query += ` AND v.trabajador_id = ?`;
      params.push(parseInt(trabajadorId));
    }

    query += ` ORDER BY v.created_at DESC`;

    const ventas = db.prepare(query).all(...params);
    return NextResponse.json(ventas);
  } catch (error) {
    console.error('Error fetching ventas:', error);
    return NextResponse.json({ error: 'Error al obtener ventas' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { trabajador_id, items, descuento = 0, porcentaje_iva = 16, metodo_pago = 'efectivo', notas } = body;

    // Generar número de venta único
    const fecha = new Date();
    const numeroVenta = `V${fecha.getFullYear()}${String(fecha.getMonth() + 1).padStart(2, '0')}${String(fecha.getDate()).padStart(2, '0')}-${Date.now().toString().slice(-6)}`;

    // Obtener precios de entrada para calcular ganancias
    const productosIds = items.map((item: { producto_id: number }) => item.producto_id);
    const productosInfo = db.prepare(`
      SELECT id, precio_entrada FROM productos WHERE id IN (${productosIds.map(() => '?').join(',')})
    `).all(...productosIds) as { id: number; precio_entrada: number }[];

    const precioEntradaMap: Record<number, number> = {};
    productosInfo.forEach(p => {
      precioEntradaMap[p.id] = p.precio_entrada;
    });

    // Calcular totales
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.precio_unitario * item.cantidad;
    }

    const subtotalConDescuento = subtotal - descuento;
    const iva = subtotalConDescuento * (porcentaje_iva / 100);
    const total = subtotalConDescuento + iva;

    // Iniciar transacción
    const insertVenta = db.prepare(`
      INSERT INTO ventas (numero_venta, trabajador_id, subtotal, descuento, iva, porcentaje_iva, total, metodo_pago, notas)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertDetalle = db.prepare(`
      INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, precio_entrada, subtotal, ganancia)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const actualizarStock = db.prepare(`
      UPDATE productos SET cantidad = cantidad - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
    `);

    const transaction = db.transaction(() => {
      const ventaResult = insertVenta.run(
        numeroVenta,
        trabajador_id,
        subtotal,
        descuento,
        iva,
        porcentaje_iva,
        total,
        metodo_pago,
        notas || null
      );

      const ventaId = ventaResult.lastInsertRowid;

      for (const item of items) {
        const precioEntrada = precioEntradaMap[item.producto_id] || 0;
        const subtotalItem = item.precio_unitario * item.cantidad;
        const gananciaItem = (item.precio_unitario - precioEntrada) * item.cantidad;

        insertDetalle.run(
          ventaId,
          item.producto_id,
          item.cantidad,
          item.precio_unitario,
          precioEntrada,
          subtotalItem,
          gananciaItem
        );

        // Actualizar stock
        actualizarStock.run(item.cantidad, item.producto_id);
      }

      return ventaId;
    });

    const ventaId = transaction();

    // Obtener la venta completa con detalles
    const venta = db.prepare(`
      SELECT v.*, t.nombre as trabajador_nombre 
      FROM ventas v 
      LEFT JOIN trabajadores t ON v.trabajador_id = t.id 
      WHERE v.id = ?
    `).get(ventaId);

    const detalles = db.prepare(`
      SELECT dv.*, p.nombre as producto_nombre 
      FROM detalle_ventas dv 
      LEFT JOIN productos p ON dv.producto_id = p.id 
      WHERE dv.venta_id = ?
    `).all(ventaId);

    return NextResponse.json({ ...venta, detalles }, { status: 201 });
  } catch (error) {
    console.error('Error creating venta:', error);
    return NextResponse.json({ error: 'Error al crear venta' }, { status: 500 });
  }
}
