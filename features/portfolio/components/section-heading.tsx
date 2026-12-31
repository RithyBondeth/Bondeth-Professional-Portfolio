import { GlyphHeading } from "@/shared/components/ui/glyph-mound-text";
import {
  SectionMascot,
  type MascotSection,
} from "@/shared/components/mascot/section-mascot";
import styles from "@/shared/components/mascot/mascot.module.css";

export function SectionHeading({
  children,
  section,
  className,
  id,
}: {
  children: string;
  section: MascotSection;
  className?: string;
  id?: string;
}) {
  return (
    <h2
      id={id}
      aria-label={children}
      className={`reveal-heading ${styles.sectionHeading} ${className ?? ""}`}
    >
      <SectionMascot section={section} label={children} />
      <GlyphHeading>{children}</GlyphHeading>
    </h2>
  );
}
