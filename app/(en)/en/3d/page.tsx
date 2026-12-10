import type { Metadata } from "next";
import { WorldLoader } from "@/components/world/WorldLoader";
import { worldText } from "@/content/world";

export const metadata: Metadata = {
  title: worldText.en.metaTitle,
  description: worldText.en.metaDescription,
  alternates: { canonical: "/en/3d", languages: { "pt-BR": "/3d", en: "/en/3d" } },
};

export default function Page() {
  return <WorldLoader lang="en" />;
}
