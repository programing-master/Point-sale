"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import type { Producto, Proveedor, CategoriaProducto } from "@/lib/types";

export function ProductosPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [proveedores, setProveedores] = useState<Proveedor[]>([]);
  const [categorias, setCategorias] = useState<CategoriaProducto[]>([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroStock, setFiltroStock] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingProducto, setEditingProducto] = useState<Producto | null>(null);

  const [formData, setFormData] = useState({
    codigo: "",
    nombre: "",
    descripcion: "",
    precio_entrada: "",
    precio_venta: "",
    cantidad: "",
    cantidad_minima: "5",
    fecha_vencimiento: "",
    categoria_id: "",
    proveedor_id: "",
  });

  const fetchProductos = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (buscar) params.append("buscar", buscar);
      if (filtroCategoria && filtroCategoria !== "all") params.append("categoria_id", filtroCategoria);
      if (filtroStock === "bajo") params.append("stockBajo", "true");
      if (filtroStock === "vencido") params.append("vencidos", "true");

      const res = await fetch(`/api/productos?${params}`);
      const data = await res.json();
      setProductos(data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar productos");
    } finally {
      setLoading(false);
    }
  }, [buscar, filtroCategoria, filtroStock]);

  const fetchProveedores = async () => {
    try {
      const res = await fetch("/api/proveedores");
      const data = await res.json();
      setProveedores(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchCategorias = async () => {
    try {
      const res = await fetch("/api/categorias-productos");
      const data = await res.json();
      setCategorias(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    fetchProductos();
    fetchProveedores();
    fetchCategorias();
  }, [fetchProductos]);

  const resetForm = () => {
    setFormData({
      codigo: "",
      nombre: "",
      descripcion: "",
      precio_entrada: "",
      precio_venta: "",
      cantidad: "",
      cantidad_minima: "5",
      fecha_vencimiento: "",
      categoria_id: "",
      proveedor_id: "",
    });
    setEditingProducto(null);
  };

  const handleOpenDialog = (producto?: Producto) => {
    if (producto) {
      setEditingProducto(producto);
      setFormData({
        codigo: producto.codigo || "",
        nombre: producto.nombre,
        descripcion: producto.descripcion || "",
        precio_entrada: producto.precio_entrada.toString(),
        precio_venta: producto.precio_venta.toString(),
        cantidad: producto.cantidad.toString(),
        cantidad_minima: producto.cantidad_minima.toString(),
        fecha_vencimiento: producto.fecha_vencimiento || "",
        categoria_id: producto.categoria_id?.toString() || "",
        proveedor_id: producto.proveedor_id?.toString() || "",
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre || !formData.precio_venta) {
      toast.error("Nombre y precio de venta son requeridos");
      return;
    }

    try {
      const body = {
        ...formData,
        precio_entrada: parseFloat(formData.precio_entrada) || 0,
        precio_venta: parseFloat(formData.precio_venta) || 0,
        cantidad: parseInt(formData.cantidad) || 0,
        cantidad_minima: parseInt(formData.cantidad_minima) || 5,
        categoria_id: formData.categoria_id ? parseInt(formData.categoria_id) : null,
        proveedor_id: formData.proveedor_id ? parseInt(formData.proveedor_id) : null,
        ...(editingProducto && { id: editingProducto.id }),
      };

      const res = await fetch("/api/productos", {
        method: editingProducto ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(
          editingProducto
            ? "Producto actualizado correctamente"
            : "Producto creado correctamente"
        );
        setDialogOpen(false);
        resetForm();
        fetchProductos();
      } else {
        toast.error("Error al guardar producto");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al guardar producto");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch("/api/productos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });

      if (res.ok) {
        toast.success("Producto eliminado correctamente");
        fetchProductos();
      } else {
        toast.error("Error al eliminar producto");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al eliminar producto");
    } finally {
      setDeleteId(null);
    }
  };

  const getStockStatus = (producto: Producto) => {
    if (producto.cantidad <= 0) return { label: "Sin Stock", color: "bg-red-500" };
    if (producto.cantidad <= producto.cantidad_minima)
      return { label: "Stock Bajo", color: "bg-amber-500" };
    return { label: "En Stock", color: "bg-emerald-500" };
  };

  const isExpired = (fecha?: string) => {
    if (!fecha) return false;
    return new Date(fecha) <= new Date();
  };

  const getMargen = (entrada: number, venta: number) => {
    if (entrada === 0) return 100;
    return ((venta - entrada) / entrada) * 100;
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o codigo..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categorias.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cat.color || "#0ea5e9" }}
                    />
                    {cat.nombre}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filtroStock} onValueChange={setFiltroStock}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="bajo">Stock Bajo</SelectItem>
              <SelectItem value="vencido">Vencidos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Producto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProducto ? "Editar Producto" : "Nuevo Producto"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="codigo">Codigo</Label>
                  <Input
                    id="codigo"
                    value={formData.codigo}
                    onChange={(e) =>
                      setFormData({ ...formData, codigo: e.target.value })
                    }
                    placeholder="COD-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    placeholder="Nombre del producto"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripcion</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  placeholder="Descripcion del producto"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="precio_entrada">Precio Entrada ($)</Label>
                  <Input
                    id="precio_entrada"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precio_entrada}
                    onChange={(e) =>
                      setFormData({ ...formData, precio_entrada: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="precio_venta">Precio Venta ($) *</Label>
                  <Input
                    id="precio_venta"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.precio_venta}
                    onChange={(e) =>
                      setFormData({ ...formData, precio_venta: e.target.value })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              {formData.precio_entrada && formData.precio_venta && (
                <div className="p-3 bg-secondary rounded-lg">
                  <p className="text-sm">
                    Margen de ganancia:{" "}
                    <span className="font-medium text-emerald-500">
                      {getMargen(
                        parseFloat(formData.precio_entrada),
                        parseFloat(formData.precio_venta)
                      ).toFixed(1)}%
                    </span>
                    {" | "}
                    Ganancia por unidad:{" "}
                    <span className="font-medium text-emerald-500">
                      ${(parseFloat(formData.precio_venta) - parseFloat(formData.precio_entrada)).toFixed(2)}
                    </span>
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cantidad">Cantidad</Label>
                  <Input
                    id="cantidad"
                    type="number"
                    min="0"
                    value={formData.cantidad}
                    onChange={(e) =>
                      setFormData({ ...formData, cantidad: e.target.value })
                    }
                    placeholder="0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cantidad_minima">Cantidad Minima</Label>
                  <Input
                    id="cantidad_minima"
                    type="number"
                    min="0"
                    value={formData.cantidad_minima}
                    onChange={(e) =>
                      setFormData({ ...formData, cantidad_minima: e.target.value })
                    }
                    placeholder="5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fecha_vencimiento">Fecha Vencimiento</Label>
                  <Input
                    id="fecha_vencimiento"
                    type="date"
                    value={formData.fecha_vencimiento}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        fecha_vencimiento: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoria">Categoria</Label>
                  <Select
                    value={formData.categoria_id}
                    onValueChange={(value) =>
                      setFormData({ ...formData, categoria_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin categoria</SelectItem>
                      {categorias.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: cat.color || "#0ea5e9" }}
                            />
                            {cat.nombre}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="proveedor">Proveedor</Label>
                <Select
                  value={formData.proveedor_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, proveedor_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar proveedor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin proveedor</SelectItem>
                    {proveedores.map((prov) => (
                      <SelectItem key={prov.id} value={prov.id.toString()}>
                        {prov.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingProducto ? "Actualizar" : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Products Grid */}
      {productos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No hay productos registrados</p>
            <Button className="mt-4" onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Agregar Producto
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {productos.map((producto) => {
            const stockStatus = getStockStatus(producto);
            const expired = isExpired(producto.fecha_vencimiento);
            const margen = getMargen(producto.precio_entrada, producto.precio_venta);

            return (
              <Card key={producto.id} className="relative overflow-hidden">
                {expired && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Vencido
                  </div>
                )}
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base line-clamp-1">
                        {producto.nombre}
                      </CardTitle>
                      {producto.codigo && (
                        <p className="text-xs text-muted-foreground">
                          {producto.codigo}
                        </p>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Precio Venta
                      </p>
                      <p className="text-lg font-bold text-emerald-500">
                        ${producto.precio_venta.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">
                        Precio Entrada
                      </p>
                      <p className="text-sm font-medium">
                        ${producto.precio_entrada.toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Margen: <span className="text-emerald-500 font-medium">{margen.toFixed(1)}%</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${stockStatus.color}`}
                      ></span>
                      <span className="text-sm">{stockStatus.label}</span>
                    </div>
                    <span className="font-medium">{producto.cantidad} uds</span>
                  </div>

                  {producto.categoria_nombre && (
                    <span 
                      className="inline-block px-2 py-1 text-xs rounded text-white"
                      style={{ backgroundColor: (producto as Producto & { categoria_color?: string }).categoria_color || "#0ea5e9" }}
                    >
                      {producto.categoria_nombre}
                    </span>
                  )}

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleOpenDialog(producto)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => setDeleteId(producto.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta seguro de eliminar este producto? Esta accion no se puede
              deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
