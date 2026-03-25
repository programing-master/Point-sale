import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const configs = db.prepare('SELECT * FROM configuracion').all() as { clave: string; valor: string }[];
    const configObj: Record<string, string> = {};
    configs.forEach(c => {
      configObj[c.clave] = c.valor;
    });
    return NextResponse.json(configObj);
  } catch (error) {
    console.error('Error fetching configuracion:', error);
    return NextResponse.json({ error: 'Error al obtener configuracion' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    
    for (const [clave, valor] of Object.entries(body)) {
      db.prepare(`
        INSERT INTO configuracion (clave, valor, updated_at) 
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(clave) DO UPDATE SET valor = ?, updated_at = CURRENT_TIMESTAMP
      `).run(clave, valor, valor);
    }

    const configs = db.prepare('SELECT * FROM configuracion').all() as { clave: string; valor: string }[];
    const configObj: Record<string, string> = {};
    configs.forEach(c => {
      configObj[c.clave] = c.valor;
    });
    
    return NextResponse.json(configObj);
  } catch (error) {
    console.error('Error updating configuracion:', error);
    return NextResponse.json({ error: 'Error al actualizar configuracion' }, { status: 500 });
  }
}
