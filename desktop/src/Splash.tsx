/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "./logo";

/* Opening splash, the way a khata opens: the mark settles in, the name
   rises under it, a thin line fills, then the ledger is there.
   About a second and a half, then it gets out of the way. */
export function SplashGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"show" | "leaving" | "gone">("show");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? 350 : 1250;
    const leave = window.setTimeout(() => setPhase("leaving"), hold);
    const gone = window.setTimeout(() => setPhase("gone"), hold + 320);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(gone);
    };
  }, []);

  return (
    <>
      {children}
      {phase !== "gone" && (
        <div className={`rk-splash${phase === "leaving" ? " rk-splash-leaving" : ""}`} aria-hidden="true">
          <div className="rk-splash-mark">
            <Logo size={104} />
          </div>
          <div className="rk-splash-name">RozKhata</div>
          <div className="rk-splash-tagline">Roz ka hisaab, saaf nazar</div>
          <div className="rk-splash-line">
            <span />
          </div>
        </div>
      )}
    </>
  );
}
