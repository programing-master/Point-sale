"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Wallet,
  Receipt,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Scale,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface FinanzasStats {
  gananciaDiaria: number;
  gananciaSemanal: number;
  gananciaMensual: number;
  gananciaAnual: number;
  ventasDiarias: number;
  ventasSemanales: number;
  ventasMensuales: number;
  ventasAnuales: number;
  totalVentasDiarias: number;
  totalVentasSemanales: number;
  totalVentasMensuales: number;
  totalVentasAnuales: number;
  gastosDiarios: number;
  gastosSemanales: number;
  gastosMensuales: number;
  gastosAnuales: number;
  balanceDiario: number;
  balanceSemanal: number;
  balanceMensual: number;
  balanceAnual: number;
  ivaRecaudadoMes: number;
  ivaRecaudadoAnual: number;
  ventasPorDia: { fecha: string; total: number; ganancia: number; cantidad: number }[];
  ventasPorMes: { mes: string; total: number; ganancia: number; cantidad: number }[];
  gastosPorCategoria: { categoria: string; total: number }[];
  gastosPorDia: { fecha: string; total: number }[];
}

const COLORS = ["#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

export function FinanzasPage() {
  const [stats, setStats] = useState<FinanzasStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [periodo, setPeriodo] = useState("mes");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("periodo", periodo);
      if (fechaInicio) params.append("fechaInicio", fechaInicio);
      if (fechaFin) params.append("fechaFin", fechaFin);

      const res = await fetch(`/api/finanzas?${params}`);
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching finanzas:", error);
    } finally {
      setLoading(false);
    }
  }, [periodo, fechaInicio, fechaFin]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const resumenData = [
    {
      periodo: "Hoy",
      ventas: stats.totalVentasDiarias,
      gastos: stats.gastosDiarios,
      ganancia: stats.gananciaDiaria,
      balance: stats.balanceDiario,
      cantidadVentas: stats.ventasDiarias,
    },
    {
      periodo: "Semana",
      ventas: stats.totalVentasSemanales,
      gastos: stats.gastosSemanales,
      ganancia: stats.gananciaSemanal,
      balance: stats.balanceSemanal,
      cantidadVentas: stats.ventasSemanales,
    },
    {
      periodo: "Mes",
      ventas: stats.totalVentasMensuales,
      gastos: stats.gastosMensuales,
      ganancia: stats.gananciaMensual,
      balance: stats.balanceMensual,
      cantidadVentas: stats.ventasMensuales,
    },
    {
      periodo: "Anual",
      ventas: stats.totalVentasAnuales,
      gastos: stats.gastosAnuales,
      ganancia: stats.gananciaAnual,
      balance: stats.balanceAnual,
      cantidadVentas: stats.ventasAnuales,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="w-4 h-4" />
            Filtros de Periodo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <Label className="text-sm">Periodo</Label>
              <Select value={periodo} onValueChange={setPeriodo}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dia">Hoy</SelectItem>
                  <SelectItem value="semana">Esta Semana</SelectItem>
                  <SelectItem value="mes">Este Mes</SelectItem>
                  <SelectItem value="año">Este Ano</SelectItem>
                  <SelectItem value="personalizado">Personalizado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {periodo === "personalizado" && (
              <>
                <div className="space-y-2">
                  <Label className="text-sm">Desde</Label>
                  <Input
                    type="date"
                    value={fechaInicio}
                    onChange={(e) => setFechaInicio(e.target.value)}
                    className="w-40"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Hasta</Label>
                  <Input
                    type="date"
                    value={fechaFin}
                    onChange={(e) => setFechaFin(e.target.value)}
                    className="w-40"
                  />
                </div>
              </>
            )}
            <Button onClick={fetchStats}>Actualizar</Button>
          </div>
        </CardContent>
      </Card>

      {/* Resumen Principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-emerald-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ganancia del Mes</p>
                <p className="text-2xl font-bold text-emerald-500">
                  ${stats.gananciaMensual.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Anual: ${stats.gananciaAnual.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-emerald-500/10">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-sky-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ventas del Mes</p>
                <p className="text-2xl font-bold text-sky-500">
                  ${stats.totalVentasMensuales.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.ventasMensuales} ventas realizadas
                </p>
              </div>
              <div className="p-3 rounded-full bg-sky-500/10">
                <ShoppingCart className="w-5 h-5 text-sky-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Gastos del Mes</p>
                <p className="text-2xl font-bold text-red-500">
                  ${stats.gastosMensuales.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Anual: ${stats.gastosAnuales.toFixed(2)}
                </p>
              </div>
              <div className="p-3 rounded-full bg-red-500/10">
                <Wallet className="w-5 h-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${stats.balanceMensual >= 0 ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Balance del Mes</p>
                <p className={`text-2xl font-bold ${stats.balanceMensual >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  ${stats.balanceMensual.toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {stats.balanceMensual >= 0 ? 'Positivo' : 'Negativo'}
                </p>
              </div>
              <div className={`p-3 rounded-full ${stats.balanceMensual >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
                <Scale className={`w-5 h-5 ${stats.balanceMensual >= 0 ? 'text-emerald-500' : 'text-red-500'}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* IVA Recaudado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">IVA Recaudado (Mes)</p>
                <p className="text-2xl font-bold">${stats.ivaRecaudadoMes.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-full bg-amber-500/10">
                <Receipt className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">IVA Recaudado (Ano)</p>
                <p className="text-2xl font-bold">${stats.ivaRecaudadoAnual.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-full bg-amber-500/10">
                <Receipt className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="resumen" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="resumen">Resumen</TabsTrigger>
          <TabsTrigger value="ventas">Ventas</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
          <TabsTrigger value="balance">Balance</TabsTrigger>
        </TabsList>

        {/* Tab Resumen */}
        <TabsContent value="resumen" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Resumen por Periodo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium">Periodo</th>
                      <th className="text-right py-3 px-4 font-medium">Ventas</th>
                      <th className="text-right py-3 px-4 font-medium">Cantidad</th>
                      <th className="text-right py-3 px-4 font-medium">Gastos</th>
                      <th className="text-right py-3 px-4 font-medium">Ganancia</th>
                      <th className="text-right py-3 px-4 font-medium">Balance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resumenData.map((row) => (
                      <tr key={row.periodo} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4 font-medium">{row.periodo}</td>
                        <td className="py-3 px-4 text-right text-sky-500">${row.ventas.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-muted-foreground">{row.cantidadVentas}</td>
                        <td className="py-3 px-4 text-right text-red-500">${row.gastos.toFixed(2)}</td>
                        <td className="py-3 px-4 text-right text-emerald-500">${row.ganancia.toFixed(2)}</td>
                        <td className={`py-3 px-4 text-right font-medium ${row.balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                          <span className="flex items-center justify-end gap-1">
                            {row.balance >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            ${Math.abs(row.balance).toFixed(2)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab Ventas */}
        <TabsContent value="ventas" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Ventas por Dia (Ultimos 30 dias)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.ventasPorDia}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="fecha"
                        tickFormatter={(value) => format(new Date(value), "dd MMM", { locale: es })}
                        className="text-xs"
                      />
                      <YAxis className="text-xs" />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          `$${value.toFixed(2)}`,
                          name === "total" ? "Ventas" : "Ganancia"
                        ]}
                        labelFormatter={(label) => format(new Date(label), "dd MMMM yyyy", { locale: es })}
                      />
                      <Area type="monotone" dataKey="total" stroke="#0ea5e9" fill="#0ea5e9" fillOpacity={0.3} name="total" />
                      <Area type="monotone" dataKey="ganancia" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} name="ganancia" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ventas por Mes (Ultimo ano)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.ventasPorMes}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="mes"
                        tickFormatter={(value) => {
                          const [year, month] = value.split("-");
                          return format(new Date(parseInt(year), parseInt(month) - 1), "MMM yy", { locale: es });
                        }}
                        className="text-xs"
                      />
                      <YAxis className="text-xs" />
                      <Tooltip
                        formatter={(value: number, name: string) => [
                          `$${value.toFixed(2)}`,
                          name === "total" ? "Ventas" : "Ganancia"
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="total" fill="#0ea5e9" name="Ventas" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="ganancia" fill="#22c55e" name="Ganancia" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab Gastos */}
        <TabsContent value="gastos" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Gastos por Categoria (Este Mes)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {stats.gastosPorCategoria.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.gastosPorCategoria}
                          dataKey="total"
                          nameKey="categoria"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ categoria, total }) => `${categoria}: $${total.toFixed(0)}`}
                        >
                          {stats.gastosPorCategoria.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, "Total"]} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      No hay gastos registrados este mes
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Gastos por Dia (Ultimos 30 dias)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.gastosPorDia}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis
                        dataKey="fecha"
                        tickFormatter={(value) => format(new Date(value), "dd MMM", { locale: es })}
                        className="text-xs"
                      />
                      <YAxis className="text-xs" />
                      <Tooltip
                        formatter={(value: number) => [`$${value.toFixed(2)}`, "Gastos"]}
                        labelFormatter={(label) => format(new Date(label), "dd MMMM yyyy", { locale: es })}
                      />
                      <Line type="monotone" dataKey="total" stroke="#ef4444" strokeWidth={2} dot={{ fill: "#ef4444" }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab Balance */}
        <TabsContent value="balance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Balance General</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Balance cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {resumenData.map((row) => (
                    <Card key={row.periodo} className={row.balance >= 0 ? 'bg-emerald-500/5' : 'bg-red-500/5'}>
                      <CardContent className="pt-6">
                        <p className="text-sm text-muted-foreground">{row.periodo}</p>
                        <div className="flex items-center gap-2 mt-2">
                          {row.balance >= 0 ? (
                            <ArrowUpRight className="w-5 h-5 text-emerald-500" />
                          ) : (
                            <ArrowDownRight className="w-5 h-5 text-red-500" />
                          )}
                          <span className={`text-xl font-bold ${row.balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            ${Math.abs(row.balance).toFixed(2)}
                          </span>
                        </div>
                        <div className="mt-3 space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Ganancias:</span>
                            <span className="text-emerald-500">+${row.ganancia.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Gastos:</span>
                            <span className="text-red-500">-${row.gastos.toFixed(2)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Comparativo de ventas vs gastos */}
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={resumenData}
                      layout="vertical"
                    >
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis type="number" className="text-xs" />
                      <YAxis dataKey="periodo" type="category" className="text-xs" />
                      <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`]} />
                      <Legend />
                      <Bar dataKey="ganancia" fill="#22c55e" name="Ganancias" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="gastos" fill="#ef4444" name="Gastos" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
