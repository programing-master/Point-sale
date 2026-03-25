"use client";

import { useEffect, useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit, Trash2, Package, Users, Palette } from "lucide-react";
import { toast } from "sonner";
import type { CategoriaProducto, CategoriaTrabajador } from "@/lib/types";

const COLORES_PREDEFINIDOS = [
  "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6",
  "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
];

export function CategoriasPage() {
  const [categoriasProductos, setCategoriasProductos] = useState<CategoriaProducto[]>([]);
  const [categoriasTrabajadores, setCategoriasTrabajadores] = useState<CategoriaTrabajador[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Dialog states para productos
  const [dialogProductoOpen, setDialogProductoOpen] = useState(false);
  const [editingCatProducto, setEditingCatProducto] = useState<CategoriaProducto | null>(null);
  const [deleteProductoId, setDeleteProductoId] = useState<number | null>(null);
  const [formProducto, setFormProducto] = useState({
    nombre: "",
    descripcion: "",
    color: "#0ea5e9",
  });

  // Dialog states para trabajadores
  const [dialogTrabajadorOpen, setDialogTrabajadorOpen] = useState(false);
  const [editingCatTrabajador, setEditingCatTrabajador] = useState<CategoriaTrabajador | null>(null);
  const [deleteTrabajadorId, setDeleteTrabajadorId] = useState<number | null>(null);
  const [formTrabajador, setFormTrabajador] = useState({
    nombre: "",
    descripcion: "",
    salario_base: "",
  });

  const fetchCategoriasProductos = async () => {
    try {
      const res = await fetch("/api/categorias-productos");
      const data = await res.json();
      setCategoriasProductos(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const fetchCategoriasTrabajadores = async () => {
    try {
      const res = await fetch("/api/categorias-trabajadores");
      const data = await res.json();
      setCategoriasTrabajadores(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    Promise.all([fetchCategoriasProductos(), fetchCategoriasTrabajadores()])
      .finally(() => setLoading(false));
  }, []);

  // Handlers para categorías de productos
  const handleOpenDialogProducto = (cat?: CategoriaProducto) => {
    if (cat) {
      setEditingCatProducto(cat);
      setFormProducto({
        nombre: cat.nombre,
        descripcion: cat.descripcion || "",
        color: cat.color || "#0ea5e9",
      });
    } else {
      setEditingCatProducto(null);
      setFormProducto({ nombre: "", descripcion: "", color: "#0ea5e9" });
    }
    setDialogProductoOpen(true);
  };

  const handleSubmitProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProducto.nombre) {
      toast.error("El nombre es requerido");
      return;
    }

    try {
      const body = {
        ...formProducto,
        ...(editingCatProducto && { id: editingCatProducto.id }),
      };

      const res = await fetch("/api/categorias-productos", {
        method: editingCatProducto ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(editingCatProducto ? "Categoria actualizada" : "Categoria creada");
        setDialogProductoOpen(false);
        fetchCategoriasProductos();
      } else {
        toast.error("Error al guardar categoria");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al guardar categoria");
    }
  };

  const handleDeleteProducto = async () => {
    if (!deleteProductoId) return;
    try {
      const res = await fetch("/api/categorias-productos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteProductoId }),
      });

      if (res.ok) {
        toast.success("Categoria eliminada");
        fetchCategoriasProductos();
      } else {
        toast.error("Error al eliminar categoria");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al eliminar categoria");
    } finally {
      setDeleteProductoId(null);
    }
  };

  // Handlers para categorías de trabajadores
  const handleOpenDialogTrabajador = (cat?: CategoriaTrabajador) => {
    if (cat) {
      setEditingCatTrabajador(cat);
      setFormTrabajador({
        nombre: cat.nombre,
        descripcion: cat.descripcion || "",
        salario_base: cat.salario_base?.toString() || "",
      });
    } else {
      setEditingCatTrabajador(null);
      setFormTrabajador({ nombre: "", descripcion: "", salario_base: "" });
    }
    setDialogTrabajadorOpen(true);
  };

  const handleSubmitTrabajador = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTrabajador.nombre) {
      toast.error("El nombre es requerido");
      return;
    }

    try {
      const body = {
        ...formTrabajador,
        salario_base: formTrabajador.salario_base ? parseFloat(formTrabajador.salario_base) : 0,
        ...(editingCatTrabajador && { id: editingCatTrabajador.id }),
      };

      const res = await fetch("/api/categorias-trabajadores", {
        method: editingCatTrabajador ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(editingCatTrabajador ? "Categoria actualizada" : "Categoria creada");
        setDialogTrabajadorOpen(false);
        fetchCategoriasTrabajadores();
      } else {
        toast.error("Error al guardar categoria");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al guardar categoria");
    }
  };

  const handleDeleteTrabajador = async () => {
    if (!deleteTrabajadorId) return;
    try {
      const res = await fetch("/api/categorias-trabajadores", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteTrabajadorId }),
      });

      if (res.ok) {
        toast.success("Categoria eliminada");
        fetchCategoriasTrabajadores();
      } else {
        toast.error("Error al eliminar categoria");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al eliminar categoria");
    } finally {
      setDeleteTrabajadorId(null);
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
    <div className="space-y-6">
      <Tabs defaultValue="productos" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="productos" className="flex items-center gap-2">
            <Package className="w-4 h-4" />
            Productos
          </TabsTrigger>
          <TabsTrigger value="trabajadores" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Trabajadores
          </TabsTrigger>
        </TabsList>

        {/* Categorías de Productos */}
        <TabsContent value="productos" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              Categorias de Productos ({categoriasProductos.length})
            </h2>
            <Dialog open={dialogProductoOpen} onOpenChange={setDialogProductoOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialogProducto()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Categoria
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCatProducto ? "Editar Categoria" : "Nueva Categoria de Producto"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitProducto} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Nombre *</Label>
                    <Input
                      id="nombre"
                      value={formProducto.nombre}
                      onChange={(e) => setFormProducto({ ...formProducto, nombre: e.target.value })}
                      placeholder="Nombre de la categoria"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcion">Descripcion</Label>
                    <Textarea
                      id="descripcion"
                      value={formProducto.descripcion}
                      onChange={(e) => setFormProducto({ ...formProducto, descripcion: e.target.value })}
                      placeholder="Descripcion opcional"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Palette className="w-4 h-4" />
                      Color
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {COLORES_PREDEFINIDOS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            formProducto.color === color ? "border-foreground scale-110" : "border-transparent"
                          }`}
                          style={{ backgroundColor: color }}
                          onClick={() => setFormProducto({ ...formProducto, color })}
                        />
                      ))}
                      <Input
                        type="color"
                        value={formProducto.color}
                        onChange={(e) => setFormProducto({ ...formProducto, color: e.target.value })}
                        className="w-8 h-8 p-0 border-0 cursor-pointer"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogProductoOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">{editingCatProducto ? "Actualizar" : "Guardar"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {categoriasProductos.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Package className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No hay categorias de productos</p>
                <Button className="mt-4" onClick={() => handleOpenDialogProducto()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Categoria
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoriasProductos.map((cat) => (
                <Card key={cat.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: cat.color || "#0ea5e9" }}
                        />
                        <CardTitle className="text-base">{cat.nombre}</CardTitle>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {cat.descripcion && (
                      <p className="text-sm text-muted-foreground mb-4">{cat.descripcion}</p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOpenDialogProducto(cat)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => setDeleteProductoId(cat.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Categorías de Trabajadores */}
        <TabsContent value="trabajadores" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              Categorias de Trabajadores ({categoriasTrabajadores.length})
            </h2>
            <Dialog open={dialogTrabajadorOpen} onOpenChange={setDialogTrabajadorOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialogTrabajador()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Categoria
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>
                    {editingCatTrabajador ? "Editar Categoria" : "Nueva Categoria de Trabajador"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmitTrabajador} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nombre_t">Nombre *</Label>
                    <Input
                      id="nombre_t"
                      value={formTrabajador.nombre}
                      onChange={(e) => setFormTrabajador({ ...formTrabajador, nombre: e.target.value })}
                      placeholder="Ej: Gerente, Vendedor, Cajero"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="descripcion_t">Descripcion</Label>
                    <Textarea
                      id="descripcion_t"
                      value={formTrabajador.descripcion}
                      onChange={(e) => setFormTrabajador({ ...formTrabajador, descripcion: e.target.value })}
                      placeholder="Descripcion del cargo"
                      rows={2}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="salario_base">Salario Base ($)</Label>
                    <Input
                      id="salario_base"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formTrabajador.salario_base}
                      onChange={(e) => setFormTrabajador({ ...formTrabajador, salario_base: e.target.value })}
                      placeholder="0.00"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setDialogTrabajadorOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">{editingCatTrabajador ? "Actualizar" : "Guardar"}</Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          {categoriasTrabajadores.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No hay categorias de trabajadores</p>
                <Button className="mt-4" onClick={() => handleOpenDialogTrabajador()}>
                  <Plus className="w-4 h-4 mr-2" />
                  Crear Categoria
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoriasTrabajadores.map((cat) => (
                <Card key={cat.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Users className="w-4 h-4 text-primary" />
                      {cat.nombre}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {cat.descripcion && (
                      <p className="text-sm text-muted-foreground mb-2">{cat.descripcion}</p>
                    )}
                    {cat.salario_base !== undefined && cat.salario_base > 0 && (
                      <p className="text-sm text-emerald-500 font-medium mb-4">
                        Salario base: ${cat.salario_base.toFixed(2)}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleOpenDialogTrabajador(cat)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => setDeleteTrabajadorId(cat.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Delete Confirmations */}
      <AlertDialog open={!!deleteProductoId} onOpenChange={() => setDeleteProductoId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta seguro de eliminar esta categoria? Los productos asociados quedaran sin categoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProducto}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteTrabajadorId} onOpenChange={() => setDeleteTrabajadorId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta seguro de eliminar esta categoria? Los trabajadores asociados quedaran sin categoria.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTrabajador}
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
