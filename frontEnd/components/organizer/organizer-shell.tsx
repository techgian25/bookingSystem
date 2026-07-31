import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { OrganizerSidebar } from "./organizer-sidebar";

type OrganizerShellProps = {
  active: string;
  children: ReactNode;
};

export function OrganizerShell({ active, children }: OrganizerShellProps) {
  return (
    <>
      <SiteHeader />
      <main className="min-h-[calc(100vh-var(--header-height))] bg-[#f6f7fb]">
        <div className="mx-auto flex max-w-[1440px]">
          <OrganizerSidebar active={active} />
          <section className="min-w-0 flex-1 px-4 py-6 md:px-6 lg:px-8">{children}</section>
        </div>
      </main>
    </>
  );
}
