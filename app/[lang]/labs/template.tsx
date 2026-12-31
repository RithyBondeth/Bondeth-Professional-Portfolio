import { connection } from "next/server";
import type { ReactNode } from "react";
import { LabSession } from "@/features/labs/lib/session";
import { primaryModel, modelRates } from "@/features/labs/server/provider";

export default async function Template({ children }: { children: ReactNode }) {
  await connection();
  const rates = modelRates(primaryModel());
  return (
    <LabSession
      rates={
        Object.values(rates).every((n) => Number.isFinite(n) && n >= 0)
          ? rates
          : null
      }
    >
      {children}
    </LabSession>
  );
}
