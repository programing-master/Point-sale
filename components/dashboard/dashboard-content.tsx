"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Package,
  Users,
  Truck,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  ShoppingCart,
  Calendar,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface DashboardStats {
  totalProductos: number;
  totalProveedores: number;
  totalTrabajadores: number;
  totalVentas: number;
  ventasHoy: number;
  ingresoHoy: number;
  ingresoMes: number;
  productosStockBajo: number;
  productosVencidos: number;
  ventasRecientes: Array<{
    id: number;
    numero_venta: string;
    total: number;
    trabajador_nombre: string;
    created_at: string;
  }>;
  productosMasVendidos: Array<{ nombre: string; cantidad: number }>;
  ventasPorDia: Array<{ fecha: string; total: number; cantidad: number }>;
}

const COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"];

export function DashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/dashboard");
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center text-muted-foreground">
        Error al cargar las estadisticas
      </div>
    );
  }

  const statsCards = [
    {
      title: "Ventas Hoy",
      value: stats.ventasHoy,
      subvalue: `$${stats.ingresoHoy.toFixed(2)}`,
      icon: ShoppingCart,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Ingresos del Mes",
      value: `$${stats.ingresoMes.toFixed(2)}`,
      icon: DollarSign,
      color: "text-sky-500",
      bg: "bg-sky-500/10",
    },
    {
      title: "Total Productos",
      value: stats.totalProductos,
      icon: Package,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      title: "Proveedores",
      value: stats.totalProveedores,
      icon: Truck,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Trabajadores",
      value: stats.totalTrabajadores,
      icon: Users,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
    },
    {
      title: "Total Ventas",
      value: stats.totalVentas,
      icon: TrendingUp,
      color: "text-teal-500",
      bg: "bg-teal-500/10",
    },
  ];

  const alertCards = [
    {
      title: "Stock Bajo",
      value: stats.productosStockBajo,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      title: "Productos Vencidos",
      value: stats.productosVencidos,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{card.title}</p>
                    <p className="text-2xl font-bold mt-1">{card.value}</p>
                    {card.subvalue && (
                      <p className={`text-sm font-medium ${card.color}`}>
                        {card.subvalue}
                      </p>
                    )}
                  </div>
                  <div className={`p-3 rounded-full ${card.bg}`}>
                    <Icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Alerts */}
      {(stats.productosStockBajo > 0 || stats.productosVencidos > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alertCards.map(
            (alert) =>
              alert.value > 0 && (
                <Card
                  key={alert.title}
                  className={`border-l-4 ${
                    alert.color === "text-amber-500"
                      ? "border-l-amber-500"
                      : "border-l-red-500"
                  }`}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className={`w-5 h-5 ${alert.color}`} />
                      <div>
                        <p className="font-medium">{alert.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {alert.value} producto(s) requieren atencion
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ventas por día */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Ventas Ultimos 7 Dias
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.ventasPorDia}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis
                    dataKey="fecha"
                    tickFormatter={(value) =>
                      format(new Date(value), "dd MMM", { locale: es })
                    }
                    className="text-xs"
                  />
                  <YAxis className="text-xs" />
                  <Tooltip
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Total"]}
                    labelFormatter={(label) =>
                      format(new Date(label), "dd MMMM yyyy", { locale: es })
                    }
                  />
                  <Bar dataKey="total" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Productos más vendidos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Productos Mas Vendidos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              {stats.productosMasVendidos.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.productosMasVendidos}
                      dataKey="cantidad"
                      nameKey="nombre"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ nombre, cantidad }) => `${nombre}: ${cantidad}`}
                    >
                      {stats.productosMasVendidos.map((_, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  No hay datos de ventas aun
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ventas Recientes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Ventas Recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.ventasRecientes.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Numero
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Vendedor
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Total
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">
                      Fecha
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.ventasRecientes.map((venta) => (
                    <tr
                      key={venta.id}
                      className="border-b border-border hover:bg-muted/50"
                    >
                      <td className="py-3 px-4 text-sm font-medium">
                        {venta.numero_venta}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        {venta.trabajador_nombre}
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-emerald-500">
                        ${venta.total.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {format(new Date(venta.created_at), "dd/MM/yyyy HH:mm")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No hay ventas registradas aun
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Receipt(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8" />
      <path d="M12 17.5v-11" />
    </svg>
  );
}
