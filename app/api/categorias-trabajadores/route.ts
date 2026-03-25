import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const categorias = db.prepare('SELECT * FROM categorias_trabajadores WHERE activo = 1 ORDER BY nombre ASC').all();
    return NextResponse.json(categorias);
  } catch (error) {
    console.error('Error fetching categorias:', error);
    return NextResponse.json({ error: 'Error al obtener categorias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nombre, descripcion, salario_base } = body;

    const stmt = db.prepare(`
      INSERT INTO categorias_trabajadores (nombre, descripcion, salario_base)
      VALUES (?, ?, ?)
    `);

    const result = stmt.run(nombre, descripcion || null, salario_base || 0);
    const categoria = db.prepare('SELECT * FROM categorias_trabajadores WHERE id = ?').get(result.lastInsertRowid);
    return NextResponse.json(categoria, { status: 201 });
  } catch (error) {
    console.error('Error creating categoria:', error);
    return NextResponse.json({ error: 'Error al crear categoria' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, nombre, descripcion, salario_base } = body;

    db.prepare(`
      UPDATE categorias_trabajadores 
      SET nombre = ?, descripcion = ?, salario_base = ?
      WHERE id = ?
    `).run(nombre, descripcion || null, salario_base || 0, id);

    const categoria = db.prepare('SELECT * FROM categorias_trabajadores WHERE id = ?').get(id);
    return NextResponse.json(categoria);
  } catch (error) {
    console.error('Error updating categoria:', error);
    return NextResponse.json({ error: 'Error al actualizar categoria' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    db.prepare('UPDATE categorias_trabajadores SET activo = 0 WHERE id = ?').run(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting categoria:', error);
    return NextResponse.json({ error: 'Error al eliminar categoria' }, { status: 500 });
  }
}
