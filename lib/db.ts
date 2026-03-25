import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'pos.db');
const db = new Database(dbPath);

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

// Crear tablas
db.exec(`
  -- Tabla de Categorias de Productos
  CREATE TABLE IF NOT EXISTS categorias_productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT,
    color TEXT DEFAULT '#0ea5e9',
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Tabla de Categorias de Trabajadores
  CREATE TABLE IF NOT EXISTS categorias_trabajadores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT,
    salario_base REAL DEFAULT 0,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Tabla de Proveedores
  CREATE TABLE IF NOT EXISTS proveedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    carnet TEXT UNIQUE NOT NULL,
    telefono TEXT,
    email TEXT,
    direccion TEXT,
    notas TEXT,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Tabla de Trabajadores
  CREATE TABLE IF NOT EXISTS trabajadores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    carnet TEXT UNIQUE NOT NULL,
    edad INTEGER,
    telefono TEXT,
    email TEXT,
    direccion TEXT,
    cargo TEXT,
    categoria_id INTEGER,
    salario REAL,
    fecha_ingreso DATE,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias_trabajadores(id)
  );

  -- Tabla de Productos
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT UNIQUE,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio_entrada REAL NOT NULL DEFAULT 0,
    precio_venta REAL NOT NULL DEFAULT 0,
    cantidad INTEGER NOT NULL DEFAULT 0,
    cantidad_minima INTEGER DEFAULT 5,
    fecha_vencimiento DATE,
    categoria_id INTEGER,
    proveedor_id INTEGER,
    activo INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias_productos(id),
    FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
  );

  -- Tabla de Ventas
  CREATE TABLE IF NOT EXISTS ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_venta TEXT UNIQUE NOT NULL,
    trabajador_id INTEGER NOT NULL,
    subtotal REAL NOT NULL DEFAULT 0,
    descuento REAL DEFAULT 0,
    iva REAL DEFAULT 0,
    porcentaje_iva REAL DEFAULT 16,
    total REAL NOT NULL DEFAULT 0,
    metodo_pago TEXT DEFAULT 'efectivo',
    estado TEXT DEFAULT 'completada',
    notas TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id)
  );

  -- Tabla de Detalle de Ventas
  CREATE TABLE IF NOT EXISTS detalle_ventas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venta_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario REAL NOT NULL,
    precio_entrada REAL NOT NULL DEFAULT 0,
    subtotal REAL NOT NULL,
    ganancia REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (venta_id) REFERENCES ventas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
  );

  -- Tabla de Gastos
  CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    descripcion TEXT NOT NULL,
    monto REAL NOT NULL,
    categoria TEXT NOT NULL,
    fecha DATE NOT NULL,
    trabajador_id INTEGER,
    notas TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trabajador_id) REFERENCES trabajadores(id)
  );

  -- Tabla de Configuracion del IVA
  CREATE TABLE IF NOT EXISTS configuracion (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clave TEXT UNIQUE NOT NULL,
    valor TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Insertar IVA por defecto si no existe
  INSERT OR IGNORE INTO configuracion (clave, valor) VALUES ('iva_porcentaje', '16');
  INSERT OR IGNORE INTO configuracion (clave, valor) VALUES ('moneda', 'USD');
  INSERT OR IGNORE INTO configuracion (clave, valor) VALUES ('nombre_negocio', 'Mi Negocio');

  -- Índices para mejor rendimiento
  CREATE INDEX IF NOT EXISTS idx_productos_nombre ON productos(nombre);
  CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos(codigo);
  CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
  CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(created_at);
  CREATE INDEX IF NOT EXISTS idx_ventas_trabajador ON ventas(trabajador_id);
  CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha);
  CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria);
`);

// Migrar datos existentes si la tabla productos tiene columna categoria (texto)
try {
  const hasCategoria = db.prepare("PRAGMA table_info(productos)").all() as { name: string }[];
  const categoriaCol = hasCategoria.find(col => col.name === 'categoria');
  if (categoriaCol) {
    // La columna categoria existe como texto, migrar datos
    const categoriasExistentes = db.prepare("SELECT DISTINCT categoria FROM productos WHERE categoria IS NOT NULL AND categoria != ''").all() as { categoria: string }[];
    for (const cat of categoriasExistentes) {
      db.prepare("INSERT OR IGNORE INTO categorias_productos (nombre) VALUES (?)").run(cat.categoria);
    }
  }
} catch {
  // Ignorar errores de migración
}

// Agregar columna categoria_id si no existe
try {
  db.exec("ALTER TABLE productos ADD COLUMN categoria_id INTEGER REFERENCES categorias_productos(id)");
} catch {
  // La columna ya existe
}

// Agregar columna categoria_id a trabajadores si no existe
try {
  db.exec("ALTER TABLE trabajadores ADD COLUMN categoria_id INTEGER REFERENCES categorias_trabajadores(id)");
} catch {
  // La columna ya existe
}

// Agregar columnas de IVA a ventas si no existen
try {
  db.exec("ALTER TABLE ventas ADD COLUMN iva REAL DEFAULT 0");
} catch {
  // Ya existe
}

try {
  db.exec("ALTER TABLE ventas ADD COLUMN porcentaje_iva REAL DEFAULT 16");
} catch {
  // Ya existe
}

// Agregar columna precio_entrada y ganancia a detalle_ventas si no existe
try {
  db.exec("ALTER TABLE detalle_ventas ADD COLUMN precio_entrada REAL NOT NULL DEFAULT 0");
} catch {
  // Ya existe
}

try {
  db.exec("ALTER TABLE detalle_ventas ADD COLUMN ganancia REAL NOT NULL DEFAULT 0");
} catch {
  // Ya existe
}

export default db;

// Tipos TypeScript
export interface CategoriaProducto {
  id: number;
  nombre: string;
  descripcion?: string;
  color?: string;
  activo: number;
  created_at: string;
}

export interface CategoriaTrabajador {
  id: number;
  nombre: string;
  descripcion?: string;
  salario_base?: number;
  activo: number;
  created_at: string;
}

export interface Proveedor {
  id: number;
  nombre: string;
  carnet: string;
  telefono?: string;
  email?: string;
  direccion?: string;
  notas?: string;
  activo: number;
  created_at: string;
  updated_at: string;
}

export interface Trabajador {
  id: number;
  nombre: string;
  carnet: string;
  edad?: number;
  telefono?: string;
  email?: string;
  direccion?: string;
  cargo?: string;
  categoria_id?: number;
  categoria_nombre?: string;
  salario?: number;
  fecha_ingreso?: string;
  activo: number;
  created_at: string;
  updated_at: string;
}

export interface Producto {
  id: number;
  codigo?: string;
  nombre: string;
  descripcion?: string;
  precio_entrada: number;
  precio_venta: number;
  cantidad: number;
  cantidad_minima: number;
  fecha_vencimiento?: string;
  categoria_id?: number;
  categoria_nombre?: string;
  proveedor_id?: number;
  proveedor_nombre?: string;
  activo: number;
  created_at: string;
  updated_at: string;
}

export interface Venta {
  id: number;
  numero_venta: string;
  trabajador_id: number;
  trabajador_nombre?: string;
  subtotal: number;
  descuento: number;
  iva: number;
  porcentaje_iva: number;
  total: number;
  metodo_pago: string;
  estado: string;
  notas?: string;
  created_at: string;
}

export interface DetalleVenta {
  id: number;
  venta_id: number;
  producto_id: number;
  producto_nombre?: string;
  cantidad: number;
  precio_unitario: number;
  precio_entrada: number;
  subtotal: number;
  ganancia: number;
}

export interface Gasto {
  id: number;
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
  trabajador_id?: number;
  trabajador_nombre?: string;
  notas?: string;
  created_at: string;
}

export interface Configuracion {
  id: number;
  clave: string;
  valor: string;
  updated_at: string;
}
