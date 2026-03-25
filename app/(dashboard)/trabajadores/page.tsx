import { Header } from "@/components/layout/header";
import { TrabajadoresPage } from "@/components/trabajadores/trabajadores-page";

export default function Trabajadores() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Trabajadores" />
      <div className="flex-1 p-6 overflow-auto">
        <TrabajadoresPage />
      </div>
    </div>
  );
}
