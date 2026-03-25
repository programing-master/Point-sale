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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CreditCard,
  Banknote,
  Receipt,
  Package,
  User,
  Percent,
} from "lucide-react";
import { toast } from "sonner";
import type { Producto, Trabajador, CarritoItem } from "@/lib/types";

export function VentasPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [carrito, setCarrito] = useState<CarritoItem[]>([]);
  const [trabajadorId, setTrabajadorId] = useState<string>("");
  const [metodoPago, setMetodoPago] = useState<string>("efectivo");
  const [descuento, setDescuento] = useState<string>("0");
  const [aplicarIva, setAplicarIva] = useState<boolean>(true);
  const [porcentajeIva, setPorcentajeIva] = useState<string>("16");
  const [notas, setNotas] = useState<string>("");
  const [procesando, setProcesando] = useState(false);
  const [ventaExitosa, setVentaExitosa] = useState<{
    numero_venta: string;
    total: number;
    iva: number;
    subtotal: number;
  } | null>(null);

  const fetchProductos = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (buscar) params.append("buscar", buscar);

      const res = await fetch(`/api/productos?${params}`);
      const data = await res.json();
      setProductos(data.filter((p: Producto) => p.cantidad > 0));
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  }, [buscar]);

  const fetchTrabajadores = async () => {
    try {
      const res = await fetch("/api/trabajadores");
      const data = await res.json();
      setTrabajadores(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchConfiguracion = async () => {
    try {
      const res = await fetch("/api/configuracion");
      const data = await res.json();
      if (data.iva_porcentaje) {
        setPorcentajeIva(data.iva_porcentaje);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    fetchProductos();
    fetchTrabajadores();
    fetchConfiguracion();
  }, [fetchProductos]);

  const agregarAlCarrito = (producto: Producto) => {
    const existente = carrito.find((item) => item.producto.id === producto.id);

    if (existente) {
      if (existente.cantidad >= producto.cantidad) {
        toast.error("No hay suficiente stock disponible");
        return;
      }
      setCarrito(
        carrito.map((item) =>
          item.producto.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setCarrito([...carrito, { producto, cantidad: 1 }]);
    }
  };

  const actualizarCantidad = (productoId: number, cantidad: number) => {
    const item = carrito.find((i) => i.producto.id === productoId);
    if (!item) return;

    if (cantidad <= 0) {
      eliminarDelCarrito(productoId);
      return;
    }

    if (cantidad > item.producto.cantidad) {
      toast.error("No hay suficiente stock disponible");
      return;
    }

    setCarrito(
      carrito.map((i) =>
        i.producto.id === productoId ? { ...i, cantidad } : i
      )
    );
  };

  const eliminarDelCarrito = (productoId: number) => {
    setCarrito(carrito.filter((item) => item.producto.id !== productoId));
  };

  const calcularSubtotal = () => {
    return carrito.reduce(
      (total, item) => total + item.producto.precio_venta * item.cantidad,
      0
    );
  };

  const calcularSubtotalConDescuento = () => {
    const subtotal = calcularSubtotal();
    const desc = parseFloat(descuento) || 0;
    return Math.max(subtotal - desc, 0);
  };

  const calcularIva = () => {
    if (!aplicarIva) return 0;
    const subtotalConDescuento = calcularSubtotalConDescuento();
    return subtotalConDescuento * (parseFloat(porcentajeIva) / 100);
  };

  const calcularTotal = () => {
    return calcularSubtotalConDescuento() + calcularIva();
  };

  const calcularGananciaEstimada = () => {
    return carrito.reduce(
      (total, item) => total + (item.producto.precio_venta - item.producto.precio_entrada) * item.cantidad,
      0
    );
  };

  const procesarVenta = async () => {
    if (carrito.length === 0) {
      toast.error("El carrito esta vacio");
      return;
    }

    if (!trabajadorId) {
      toast.error("Seleccione un trabajador");
      return;
    }

    setProcesando(true);

    try {
      const items = carrito.map((item) => ({
        producto_id: item.producto.id,
        cantidad: item.cantidad,
        precio_unitario: item.producto.precio_venta,
      }));

      const res = await fetch("/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trabajador_id: parseInt(trabajadorId),
          items,
          descuento: parseFloat(descuento) || 0,
          porcentaje_iva: aplicarIva ? parseFloat(porcentajeIva) : 0,
          metodo_pago: metodoPago,
          notas,
        }),
      });

      if (res.ok) {
        const venta = await res.json();
        setVentaExitosa({
          numero_venta: venta.numero_venta,
          total: venta.total,
          iva: venta.iva,
          subtotal: venta.subtotal,
        });
        setCarrito([]);
        setDescuento("0");
        setNotas("");
        fetchProductos();
        toast.success("Venta procesada correctamente");
      } else {
        toast.error("Error al procesar venta");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al procesar venta");
    } finally {
      setProcesando(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-10rem)]">
      {/* Panel de Productos */}
      <div className="lg:col-span-2 space-y-4">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar productos..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <ScrollArea className="h-[calc(100vh-16rem)]">
          {productos.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  No hay productos disponibles
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
              {productos.map((producto) => (
                <Card
                  key={producto.id}
                  className="cursor-pointer hover:shadow-md hover:border-primary/50 transition-all"
                  onClick={() => agregarAlCarrito(producto)}
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col h-full">
                      <h3 className="font-medium text-sm line-clamp-2 mb-2">
                        {producto.nombre}
                      </h3>
                      {producto.codigo && (
                        <p className="text-xs text-muted-foreground mb-2">
                          {producto.codigo}
                        </p>
                      )}
                      <div className="mt-auto">
                        <p className="text-lg font-bold text-emerald-500">
                          ${producto.precio_venta.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Stock: {producto.cantidad}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Panel de Carrito */}
      <div className="flex flex-col h-full">
        <Card className="flex flex-col flex-1">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              Carrito de Venta
              {carrito.length > 0 && (
                <span className="ml-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                  {carrito.reduce((acc, item) => acc + item.cantidad, 0)}
                </span>
              )}
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-4 pt-0">
            {/* Trabajador */}
            <div className="space-y-2 mb-4">
              <Label className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Vendedor
              </Label>
              <Select value={trabajadorId} onValueChange={setTrabajadorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar vendedor" />
                </SelectTrigger>
                <SelectContent>
                  {trabajadores.map((t) => (
                    <SelectItem key={t.id} value={t.id.toString()}>
                      {t.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator className="mb-4" />

            {/* Items del carrito */}
            <ScrollArea className="flex-1 mb-4">
              {carrito.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <ShoppingCart className="w-12 h-12 mb-2" />
                  <p>Carrito vacio</p>
                  <p className="text-sm">Haz clic en un producto para agregar</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {carrito.map((item) => (
                    <div
                      key={item.producto.id}
                      className="flex items-center gap-3 p-2 bg-secondary/30 rounded-lg"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          {item.producto.nombre}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          ${item.producto.precio_venta.toFixed(2)} c/u
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            actualizarCantidad(
                              item.producto.id,
                              item.cantidad - 1
                            )
                          }
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">
                          {item.cantidad}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() =>
                            actualizarCantidad(
                              item.producto.id,
                              item.cantidad + 1
                            )
                          }
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="text-right w-20">
                        <p className="font-medium text-sm">
                          $
                          {(item.producto.precio_venta * item.cantidad).toFixed(
                            2
                          )}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive hover:text-destructive"
                        onClick={() => eliminarDelCarrito(item.producto.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            <Separator className="mb-4" />

            {/* Resumen */}
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>${calcularSubtotal().toFixed(2)}</span>
              </div>

              <div className="flex items-center gap-2">
                <Label className="text-sm whitespace-nowrap">Descuento $</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={descuento}
                  onChange={(e) => setDescuento(e.target.value)}
                  className="h-8"
                />
              </div>

              {/* IVA */}
              <div className="flex items-center justify-between p-2 bg-secondary/30 rounded-lg">
                <div className="flex items-center gap-2">
                  <Percent className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">IVA ({porcentajeIva}%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    ${calcularIva().toFixed(2)}
                  </span>
                  <Switch
                    checked={aplicarIva}
                    onCheckedChange={setAplicarIva}
                  />
                </div>
              </div>

              {carrito.length > 0 && (
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span className="text-emerald-600">Ganancia estimada</span>
                    <span className="font-medium text-emerald-600">
                      +${calcularGananciaEstimada().toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-emerald-500">
                  ${calcularTotal().toFixed(2)}
                </span>
              </div>

              {/* Metodo de pago */}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant={metodoPago === "efectivo" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMetodoPago("efectivo")}
                  className="w-full"
                >
                  <Banknote className="w-4 h-4 mr-2" />
                  Efectivo
                </Button>
                <Button
                  variant={metodoPago === "tarjeta" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMetodoPago("tarjeta")}
                  className="w-full"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Tarjeta
                </Button>
              </div>

              {/* Notas */}
              <Textarea
                placeholder="Notas de la venta..."
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                rows={2}
                className="resize-none"
              />

              {/* Boton procesar */}
              <Button
                className="w-full"
                size="lg"
                onClick={procesarVenta}
                disabled={carrito.length === 0 || !trabajadorId || procesando}
              >
                {procesando ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground"></div>
                ) : (
                  <>
                    <Receipt className="w-5 h-5 mr-2" />
                    Procesar Venta
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modal de venta exitosa */}
      <Dialog open={!!ventaExitosa} onOpenChange={() => setVentaExitosa(null)}>
        <DialogContent className="max-w-sm text-center">
          <DialogHeader>
            <DialogTitle className="text-center">Venta Exitosa</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Receipt className="w-8 h-8 text-emerald-500" />
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              Numero de venta
            </p>
            <p className="text-lg font-bold mb-4">
              {ventaExitosa?.numero_venta}
            </p>
            <div className="space-y-1 mb-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal:</span>
                <span>${ventaExitosa?.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">IVA:</span>
                <span>${ventaExitosa?.iva.toFixed(2)}</span>
              </div>
            </div>
            <p className="text-3xl font-bold text-emerald-500">
              ${ventaExitosa?.total.toFixed(2)}
            </p>
          </div>
          <Button onClick={() => setVentaExitosa(null)} className="w-full">
            Continuar
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
