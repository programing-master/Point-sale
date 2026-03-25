import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const buscar = searchParams.get('buscar') || '';
    const categoria_id = searchParams.get('categoria_id') || '';

    let query = `
      SELECT t.*, ct.nombre as categoria_nombre, ct.salario_base as categoria_salario_base
      FROM trabajadores t
      LEFT JOIN categorias_trabajadores ct ON t.categoria_id = ct.id
      WHERE t.activo = 1
    `;
    const params: (string | number)[] = [];

    if (buscar) {
      query += ` AND (t.nombre LIKE ? OR t.carnet LIKE ?)`;
      params.push(`%${buscar}%`, `%${buscar}%`);
    }

    if (categoria_id) {
      query += ` AND t.categoria_id = ?`;
      params.push(parseInt(categoria_id));
    }

    query += ` ORDER BY t.nombre ASC`;

    const trabajadores = db.prepare(query).all(...params);
    return NextResponse.json(trabajadores);
  } catch (error) {
    console.error('Error fetching trabajadores:', error);
    return NextResponse.json({ error: 'Error al obtener trabajadores' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, carnet, edad, telefono, email, direccion, cargo, categoria_id, salario, fecha_ingreso } = body;

    const stmt = db.prepare(`
      INSERT INTO trabajadores (nombre, carnet, edad, telefono, email, direccion, cargo, categoria_id, salario, fecha_ingreso)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      nombre, 
      carnet, 
      edad || null, 
      telefono || null, 
      email || null, 
      direccion || null, 
      cargo || null, 
      categoria_id || null,
      salario || null, 
      fecha_ingreso || null
    );
    
    const trabajador = db.prepare(`
      SELECT t.*, ct.nombre as categoria_nombre
      FROM trabajadores t
      LEFT JOIN categorias_trabajadores ct ON t.categoria_id = ct.id
      WHERE t.id = ?
    `).get(result.lastInsertRowid);
    return NextResponse.json(trabajador, { status: 201 });
  } catch (error) {
    console.error('Error creating trabajador:', error);
    return NextResponse.json({ error: 'Error al crear trabajador' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nombre, carnet, edad, telefono, email, direccion, cargo, categoria_id, salario, fecha_ingreso } = body;

    const stmt = db.prepare(`
      UPDATE trabajadores 
      SET nombre = ?, carnet = ?, edad = ?, telefono = ?, email = ?, direccion = ?, 
          cargo = ?, categoria_id = ?, salario = ?, fecha_ingreso = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      nombre, 
      carnet, 
      edad || null, 
      telefono || null, 
      email || null, 
      direccion || null, 
      cargo || null, 
      categoria_id || null,
      salario || null, 
      fecha_ingreso || null,
      id
    );
    
    const trabajador = db.prepare(`
      SELECT t.*, ct.nombre as categoria_nombre
      FROM trabajadores t
      LEFT JOIN categorias_trabajadores ct ON t.categoria_id = ct.id
      WHERE t.id = ?
    `).get(id);
    return NextResponse.json(trabajador);
  } catch (error) {
    console.error('Error updating trabajador:', error);
    return NextResponse.json({ error: 'Error al actualizar trabajador' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    
    // Soft delete
    db.prepare('UPDATE trabajadores SET activo = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting trabajador:', error);
    return NextResponse.json({ error: 'Error al eliminar trabajador' }, { status: 500 });
  }
}
