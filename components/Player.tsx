"use client";

import { useCallback, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { TELAS } from "@/lib/telas";

// O enunciado deixa o [N] em aberto; confirme o valor com o professor.
const DURACAO_SEGUNDOS = 6;

export default function Player({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { usuario, tela } = useParams<{ usuario: string; tela: string }>();
  const registrou = useRef(false);

  const indice = TELAS.findIndex((t) => t === tela);
  const anterior = TELAS[indice - 1];
  const proxima = TELAS[indice + 1];

  const irPara = useCallback(
    (destino?: string) => {
      if (destino) router.push(`/${usuario}/${destino}`);
    },
    [router, usuario]
  );

  useEffect(() => {
    if (registrou.current) return;
    registrou.current = true;
    fetch(`/api/wrapped/${usuario}/view`, { method: "POST" }).catch(() => {});
  }, [usuario]);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === "ArrowRight") irPara(proxima);
      if (e.key === "ArrowLeft") irPara(anterior);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [irPara, proxima, anterior]);

  if (indice === -1) return <>{children}</>;

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-x-0 top-0 z-20 flex gap-1 p-3">
        {TELAS.map((t, i) => (
          <div key={t} className="h-1 flex-1 overflow-hidden rounded bg-zinc-300">
            {i < indice && <div className="h-full w-full bg-black" />}
            {i === indice && (
              <div
                key={tela}
                className="barra-progresso h-full bg-black"
                style={{ animationDuration: `${DURACAO_SEGUNDOS}s` }}
                onAnimationEnd={() => irPara(proxima)}
              />
            )}
          </div>
        ))}
      </div>

      <button
        aria-label="Tela anterior"
        className="fixed bottom-0 left-0 top-12 z-10 w-1/4 cursor-w-resize"
        onClick={() => irPara(anterior)}
      />
      <button
        aria-label="Próxima tela"
        className="fixed bottom-0 right-0 top-12 z-10 w-1/4 cursor-e-resize"
        onClick={() => irPara(proxima)}
      />

      {children}
    </div>
  );
}