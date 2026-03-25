import { Header } from "@/components/layout/header";
import { ProductosPage } from "@/components/productos/productos-page";

export default function Productos() {
  return (
    <div className="flex flex-col h-full">
      <Header title="Productos" />
      <div className="flex-1 p-6 overflow-auto">
        <ProductosPage />
      </div>
    </div>
  );
}
