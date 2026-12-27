import { SectionLabel } from "@/ui/components/SectionLabel";
import type { ExtensionStatus } from "@/ui/hooks/useExtensionStatus";

export interface SectionProps {
    status: ExtensionStatus;
}
export function Group({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>{title}</SectionLabel>
            {children}
        </section>
    );
}
