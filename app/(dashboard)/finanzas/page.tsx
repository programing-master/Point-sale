import { Metadata } from "next";
import { FinanzasPage } from "@/components/finanzas/finanzas-page";

export const metadata: Metadata = {
  title: "Finanzas | POS System",
  description: "Analisis financiero y contabilidad del negocio",
};

export default function Page() {
  return (
    <main className="flex-1 p-6 overflow-auto">
      <h1 className="text-2xl font-bold mb-6">Finanzas y Contabilidad</h1>
      <FinanzasPage />
    </main>
  );
}
