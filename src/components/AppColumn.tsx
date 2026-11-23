import type { ReactNode } from "react";

/** Phone-width column the app screens live in (centered on big screens). */
export function AppColumn({ children }: { children: ReactNode }) {
  return (
    <div className="app-bg relative mx-auto min-h-dvh w-full max-w-[480px] overflow-hidden shadow-2xl shadow-violet-900/30">
      {children}
    </div>
  );
}
