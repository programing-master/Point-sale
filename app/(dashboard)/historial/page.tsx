import { Header } from "@/components/layout/header";
import { HistorialPage } from "@/components/historial/historial-page";

export default function Historial() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Historial de Ventas" />
      <div className="flex-1 p-6 overflow-auto">
        <HistorialPage />
      </div>
    </div>
  );
}
