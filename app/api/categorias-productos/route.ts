import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const categorias = db.prepare('SELECT * FROM categorias_productos WHERE activo = 1 ORDER BY nombre ASC').all();
    return NextResponse.json(categorias);
  } catch (error) {
    console.error('Error fetching categorias:', error);
    return NextResponse.json({ error: 'Error al obtener categorias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, descripcion, color } = body;

    const stmt = db.prepare(`
      INSERT INTO categorias_productos (nombre, descripcion, color)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(nombre, descripcion || null, color || '#0ea5e9');
    const categoria = db.prepare('SELECT * FROM categorias_productos WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json(categoria, { status: 201 });
  } catch (error) {
    console.error('Error creating categoria:', error);
    return NextResponse.json({ error: 'Error al crear categoria' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nombre, descripcion, color } = body;

    db.prepare(`
      UPDATE categorias_productos 
      SET nombre = ?, descripcion = ?, color = ?
      WHERE id = ?
    `).run(nombre, descripcion || null, color || '#0ea5e9', id);

    const categoria = db.prepare('SELECT * FROM categorias_productos WHERE id = ?').get(id);
    return NextResponse.json(categoria);
  } catch (error) {
    console.error('Error updating categoria:', error);
    return NextResponse.json({ error: 'Error al actualizar categoria' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    db.prepare('UPDATE categorias_productos SET activo = 0 WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting categoria:', error);
    return NextResponse.json({ error: 'Error al eliminar categoria' }, { status: 500 });
  }
}
