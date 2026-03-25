import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const fechaInicio = searchParams.get('fechaInicio');
    const fechaFin = searchParams.get('fechaFin');
    const categoria = searchParams.get('categoria');

    let query = `
      SELECT g.*, t.nombre as trabajador_nombre 
      FROM gastos g 
      LEFT JOIN trabajadores t ON g.trabajador_id = t.id 
      WHERE 1=1
    `;
    const params: string[] = [];

    if (fechaInicio) {
      query += ` AND g.fecha >= ?`;
      params.push(fechaInicio);
    }

    if (fechaFin) {
      query += ` AND g.fecha <= ?`;
      params.push(fechaFin);
    }

    if (categoria) {
      query += ` AND g.categoria = ?`;
      params.push(categoria);
    }

    query += ` ORDER BY g.fecha DESC, g.created_at DESC`;

    const gastos = db.prepare(query).all(...params);
    return NextResponse.json(gastos);
  } catch (error) {
    console.error('Error fetching gastos:', error);
    return NextResponse.json({ error: 'Error al obtener gastos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { descripcion, monto, categoria, fecha, trabajador_id, notas } = body;

    const stmt = db.prepare(`
      INSERT INTO gastos (descripcion, monto, categoria, fecha, trabajador_id, notas)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      descripcion,
      monto,
      categoria,
      fecha,
      trabajador_id || null,
      notas || null
    );

    const gasto = db.prepare(`
      SELECT g.*, t.nombre as trabajador_nombre 
      FROM gastos g 
      LEFT JOIN trabajadores t ON g.trabajador_id = t.id 
      WHERE g.id = ?
    `).get(result.lastInsertRowid);

    return NextResponse.json(gasto, { status: 201 });
  } catch (error) {
    console.error('Error creating gasto:', error);
    return NextResponse.json({ error: 'Error al crear gasto' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, descripcion, monto, categoria, fecha, trabajador_id, notas } = body;

    db.prepare(`
      UPDATE gastos 
      SET descripcion = ?, monto = ?, categoria = ?, fecha = ?, trabajador_id = ?, notas = ?
      WHERE id = ?
    `).run(descripcion, monto, categoria, fecha, trabajador_id || null, notas || null, id);

    const gasto = db.prepare(`
      SELECT g.*, t.nombre as trabajador_nombre 
      FROM gastos g 
      LEFT JOIN trabajadores t ON g.trabajador_id = t.id 
      WHERE g.id = ?
    `).get(id);

    return NextResponse.json(gasto);
  } catch (error) {
    console.error('Error updating gasto:', error);
    return NextResponse.json({ error: 'Error al actualizar gasto' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    db.prepare('DELETE FROM gastos WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting gasto:', error);
    return NextResponse.json({ error: 'Error al eliminar gasto' }, { status: 500 });
  }
}
