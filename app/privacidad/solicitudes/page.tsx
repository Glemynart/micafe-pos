import { PublicPrivacyIntakePage } from "@/components/legal/public-privacy-intake-page";

export const metadata = {
  title: "Consultas y reclamos de privacidad | Dusema POS",
  robots: { index: false, follow: false },
};

export default function PrivacyRequestsPage() {
  return <PublicPrivacyIntakePage />;
}
