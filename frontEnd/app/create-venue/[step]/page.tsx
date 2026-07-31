import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { VenueWizard } from "@/components/create-venue/venue-wizard";
import { wizardSteps } from "@/data/venue-data";

type CreateVenueStepPageProps = {
  params: Promise<{
    step: string;
  }>;
};

export const metadata: Metadata = {
  title: "Create Venue",
  description: "Add basic information, sports pricing, amenities, verification, terms, and preview details for a new sports venue.",
};

export function generateStaticParams() {
  return wizardSteps.map((step) => ({
    step: step.id,
  }));
}

export default async function CreateVenueStepPage({ params }: CreateVenueStepPageProps) {
  const { step } = await params;
  const currentStep = wizardSteps.find((item) => item.id === step);

  if (!currentStep) {
    notFound();
  }

  return (
    <>
      <SiteHeader />
      <VenueWizard initialStepId={currentStep.id} />
    </>
  );
}
 