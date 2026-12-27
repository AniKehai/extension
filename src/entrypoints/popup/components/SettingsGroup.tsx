import { SectionLabel } from "@/ui/components/SectionLabel";
import type { ExtensionStatus } from "@/ui/hooks/useExtensionStatus";

export interface SectionProps {
    status: ExtensionStatus;
}

interface GroupProps {
    title: string;
    children: React.ReactNode;
}

export function Group({ title, children }: GroupProps) {
    return (
        <section className="flex flex-col gap-2">
            <SectionLabel>{title}</SectionLabel>
            {children}
        </section>
    );
}
