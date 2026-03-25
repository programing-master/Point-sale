import { Metadata } from "next";
import { GastosPage } from "@/components/gastos/gastos-page";

export const metadata: Metadata = {
  title: "Gastos | POS System",
  description: "Gestion de gastos del negocio",
};

export default function Page() {
  return (
    <main className="flex-1 p-6 overflow-auto">
      <h1 className="text-2xl font-bold mb-6">Gastos</h1>
      <GastosPage />
    </main>
  );
}
