"use client";

import { useEffect, useRef, useState } from "react";

/** Seção que aparece com um leve deslize quando entra na tela. */
export function Reveal({ className = "", ...props }: React.ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setVisivel(true);
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <section ref={ref} className={`${className} reveal ${visivel ? "in" : ""}`} {...props} />;
}
