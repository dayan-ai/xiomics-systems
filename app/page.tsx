import type { Metadata } from "next";
import { About } from "@/components/about";
import { Contact } from "@/components/contact";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { Process } from "@/components/process";
import { ServicesExplorer } from "@/components/services-explorer";
import { Statement } from "@/components/statement";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/content";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...createMetadata({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    path: "/",
  }),
  title: { absolute: SITE_TITLE },
};

export default function Home() {
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <JsonLd data={websiteSchema()} />
      <Hero />
      <Statement />
      <ServicesExplorer />
      <Process />
      <About />
      <Contact />
    </>
  );
}
