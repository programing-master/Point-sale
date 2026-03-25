"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  Briefcase,
  Calendar,
  DollarSign,
  Tag,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import type { Trabajador, CategoriaTrabajador } from "@/lib/types";

export function TrabajadoresPage() {
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [categorias, setCategorias] = useState<CategoriaTrabajador[]>([]);
  const [loading, setLoading] = useState(true);
  const [buscar, setBuscar] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingTrabajador, setEditingTrabajador] = useState<Trabajador | null>(
    null
  );

  const [formData, setFormData] = useState({
    nombre: "",
    carnet: "",
    edad: "",
    telefono: "",
    email: "",
    direccion: "",
    cargo: "",
    categoria_id: "",
    salario: "",
    fecha_ingreso: "",
  });

  const fetchTrabajadores = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (buscar) params.append("buscar", buscar);
      if (filtroCategoria && filtroCategoria !== "all") {
        params.append("categoria_id", filtroCategoria);
      }

      const res = await fetch(`/api/trabajadores?${params}`);
      const data = await res.json();
      setTrabajadores(data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar trabajadores");
    } finally {
      setLoading(false);
    }
  }, [buscar, filtroCategoria]);

  const fetchCategorias = async () => {
    try {
      const res = await fetch("/api/categorias-trabajadores");
      const data = await res.json();
      setCategorias(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    fetchTrabajadores();
    fetchCategorias();
  }, [fetchTrabajadores]);

  const resetForm = () => {
    setFormData({
      nombre: "",
      carnet: "",
      edad: "",
      telefono: "",
      email: "",
      direccion: "",
      cargo: "",
      categoria_id: "",
      salario: "",
      fecha_ingreso: "",
    });
    setEditingTrabajador(null);
  };

  const handleOpenDialog = (trabajador?: Trabajador) => {
    if (trabajador) {
      setEditingTrabajador(trabajador);
      setFormData({
        nombre: trabajador.nombre,
        carnet: trabajador.carnet,
        edad: trabajador.edad?.toString() || "",
        telefono: trabajador.telefono || "",
        email: trabajador.email || "",
        direccion: trabajador.direccion || "",
        cargo: trabajador.cargo || "",
        categoria_id: trabajador.categoria_id?.toString() || "",
        salario: trabajador.salario?.toString() || "",
        fecha_ingreso: trabajador.fecha_ingreso || "",
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleCategoriaChange = (categoriaId: string) => {
    setFormData({ ...formData, categoria_id: categoriaId });
    
    // Auto-fill salario base si la categoría tiene uno definido
    if (categoriaId && categoriaId !== "none") {
      const categoria = categorias.find(c => c.id.toString() === categoriaId);
      if (categoria && categoria.salario_base && !formData.salario) {
        setFormData(prev => ({
          ...prev,
          categoria_id: categoriaId,
          salario: categoria.salario_base?.toString() || "",
          cargo: categoria.nombre,
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nombre || !formData.carnet) {
      toast.error("Nombre y carnet son requeridos");
      return;
    }

    try {
      const body = {
        ...formData,
        edad: formData.edad ? parseInt(formData.edad) : null,
        salario: formData.salario ? parseFloat(formData.salario) : null,
        categoria_id: formData.categoria_id && formData.categoria_id !== "none" 
          ? parseInt(formData.categoria_id) 
          : null,
        ...(editingTrabajador && { id: editingTrabajador.id }),
      };

      const res = await fetch("/api/trabajadores", {
        method: editingTrabajador ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(
          editingTrabajador
            ? "Trabajador actualizado correctamente"
            : "Trabajador creado correctamente"
        );
        setDialogOpen(false);
        resetForm();
        fetchTrabajadores();
      } else {
        toast.error("Error al guardar trabajador");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al guardar trabajador");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch("/api/trabajadores", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });

      if (res.ok) {
        toast.success("Trabajador eliminado correctamente");
        fetchTrabajadores();
      } else {
        toast.error("Error al eliminar trabajador");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al eliminar trabajador");
    } finally {
      setDeleteId(null);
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
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex flex-1 gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o carnet..."
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorias</SelectItem>
              {categorias.map((cat) => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  {cat.nombre}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Trabajador
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTrabajador ? "Editar Trabajador" : "Nuevo Trabajador"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="nombre">Nombre *</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) =>
                      setFormData({ ...formData, nombre: e.target.value })
                    }
                    placeholder="Nombre completo"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="carnet">Carnet / Cedula *</Label>
                  <Input
                    id="carnet"
                    value={formData.carnet}
                    onChange={(e) =>
                      setFormData({ ...formData, carnet: e.target.value })
                    }
                    placeholder="V-12345678"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edad">Edad</Label>
                  <Input
                    id="edad"
                    type="number"
                    min="18"
                    max="100"
                    value={formData.edad}
                    onChange={(e) =>
                      setFormData({ ...formData, edad: e.target.value })
                    }
                    placeholder="25"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="categoria">Categoria</Label>
                  <Select
                    value={formData.categoria_id}
                    onValueChange={handleCategoriaChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sin categoria</SelectItem>
                      {categorias.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.nombre}
                          {cat.salario_base ? ` ($${cat.salario_base})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cargo">Cargo</Label>
                  <Input
                    id="cargo"
                    value={formData.cargo}
                    onChange={(e) =>
                      setFormData({ ...formData, cargo: e.target.value })
                    }
                    placeholder="Vendedor"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salario">Salario ($)</Label>
                  <Input
                    id="salario"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.salario}
                    onChange={(e) =>
                      setFormData({ ...formData, salario: e.target.value })
                    }
                    placeholder="500.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telefono">Telefono</Label>
                  <Input
                    id="telefono"
                    value={formData.telefono}
                    onChange={(e) =>
                      setFormData({ ...formData, telefono: e.target.value })
                    }
                    placeholder="+58 412 1234567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="correo@ejemplo.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="direccion">Direccion</Label>
                <Input
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) =>
                    setFormData({ ...formData, direccion: e.target.value })
                  }
                  placeholder="Direccion completa"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fecha_ingreso">Fecha de Ingreso</Label>
                <Input
                  id="fecha_ingreso"
                  type="date"
                  value={formData.fecha_ingreso}
                  onChange={(e) =>
                    setFormData({ ...formData, fecha_ingreso: e.target.value })
                  }
                />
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
                  {editingTrabajador ? "Actualizar" : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Trabajadores List */}
      {trabajadores.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              No hay trabajadores registrados
            </p>
            <Button className="mt-4" onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Agregar Trabajador
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trabajadores.map((trabajador) => (
            <Card
              key={trabajador.id}
              className="hover:shadow-md transition-shadow"
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">
                        {trabajador.nombre.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{trabajador.nombre}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <CreditCard className="w-3 h-3" />
                        {trabajador.carnet}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  {trabajador.categoria_nombre && (
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-primary" />
                      <span className="px-2 py-0.5 bg-primary/10 text-primary rounded text-xs font-medium">
                        {trabajador.categoria_nombre}
                      </span>
                    </div>
                  )}
                  {trabajador.cargo && (
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{trabajador.cargo}</span>
                    </div>
                  )}
                  {trabajador.edad && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      {trabajador.edad} anos
                    </div>
                  )}
                  {trabajador.telefono && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      {trabajador.telefono}
                    </div>
                  )}
                  {trabajador.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span className="truncate">{trabajador.email}</span>
                    </div>
                  )}
                  {trabajador.direccion && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span className="line-clamp-1">{trabajador.direccion}</span>
                    </div>
                  )}
                  {trabajador.salario && (
                    <div className="flex items-center gap-2 text-emerald-500">
                      <DollarSign className="w-4 h-4" />
                      <span className="font-medium">
                        ${trabajador.salario.toFixed(2)}
                      </span>
                    </div>
                  )}
                  {trabajador.fecha_ingreso && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      {format(new Date(trabajador.fecha_ingreso), "dd/MM/yyyy")}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleOpenDialog(trabajador)}
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                    onClick={() => setDeleteId(trabajador.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta seguro de eliminar este trabajador? Esta accion no se puede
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
