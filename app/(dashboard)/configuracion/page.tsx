"use client";

import { Header } from "@/components/layout/header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { 
  Settings, 
  Moon, 
  Sun, 
  Database, 
  Download, 
  Upload,
  Shield,
  Bell
} from "lucide-react";
import { toast } from "sonner";

export default function Configuracion() {
  const { theme, setTheme } = useTheme();

  const exportarDatos = async () => {
    try {
      toast.info("Funcion de exportar datos en desarrollo");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al exportar datos");
    }
  };

  const importarDatos = async () => {
    try {
      toast.info("Funcion de importar datos en desarrollo");
    } catch (error) {
      console.error("Error:", error);
      toast.error("Error al importar datos");
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Header title="Configuracion" />
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-3xl space-y-6">
          {/* Apariencia */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sun className="w-5 h-5" />
                Apariencia
              </CardTitle>
              <CardDescription>
                Personaliza la apariencia de la aplicacion
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Tema Oscuro</Label>
                  <p className="text-sm text-muted-foreground">
                    Activa el modo oscuro para reducir la fatiga visual
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Sun className="w-4 h-4 text-muted-foreground" />
                  <Switch
                    checked={theme === "dark"}
                    onCheckedChange={(checked) =>
                      setTheme(checked ? "dark" : "light")
                    }
                  />
                  <Moon className="w-4 h-4 text-muted-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Base de Datos */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Base de Datos
              </CardTitle>
              <CardDescription>
                Gestiona la base de datos local SQLite
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Exportar Datos</Label>
                  <p className="text-sm text-muted-foreground">
                    Descarga una copia de seguridad de todos los datos
                  </p>
                </div>
                <Button variant="outline" onClick={exportarDatos}>
                  <Download className="w-4 h-4 mr-2" />
                  Exportar
                </Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Importar Datos</Label>
                  <p className="text-sm text-muted-foreground">
                    Restaura datos desde una copia de seguridad
                  </p>
                </div>
                <Button variant="outline" onClick={importarDatos}>
                  <Upload className="w-4 h-4 mr-2" />
                  Importar
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notificaciones */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notificaciones
              </CardTitle>
              <CardDescription>
                Configura las alertas del sistema
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Alerta de Stock Bajo</Label>
                  <p className="text-sm text-muted-foreground">
                    Notificar cuando un producto tenga stock bajo
                  </p>
                </div>
                <Switch defaultChecked />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Alerta de Vencimiento</Label>
                  <p className="text-sm text-muted-foreground">
                    Notificar cuando un producto este proximo a vencer
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>

          {/* Sistema */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Sistema
              </CardTitle>
              <CardDescription>
                Informacion del sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Version</span>
                  <span className="font-medium">1.0.0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base de Datos</span>
                  <span className="font-medium">SQLite (Local)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Framework</span>
                  <span className="font-medium">Next.js 16</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Seguridad */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Seguridad
              </CardTitle>
              <CardDescription>
                Opciones de seguridad (disponible en version futura)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Las opciones de autenticacion y control de acceso estaran disponibles en una proxima version.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
