import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const buscar = searchParams.get('buscar') || '';

    let query = `SELECT * FROM proveedores WHERE activo = 1`;
    const params: string[] = [];

    if (buscar) {
      query += ` AND (nombre LIKE ? OR carnet LIKE ?)`;
      params.push(`%${buscar}%`, `%${buscar}%`);
    }

    query += ` ORDER BY nombre ASC`;

    const proveedores = db.prepare(query).all(...params);
    return NextResponse.json(proveedores);
  } catch (error) {
    console.error('Error fetching proveedores:', error);
    return NextResponse.json({ error: 'Error al obtener proveedores' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, carnet, telefono, email, direccion, notas } = body;

    const stmt = db.prepare(`
      INSERT INTO proveedores (nombre, carnet, telefono, email, direccion, notas)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(nombre, carnet, telefono || null, email || null, direccion || null, notas || null);
    const proveedor = db.prepare('SELECT * FROM proveedores WHERE id = ?').get(result.lastInsertRowid);
    
    return NextResponse.json(proveedor, { status: 201 });
  } catch (error) {
    console.error('Error creating proveedor:', error);
    return NextResponse.json({ error: 'Error al crear proveedor' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nombre, carnet, telefono, email, direccion, notas } = body;

    const stmt = db.prepare(`
      UPDATE proveedores 
      SET nombre = ?, carnet = ?, telefono = ?, email = ?, direccion = ?, notas = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(nombre, carnet, telefono || null, email || null, direccion || null, notas || null, id);
    const proveedor = db.prepare('SELECT * FROM proveedores WHERE id = ?').get(id);
    
    return NextResponse.json(proveedor);
  } catch (error) {
    console.error('Error updating proveedor:', error);
    return NextResponse.json({ error: 'Error al actualizar proveedor' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    
    // Soft delete
    db.prepare('UPDATE proveedores SET activo = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting proveedor:', error);
    return NextResponse.json({ error: 'Error al eliminar proveedor' }, { status: 500 });
  }
}
