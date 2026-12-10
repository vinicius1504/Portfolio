"use client";

import dynamic from "next/dynamic";
import type { Lang } from "@/content/types";

const World = dynamic(() => import("./World").then((m) => m.World), {
  ssr: false,
  loading: () => <div className="world-boot" />,
});

export function WorldLoader({ lang }: { lang: Lang }) {
  return <World lang={lang} />;
}
