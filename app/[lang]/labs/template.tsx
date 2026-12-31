import type { ReactNode } from "react";
import { LabSession } from "@/features/labs/lib/session";

export default function Template({ children }: { children: ReactNode }) {
  return <LabSession>{children}</LabSession>;
}
