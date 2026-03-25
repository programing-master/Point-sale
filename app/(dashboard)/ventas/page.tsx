import { Header } from "@/components/layout/header";
import { VentasPage } from "@/components/ventas/ventas-page";

export default function Ventas() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Punto de Venta" />
      <div className="flex-1 p-6 overflow-auto">
        <VentasPage />
      </div>
    </div>
  );
}
