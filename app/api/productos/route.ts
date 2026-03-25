import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const buscar = searchParams.get('buscar') || '';
    const categoria_id = searchParams.get('categoria_id') || '';
    const stockBajo = searchParams.get('stockBajo') === 'true';
    const vencidos = searchParams.get('vencidos') === 'true';

    let query = `
      SELECT p.*, pr.nombre as proveedor_nombre, cp.nombre as categoria_nombre, cp.color as categoria_color
      FROM productos p 
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id 
      LEFT JOIN categorias_productos cp ON p.categoria_id = cp.id
      WHERE p.activo = 1
    `;
    const params: (string | number)[] = [];

    if (buscar) {
      query += ` AND (p.nombre LIKE ? OR p.codigo LIKE ?)`;
      params.push(`%${buscar}%`, `%${buscar}%`);
    }

    if (categoria_id) {
      query += ` AND p.categoria_id = ?`;
      params.push(parseInt(categoria_id));
    }

    if (stockBajo) {
      query += ` AND p.cantidad <= p.cantidad_minima`;
    }

    if (vencidos) {
      query += ` AND p.fecha_vencimiento IS NOT NULL AND p.fecha_vencimiento <= date('now')`;
    }

    query += ` ORDER BY p.nombre ASC`;

    const productos = db.prepare(query).all(...params);
    return NextResponse.json(productos);
  } catch (error) {
    console.error('Error fetching productos:', error);
    return NextResponse.json({ error: 'Error al obtener productos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      codigo, nombre, descripcion, precio_entrada, precio_venta, 
      cantidad, cantidad_minima, fecha_vencimiento, categoria_id, proveedor_id 
    } = body;

    const stmt = db.prepare(`
      INSERT INTO productos (codigo, nombre, descripcion, precio_entrada, precio_venta, cantidad, cantidad_minima, fecha_vencimiento, categoria_id, proveedor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      codigo || null,
      nombre,
      descripcion || null,
      precio_entrada || 0,
      precio_venta || 0,
      cantidad || 0,
      cantidad_minima || 5,
      fecha_vencimiento || null,
      categoria_id || null,
      proveedor_id || null
    );

    const producto = db.prepare(`
      SELECT p.*, pr.nombre as proveedor_nombre, cp.nombre as categoria_nombre 
      FROM productos p 
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id 
      LEFT JOIN categorias_productos cp ON p.categoria_id = cp.id
      WHERE p.id = ?
    `).get(result.lastInsertRowid);
    return NextResponse.json(producto, { status: 201 });
  } catch (error) {
    console.error('Error creating producto:', error);
    return NextResponse.json({ error: 'Error al crear producto' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      id, codigo, nombre, descripcion, precio_entrada, precio_venta, 
      cantidad, cantidad_minima, fecha_vencimiento, categoria_id, proveedor_id 
    } = body;

    const stmt = db.prepare(`
      UPDATE productos 
      SET codigo = ?, nombre = ?, descripcion = ?, precio_entrada = ?, precio_venta = ?, 
          cantidad = ?, cantidad_minima = ?, fecha_vencimiento = ?, categoria_id = ?, 
          proveedor_id = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      codigo || null,
      nombre,
      descripcion || null,
      precio_entrada || 0,
      precio_venta || 0,
      cantidad || 0,
      cantidad_minima || 5,
      fecha_vencimiento || null,
      categoria_id || null,
      proveedor_id || null,
      id
    );

    const producto = db.prepare(`
      SELECT p.*, pr.nombre as proveedor_nombre, cp.nombre as categoria_nombre 
      FROM productos p 
      LEFT JOIN proveedores pr ON p.proveedor_id = pr.id 
      LEFT JOIN categorias_productos cp ON p.categoria_id = cp.id
      WHERE p.id = ?
    `).get(id);
    return NextResponse.json(producto);
  } catch (error) {
    console.error('Error updating producto:', error);
    return NextResponse.json({ error: 'Error al actualizar producto' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    
    // Soft delete
    db.prepare('UPDATE productos SET activo = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting producto:', error);
    return NextResponse.json({ error: 'Error al eliminar producto' }, { status: 500 });
  }
}
