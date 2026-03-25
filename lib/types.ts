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
  detalles?: DetalleVenta[];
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

export interface CarritoItem {
  producto: Producto;
  cantidad: number;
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

export interface DashboardStats {
  totalProductos: number;
  totalProveedores: number;
  totalTrabajadores: number;
  totalVentas: number;
  ventasHoy: number;
  ingresoHoy: number;
  ingresoMes: number;
  productosStockBajo: number;
  productosVencidos: number;
  ventasRecientes: Venta[];
  productosMasVendidos: { nombre: string; cantidad: number }[];
}

export interface FinanzasStats {
  // Ganancias
  gananciaDiaria: number;
  gananciaSemanal: number;
  gananciaMensual: number;
  gananciaAnual: number;
  // Ventas
  ventasDiarias: number;
  ventasSemanales: number;
  ventasMensuales: number;
  ventasAnuales: number;
  // Totales de ventas
  totalVentasDiarias: number;
  totalVentasSemanales: number;
  totalVentasMensuales: number;
  totalVentasAnuales: number;
  // Gastos
  gastosDiarios: number;
  gastosSemanales: number;
  gastosMensuales: number;
  gastosAnuales: number;
  // Balance
  balanceDiario: number;
  balanceSemanal: number;
  balanceMensual: number;
  balanceAnual: number;
  // IVA
  ivaRecaudadoMes: number;
  ivaRecaudadoAnual: number;
  // Datos para gráficos
  ventasPorDia: { fecha: string; total: number; ganancia: number; cantidad: number }[];
  ventasPorMes: { mes: string; total: number; ganancia: number; cantidad: number }[];
  gastosPorCategoria: { categoria: string; total: number }[];
  gastosPorDia: { fecha: string; total: number }[];
}
