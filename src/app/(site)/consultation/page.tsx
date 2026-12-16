import { ConsultationForm, SuccessView } from "@/components/consultation/consultation-form";
import { getSession } from "@/lib/auth/session";

export const metadata = {
  title: "Free Master's evaluation",
  description:
    "Get a free evaluation for your Master's in Germany. Fill in a short form and a Parwaaz consultant will WhatsApp you within 24 hours.",
};

export default async function ConsultationPage({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const [session, params] = await Promise.all([
    getSession().catch(() => null),
    searchParams,
  ]);

  if (process.env.NODE_ENV === "development" && params.preview === "success") {
    return <><p className="px-4 pt-6 text-center text-sm text-muted-foreground">Preview only — no evaluation has been submitted.</p><SuccessView reference="PZ-PREVIEW" name="Ahsan" /></>;
  }

  return (
    <ConsultationForm
      initialName={session?.name && session.name !== session.email ? session.name : null}
      initialEmail={session?.email ?? null}
    />
  );
}
