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
  Edit,
  Trash2,
  Wallet,
  Calendar,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { Gasto, Trabajador } from "@/lib/types";

const CATEGORIAS_GASTOS = [
  "Servicios",
  "Alquiler",
  "Nomina",
  "Suministros",
  "Mantenimiento",
  "Transporte",
  "Marketing",
  "Impuestos",
  "Otros",
];

export function GastosPage() {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [trabajadores, setTrabajadores] = useState<Trabajador[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editingGasto, setEditingGasto] = useState<Gasto | null>(null);
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroFechaInicio, setFiltroFechaInicio] = useState("");
  const [filtroFechaFin, setFiltroFechaFin] = useState("");

  const [formData, setFormData] = useState({
    descripcion: "",
    monto: "",
    categoria: "",
    fecha: format(new Date(), "yyyy-MM-dd"),
    trabajador_id: "",
    notas: "",
  });

  const fetchGastos = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filtroCategoria && filtroCategoria !== "all") params.append("categoria", filtroCategoria);
      if (filtroFechaInicio) params.append("fechaInicio", filtroFechaInicio);
      if (filtroFechaFin) params.append("fechaFin", filtroFechaFin);

      const res = await fetch(`/api/gastos?${params}`);
      const data = await res.json();
      setGastos(data);
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al cargar gastos");
    } finally {
      setLoading(false);
    }
  }, [filtroCategoria, filtroFechaInicio, filtroFechaFin]);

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
    fetchGastos();
    fetchTrabajadores();
  }, [fetchGastos]);

  const resetForm = () => {
    setFormData({
      descripcion: "",
      monto: "",
      categoria: "",
      fecha: format(new Date(), "yyyy-MM-dd"),
      trabajador_id: "",
      notas: "",
    });
    setEditingGasto(null);
  };

  const handleOpenDialog = (gasto?: Gasto) => {
    if (gasto) {
      setEditingGasto(gasto);
      setFormData({
        descripcion: gasto.descripcion,
        monto: gasto.monto.toString(),
        categoria: gasto.categoria,
        fecha: gasto.fecha,
        trabajador_id: gasto.trabajador_id?.toString() || "",
        notas: gasto.notas || "",
      });
    } else {
      resetForm();
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.descripcion || !formData.monto || !formData.categoria || !formData.fecha) {
      toast.error("Complete los campos requeridos");
      return;
    }

    try {
      const body = {
        ...formData,
        monto: parseFloat(formData.monto),
        trabajador_id: formData.trabajador_id ? parseInt(formData.trabajador_id) : null,
        ...(editingGasto && { id: editingGasto.id }),
      };

      const res = await fetch("/api/gastos", {
        method: editingGasto ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success(
          editingGasto
            ? "Gasto actualizado correctamente"
            : "Gasto registrado correctamente"
        );
        setDialogOpen(false);
        resetForm();
        fetchGastos();
      } else {
        toast.error("Error al guardar gasto");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al guardar gasto");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch("/api/gastos", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: deleteId }),
      });

      if (res.ok) {
        toast.success("Gasto eliminado correctamente");
        fetchGastos();
      } else {
        toast.error("Error al eliminar gasto");
      }
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al eliminar gasto");
    } finally {
      setDeleteId(null);
    }
  };

  const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);

  const gastosPorCategoria = gastos.reduce((acc, g) => {
    acc[g.categoria] = (acc[g.categoria] || 0) + g.monto;
    return acc;
  }, {} as Record<string, number>);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Gastos</p>
                <p className="text-2xl font-bold text-destructive">${totalGastos.toFixed(2)}</p>
              </div>
              <div className="p-3 rounded-full bg-destructive/10">
                <Wallet className="w-5 h-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
        {Object.entries(gastosPorCategoria).slice(0, 3).map(([cat, total]) => (
          <Card key={cat}>
            <CardContent className="pt-6">
              <p className="text-sm text-muted-foreground">{cat}</p>
              <p className="text-xl font-bold">${total.toFixed(2)}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Filter className="w-4 h-4" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Label className="text-sm">Categoria:</Label>
              <Select value={filtroCategoria} onValueChange={setFiltroCategoria}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {CATEGORIAS_GASTOS.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Desde:</Label>
              <Input
                type="date"
                value={filtroFechaInicio}
                onChange={(e) => setFiltroFechaInicio(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Hasta:</Label>
              <Input
                type="date"
                value={filtroFechaFin}
                onChange={(e) => setFiltroFechaFin(e.target.value)}
                className="w-40"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setFiltroCategoria("");
                setFiltroFechaInicio("");
                setFiltroFechaFin("");
              }}
            >
              Limpiar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          {gastos.length} gasto(s) encontrado(s)
        </h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Nuevo Gasto
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingGasto ? "Editar Gasto" : "Nuevo Gasto"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripcion *</Label>
                <Input
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) =>
                    setFormData({ ...formData, descripcion: e.target.value })
                  }
                  placeholder="Descripcion del gasto"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="monto">Monto ($) *</Label>
                  <Input
                    id="monto"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.monto}
                    onChange={(e) =>
                      setFormData({ ...formData, monto: e.target.value })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fecha">Fecha *</Label>
                  <Input
                    id="fecha"
                    type="date"
                    value={formData.fecha}
                    onChange={(e) =>
                      setFormData({ ...formData, fecha: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="categoria">Categoria *</Label>
                <Select
                  value={formData.categoria}
                  onValueChange={(value) =>
                    setFormData({ ...formData, categoria: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIAS_GASTOS.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trabajador">Responsable (opcional)</Label>
                <Select
                  value={formData.trabajador_id}
                  onValueChange={(value) =>
                    setFormData({ ...formData, trabajador_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar trabajador" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin asignar</SelectItem>
                    {trabajadores.map((t) => (
                      <SelectItem key={t.id} value={t.id.toString()}>
                        {t.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notas">Notas</Label>
                <Textarea
                  id="notas"
                  value={formData.notas}
                  onChange={(e) =>
                    setFormData({ ...formData, notas: e.target.value })
                  }
                  placeholder="Notas adicionales"
                  rows={2}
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
                  {editingGasto ? "Actualizar" : "Guardar"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Gastos List */}
      {gastos.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wallet className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No hay gastos registrados</p>
            <Button className="mt-4" onClick={() => handleOpenDialog()}>
              <Plus className="w-4 h-4 mr-2" />
              Registrar Gasto
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-left py-3 px-4 text-sm font-medium">Fecha</th>
                    <th className="text-left py-3 px-4 text-sm font-medium">Descripcion</th>
                    <th className="text-left py-3 px-4 text-sm font-medium">Categoria</th>
                    <th className="text-left py-3 px-4 text-sm font-medium">Responsable</th>
                    <th className="text-right py-3 px-4 text-sm font-medium">Monto</th>
                    <th className="text-center py-3 px-4 text-sm font-medium">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {gastos.map((gasto) => (
                    <tr key={gasto.id} className="border-b border-border hover:bg-muted/50">
                      <td className="py-3 px-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {format(new Date(gasto.fecha), "dd MMM yyyy", { locale: es })}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium">
                        {gasto.descripcion}
                      </td>
                      <td className="py-3 px-4 text-sm">
                        <span className="px-2 py-1 bg-secondary rounded text-xs">
                          {gasto.categoria}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">
                        {gasto.trabajador_nombre || "-"}
                      </td>
                      <td className="py-3 px-4 text-sm text-right font-medium text-destructive">
                        ${gasto.monto.toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleOpenDialog(gasto)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteId(gasto.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar eliminacion</AlertDialogTitle>
            <AlertDialogDescription>
              Esta seguro de eliminar este gasto? Esta accion no se puede deshacer.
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
