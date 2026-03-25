import { Header } from "@/components/layout/header";
import { ProveedoresPage } from "@/components/proveedores/proveedores-page";

export default function Proveedores() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Proveedores" />
      <div className="flex-1 p-6 overflow-auto">
        <ProveedoresPage />
      </div>
    </div>
  );
}
