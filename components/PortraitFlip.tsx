"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Lang } from "@/content/types";
import { worldText } from "@/content/world";

/** Foto que, de tempos em tempos, vira e mostra uma prévia do modo 3D. */
export function PortraitFlip({ lang, photo }: { lang: Lang; photo: string }) {
  const [flipped, setFlipped] = useState(false);
  const paused = useRef(false);
  const router = useRouter();
  const t = worldText[lang];
  const href = lang === "pt" ? "/3d" : "/en/3d";

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = (show: boolean, delay: number) => {
      timer = setTimeout(() => {
        if (paused.current || document.hidden) return loop(show, 1500);
        setFlipped(show);
        loop(!show, show ? 3400 : 9000);
      }, delay);
    };
    loop(true, 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`flip${flipped ? " flipped" : ""}`}
      onPointerEnter={() => (paused.current = true)}
      onPointerLeave={() => (paused.current = false)}
    >
      <div className="flip-inner">
        <div className="flip-face">
          <Image src={photo} alt="" width={420} height={420} priority />
        </div>
        <button
          type="button"
          className="flip-face flip-back"
          tabIndex={-1}
          onClick={() => router.push(href)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/3d-preview.webp" alt="" loading="lazy" />
          <span>✦ {t.flipCta}</span>
        </button>
      </div>
    </div>
  );
}
