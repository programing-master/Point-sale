"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, Receipt, Eye, Calendar, User, CreditCard, Banknote } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import type { Venta, Trabajador, DetalleVenta } from "@/lib/types";

interface VentaConDetalles extends Venta {
  detalles?: DetalleVenta[];
}

export function HistorialPage() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [filtroFecha, setFiltroFecha] = useState("");
  const [filtroTrabajador, setFiltroTrabajador] = useState("");
  const [ventaSeleccionada, setVentaSeleccionada] = useState<VentaConDetalles | null>(null);
  const [cargandoDetalles, setCargandoDetalles] = useState(false);

  const fetchVentas = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (buscar) params.append("buscar", buscar);
      if (filtroFecha) params.append("fecha", filtroFecha);
      if (filtroTrabajador && filtroTrabajador !== "all") {
        params.append("trabajador_id", filtroTrabajador);
      }

      const res = await fetch(`/api/ventas?${params}`);
      const data = await res.json();
      setVentas(data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar ventas");
    } finally {
      setLoading(false);
    }
  }, [buscar, filtroFecha, filtroTrabajador]);

  const fetchTrabajadores = async () => {
    try {
      const res = await fetch("/api/trabajadores");
      const data = await res.json();
      setTrabajadores(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    fetchVentas();
    fetchTrabajadores();
  }, [fetchVentas]);

  const verDetalles = async (ventaId: number) => {
    setCargandoDetalles(true);
    try {
      const res = await fetch(`/api/ventas/${ventaId}`);
      const data = await res.json();
      setVentaSeleccionada(data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar detalles");
    } finally {
      setCargandoDetalles(false);
    }
  };

  const calcularTotalVentas = () => {
    return ventas.reduce((acc, v) => acc + v.total, 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por numero de venta..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          <Input
            type="date"
            value={filtroFecha}
            onChange={(e) => setFiltroFecha(e.target.value)}
            className="w-44"
          />
          <Select value={filtroTrabajador} onValueChange={setFiltroTrabajador}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Vendedor" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {trabajadores.map((t) => (
                <SelectItem key={t.id} value={t.id.toString()}>
                  {t.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Ventas</p>
                <p className="text-2xl font-bold">{ventas.length}</p>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <Receipt className="w-5 h-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ingresos</p>
                <p className="text-2xl font-bold text-emerald-500">
                  ${calcularTotalVentas().toFixed(2)}
                </p>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-full">
                <Banknote className="w-5 h-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Promedio por Venta</p>
                <p className="text-2xl font-bold">
                  ${ventas.length > 0 ? (calcularTotalVentas() / ventas.length).toFixed(2) : "0.00"}
                </p>
              </div>
              <div className="p-3 bg-amber-500/10 rounded-full">
                <CreditCard className="w-5 h-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de ventas */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Receipt className="w-5 h-5" />
            Historial de Ventas
          </CardTitle>
        </CardHeader>
        <CardContent>
          {ventas.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Receipt className="w-12 h-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No hay ventas registradas</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Numero</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Vendedor</TableHead>
                    <TableHead>Metodo</TableHead>
                    <TableHead className="text-right">Subtotal</TableHead>
                    <TableHead className="text-right">Descuento</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ventas.map((venta) => (
                    <TableRow key={venta.id}>
                      <TableCell className="font-medium">
                        {venta.numero_venta}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(venta.created_at), "dd/MM/yyyy HH:mm", {
                            locale: es,
                          })}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {venta.trabajador_nombre}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {venta.metodo_pago === "efectivo" ? (
                            <Banknote className="w-3 h-3 mr-1" />
                          ) : (
                            <CreditCard className="w-3 h-3 mr-1" />
                          )}
                          {venta.metodo_pago}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        ${venta.subtotal.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right text-amber-500">
                        -${venta.descuento.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-bold text-emerald-500">
                        ${venta.total.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => verDetalles(venta.id)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          Ver
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de detalles */}
      <Dialog open={!!ventaSeleccionada} onOpenChange={() => setVentaSeleccionada(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Detalle de Venta
            </DialogTitle>
          </DialogHeader>
          
          {cargandoDetalles ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : ventaSeleccionada ? (
            <div className="space-y-4">
              {/* Info general */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-secondary/30 rounded-lg">
                <div>
                  <p className="text-sm text-muted-foreground">Numero de Venta</p>
                  <p className="font-bold">{ventaSeleccionada.numero_venta}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Fecha</p>
                  <p className="font-medium">
                    {format(new Date(ventaSeleccionada.created_at), "dd MMMM yyyy, HH:mm", {
                      locale: es,
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Vendedor</p>
                  <p className="font-medium">{ventaSeleccionada.trabajador_nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Metodo de Pago</p>
                  <Badge variant="outline" className="mt-1">
                    {ventaSeleccionada.metodo_pago === "efectivo" ? (
                      <Banknote className="w-3 h-3 mr-1" />
                    ) : (
                      <CreditCard className="w-3 h-3 mr-1" />
                    )}
                    {ventaSeleccionada.metodo_pago}
                  </Badge>
                </div>
              </div>

              {/* Productos */}
              <div>
                <h4 className="font-semibold mb-2">Productos</h4>
                <ScrollArea className="h-48">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Producto</TableHead>
                        <TableHead className="text-center">Cantidad</TableHead>
                        <TableHead className="text-right">Precio Unit.</TableHead>
                        <TableHead className="text-right">Subtotal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ventaSeleccionada.detalles?.map((detalle) => (
                        <TableRow key={detalle.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{detalle.producto_nombre}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {detalle.cantidad}
                          </TableCell>
                          <TableCell className="text-right">
                            ${detalle.precio_unitario.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            ${detalle.subtotal.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </div>

              {/* Totales */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${ventaSeleccionada.subtotal.toFixed(2)}</span>
                </div>
                {ventaSeleccionada.descuento > 0 && (
                  <div className="flex justify-between text-amber-500">
                    <span>Descuento</span>
                    <span>-${ventaSeleccionada.descuento.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span className="text-emerald-500">
                    ${ventaSeleccionada.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {ventaSeleccionada.notas && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Notas</p>
                  <p>{ventaSeleccionada.notas}</p>
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
