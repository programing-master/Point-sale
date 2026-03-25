import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const venta = db.prepare(`
      SELECT v.*, t.nombre as trabajador_nombre 
      FROM ventas v 
      LEFT JOIN trabajadores t ON v.trabajador_id = t.id 
      WHERE v.id = ?
    `).get(id);

    if (!venta) {
      return NextResponse.json({ error: 'Venta no encontrada' }, { status: 404 });
    }

    const detalles = db.prepare(`
      SELECT dv.*, p.nombre as producto_nombre, p.codigo as producto_codigo
      FROM detalle_ventas dv 
      LEFT JOIN productos p ON dv.producto_id = p.id 
      WHERE dv.venta_id = ?
    `).all(id);

    return NextResponse.json({ ...venta, detalles });
  } catch (error) {
    console.error('Error fetching venta:', error);
    return NextResponse.json({ error: 'Error al obtener venta' }, { status: 500 });
  }
}
