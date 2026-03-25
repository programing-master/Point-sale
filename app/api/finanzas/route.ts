import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const periodo = searchParams.get('periodo') || 'mes'; // dia, semana, mes, año
    const fechaInicio = searchParams.get('fechaInicio');
    const fechaFin = searchParams.get('fechaFin');

    // Ganancias del día (suma de ganancia por producto vendido)
    const gananciaDiaria = db.prepare(`
      SELECT COALESCE(SUM(dv.ganancia), 0) as total
      FROM detalle_ventas dv
      JOIN ventas v ON dv.venta_id = v.id
      WHERE date(v.created_at) = date('now')
    `).get() as { total: number };

    // Ganancias de la semana
    const gananciaSemanal = db.prepare(`
      SELECT COALESCE(SUM(dv.ganancia), 0) as total
      FROM detalle_ventas dv
      JOIN ventas v ON dv.venta_id = v.id
      WHERE v.created_at >= date('now', '-7 days')
    `).get() as { total: number };

    // Ganancias del mes
    const gananciaMensual = db.prepare(`
      SELECT COALESCE(SUM(dv.ganancia), 0) as total
      FROM detalle_ventas dv
      JOIN ventas v ON dv.venta_id = v.id
      WHERE strftime('%Y-%m', v.created_at) = strftime('%Y-%m', 'now')
    `).get() as { total: number };

    // Ganancias del año
    const gananciaAnual = db.prepare(`
      SELECT COALESCE(SUM(dv.ganancia), 0) as total
      FROM detalle_ventas dv
      JOIN ventas v ON dv.venta_id = v.id
      WHERE strftime('%Y', v.created_at) = strftime('%Y', 'now')
    `).get() as { total: number };

    // Cantidad y total de ventas diarias
    const ventasDiarias = db.prepare(`
      SELECT COUNT(*) as cantidad, COALESCE(SUM(total), 0) as total
      FROM ventas
      WHERE date(created_at) = date('now')
    `).get() as { cantidad: number; total: number };

    // Cantidad y total de ventas semanales
    const ventasSemanales = db.prepare(`
      SELECT COUNT(*) as cantidad, COALESCE(SUM(total), 0) as total
      FROM ventas
      WHERE created_at >= date('now', '-7 days')
    `).get() as { cantidad: number; total: number };

    // Cantidad y total de ventas mensuales
    const ventasMensuales = db.prepare(`
      SELECT COUNT(*) as cantidad, COALESCE(SUM(total), 0) as total
      FROM ventas
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `).get() as { cantidad: number; total: number };

    // Cantidad y total de ventas anuales
    const ventasAnuales = db.prepare(`
      SELECT COUNT(*) as cantidad, COALESCE(SUM(total), 0) as total
      FROM ventas
      WHERE strftime('%Y', created_at) = strftime('%Y', 'now')
    `).get() as { cantidad: number; total: number };

    // Gastos diarios
    const gastosDiarios = db.prepare(`
      SELECT COALESCE(SUM(monto), 0) as total
      FROM gastos
      WHERE fecha = date('now')
    `).get() as { total: number };

    // Gastos semanales
    const gastosSemanales = db.prepare(`
      SELECT COALESCE(SUM(monto), 0) as total
      FROM gastos
      WHERE fecha >= date('now', '-7 days')
    `).get() as { total: number };

    // Gastos mensuales
    const gastosMensuales = db.prepare(`
      SELECT COALESCE(SUM(monto), 0) as total
      FROM gastos
      WHERE strftime('%Y-%m', fecha) = strftime('%Y-%m', 'now')
    `).get() as { total: number };

    // Gastos anuales
    const gastosAnuales = db.prepare(`
      SELECT COALESCE(SUM(monto), 0) as total
      FROM gastos
      WHERE strftime('%Y', fecha) = strftime('%Y', 'now')
    `).get() as { total: number };

    // IVA recaudado del mes
    const ivaRecaudadoMes = db.prepare(`
      SELECT COALESCE(SUM(iva), 0) as total
      FROM ventas
      WHERE strftime('%Y-%m', created_at) = strftime('%Y-%m', 'now')
    `).get() as { total: number };

    // IVA recaudado del año
    const ivaRecaudadoAnual = db.prepare(`
      SELECT COALESCE(SUM(iva), 0) as total
      FROM ventas
      WHERE strftime('%Y', created_at) = strftime('%Y', 'now')
    `).get() as { total: number };

    // Ventas por día (últimos 30 días o periodo personalizado)
    let ventasPorDiaQuery = `
      SELECT 
        date(v.created_at) as fecha, 
        COALESCE(SUM(v.total), 0) as total,
        COALESCE(SUM(dv_sum.ganancia_total), 0) as ganancia,
        COUNT(v.id) as cantidad
      FROM ventas v
      LEFT JOIN (
        SELECT venta_id, SUM(ganancia) as ganancia_total 
        FROM detalle_ventas 
        GROUP BY venta_id
      ) dv_sum ON v.id = dv_sum.venta_id
    `;

    if (fechaInicio && fechaFin) {
      ventasPorDiaQuery += ` WHERE date(v.created_at) >= ? AND date(v.created_at) <= ?`;
    } else {
      ventasPorDiaQuery += ` WHERE v.created_at >= date('now', '-30 days')`;
    }
    ventasPorDiaQuery += ` GROUP BY date(v.created_at) ORDER BY fecha ASC`;

    const ventasPorDia = fechaInicio && fechaFin
      ? db.prepare(ventasPorDiaQuery).all(fechaInicio, fechaFin)
      : db.prepare(ventasPorDiaQuery).all();

    // Ventas por mes (últimos 12 meses)
    const ventasPorMes = db.prepare(`
      SELECT 
        strftime('%Y-%m', v.created_at) as mes, 
        COALESCE(SUM(v.total), 0) as total,
        COALESCE(SUM(dv_sum.ganancia_total), 0) as ganancia,
        COUNT(v.id) as cantidad
      FROM ventas v
      LEFT JOIN (
        SELECT venta_id, SUM(ganancia) as ganancia_total 
        FROM detalle_ventas 
        GROUP BY venta_id
      ) dv_sum ON v.id = dv_sum.venta_id
      WHERE v.created_at >= date('now', '-12 months')
      GROUP BY strftime('%Y-%m', v.created_at)
      ORDER BY mes ASC
    `).all();

    // Gastos por categoría (mes actual)
    const gastosPorCategoria = db.prepare(`
      SELECT categoria, COALESCE(SUM(monto), 0) as total
      FROM gastos
      WHERE strftime('%Y-%m', fecha) = strftime('%Y-%m', 'now')
      GROUP BY categoria
      ORDER BY total DESC
    `).all();

    // Gastos por día (últimos 30 días)
    let gastosPorDiaQuery = `
      SELECT fecha, COALESCE(SUM(monto), 0) as total
      FROM gastos
    `;

    if (fechaInicio && fechaFin) {
      gastosPorDiaQuery += ` WHERE fecha >= ? AND fecha <= ?`;
    } else {
      gastosPorDiaQuery += ` WHERE fecha >= date('now', '-30 days')`;
    }
    gastosPorDiaQuery += ` GROUP BY fecha ORDER BY fecha ASC`;

    const gastosPorDia = fechaInicio && fechaFin
      ? db.prepare(gastosPorDiaQuery).all(fechaInicio, fechaFin)
      : db.prepare(gastosPorDiaQuery).all();

    // Calcular balances
    const balanceDiario = gananciaDiaria.total - gastosDiarios.total;
    const balanceSemanal = gananciaSemanal.total - gastosSemanales.total;
    const balanceMensual = gananciaMensual.total - gastosMensuales.total;
    const balanceAnual = gananciaAnual.total - gastosAnuales.total;

    return NextResponse.json({
      gananciaDiaria: gananciaDiaria.total,
      gananciaSemanal: gananciaSemanal.total,
      gananciaMensual: gananciaMensual.total,
      gananciaAnual: gananciaAnual.total,
      ventasDiarias: ventasDiarias.cantidad,
      ventasSemanales: ventasSemanales.cantidad,
      ventasMensuales: ventasMensuales.cantidad,
      ventasAnuales: ventasAnuales.cantidad,
      totalVentasDiarias: ventasDiarias.total,
      totalVentasSemanales: ventasSemanales.total,
      totalVentasMensuales: ventasMensuales.total,
      totalVentasAnuales: ventasAnuales.total,
      gastosDiarios: gastosDiarios.total,
      gastosSemanales: gastosSemanales.total,
      gastosMensuales: gastosMensuales.total,
      gastosAnuales: gastosAnuales.total,
      balanceDiario,
      balanceSemanal,
      balanceMensual,
      balanceAnual,
      ivaRecaudadoMes: ivaRecaudadoMes.total,
      ivaRecaudadoAnual: ivaRecaudadoAnual.total,
      ventasPorDia,
      ventasPorMes,
      gastosPorCategoria,
      gastosPorDia,
    });
  } catch (error) {
    console.error('Error fetching finanzas:', error);
    return NextResponse.json({ error: 'Error al obtener finanzas' }, { status: 500 });
  }
}
