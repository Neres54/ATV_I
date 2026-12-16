import { Suspense } from "react";
import Player from "@/components/Player";

export default function TelaLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <Player>{children}</Player>
    </Suspense>
  );
}