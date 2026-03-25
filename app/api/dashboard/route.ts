import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    // Total de productos activos
    const totalProductos = db.prepare('SELECT COUNT(*) as count FROM productos WHERE activo = 1').get() as { count: number };
    
    // Total de proveedores activos
    const totalProveedores = db.prepare('SELECT COUNT(*) as count FROM proveedores WHERE activo = 1').get() as { count: number };
    
    // Total de trabajadores activos
    const totalTrabajadores = db.prepare('SELECT COUNT(*) as count FROM trabajadores WHERE activo = 1').get() as { count: number };
    
    // Total de ventas
    const totalVentas = db.prepare('SELECT COUNT(*) as count FROM ventas').get() as { count: number };
    
    // Ventas de hoy
    const ventasHoy = db.prepare(`
      SELECT COUNT(*) as count, COALESCE(SUM(total), 0) as total 
      FROM ventas 
      WHERE date(created_at) = date('now')
    `).get() as { count: number; total: number };
    
    // Ingresos del mes
    const ingresoMes = db.prepare(`
      SELECT COALESCE(SUM(total), 0) as total 
      FROM ventas 
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `).get() as { total: number };
    
    // Productos con stock bajo
    const productosStockBajo = db.prepare(`
      SELECT COUNT(*) as count 
      FROM productos 
      WHERE activo = 1 AND cantidad <= cantidad_minima
    `).get() as { count: number };
    
    // Productos vencidos
    const productosVencidos = db.prepare(`
      SELECT COUNT(*) as count 
      FROM productos 
      WHERE activo = 1 AND fecha_vencimiento IS NOT NULL AND fecha_vencimiento <= date('now')
    `).get() as { count: number };
    
    // Últimas 5 ventas
    const ventasRecientes = db.prepare(`
      SELECT v.*, t.nombre as trabajador_nombre 
      FROM ventas v 
      LEFT JOIN trabajadores t ON v.trabajador_id = t.id 
      ORDER BY v.created_at DESC 
      LIMIT 5
    `).all();
    
    // Productos más vendidos
    const productosMasVendidos = db.prepare(`
      SELECT p.nombre, SUM(dv.cantidad) as cantidad
      FROM detalle_ventas dv
      JOIN productos p ON dv.producto_id = p.id
      GROUP BY dv.producto_id
      ORDER BY cantidad DESC
      LIMIT 5
    `).all();

    // Ventas por día (últimos 7 días)
    const ventasPorDia = db.prepare(`
      SELECT date(created_at) as fecha, SUM(total) as total, COUNT(*) as cantidad
      FROM ventas
      WHERE created_at >= date('now', '-7 days')
      GROUP BY date(created_at)
      ORDER BY fecha ASC
    `).all();

    return NextResponse.json({
      totalProductos: totalProductos.count,
      totalProveedores: totalProveedores.count,
      totalTrabajadores: totalTrabajadores.count,
      totalVentas: totalVentas.count,
      ventasHoy: ventasHoy.count,
      ingresoHoy: ventasHoy.total,
      ingresoMes: ingresoMes.total,
      productosStockBajo: productosStockBajo.count,
      productosVencidos: productosVencidos.count,
      ventasRecientes,
      productosMasVendidos,
      ventasPorDia
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Error al obtener estadísticas' }, { status: 500 });
  }
}
