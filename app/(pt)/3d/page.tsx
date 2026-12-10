import type { Metadata } from "next";
import { WorldLoader } from "@/components/world/WorldLoader";
import { worldText } from "@/content/world";

export const metadata: Metadata = {
  title: worldText.pt.metaTitle,
  description: worldText.pt.metaDescription,
  alternates: { canonical: "/3d", languages: { "pt-BR": "/3d", en: "/en/3d" } },
};

export default function Page() {
  return <WorldLoader lang="pt" />;
}
