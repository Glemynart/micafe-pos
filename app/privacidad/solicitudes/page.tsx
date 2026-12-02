import { PublicPrivacyIntakePage } from "@/components/legal/public-privacy-intake-page";
import { isPublicPrivacyIntakeEnabled } from "@/lib/legal/public-privacy-intake-feature";
import { connection } from "next/server";

export const metadata = {
  title: "Consultas y reclamos de privacidad | Dusema POS",
  robots: { index: false, follow: false },
};

export default async function PrivacyRequestsPage() {
  // Read the server-side flag at request time so one App Hosting artifact can
  // remain closed in production and be explicitly enabled in a validated stage.
  await connection();

  if (!isPublicPrivacyIntakeEnabled()) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
        <section className="mx-auto max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Dusema POS · privacidad</p>
          <h1 className="text-2xl font-bold">Canal de solicitudes temporalmente no disponible</h1>
          <p className="leading-7 text-slate-700">
            Este formulario no está habilitado. No ingreses ni envíes datos personales aquí.
            Revisa la política de tratamiento y radica tu solicitud cuando Dusema confirme un canal activo.
          </p>
          <a className="font-semibold text-blue-700 underline" href="/privacidad">Consultar la política de tratamiento</a>
        </section>
      </main>
    );
  }

  return <PublicPrivacyIntakePage />;
}
