import { Metadata } from "next";
import { CategoriasPage } from "@/components/categorias/categorias-page";

export const metadata: Metadata = {
  title: "Categorias | POS System",
  description: "Gestion de categorias de productos y trabajadores",
};

export default function Page() {
  return (
    <main className="flex-1 p-6 overflow-auto">
      <h1 className="text-2xl font-bold mb-6">Categorias</h1>
      <CategoriasPage />
    </main>
  );
}
