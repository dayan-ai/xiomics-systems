import {
  COMPANY_DESCRIPTION,
  CONTACT_EMAIL,
  INSTAGRAM_URL,
  LEGAL_NAME,
  LINKEDIN_URL,
  SITE_NAME,
  SITE_URL,
  services,
  type FaqItem,
  type Service,
} from "@/lib/content";

// "Organization" rather than a LocalBusiness subtype: the company is remote-first with no public
// premises. The address states only the confirmed registration state and country.
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: LEGAL_NAME,
    url: SITE_URL,
    description: COMPANY_DESCRIPTION,
    email: CONTACT_EMAIL,
    logo: `${SITE_URL}/brand/logo-lockup.png`,
    image: `${SITE_URL}/brand/og-image.jpg`,
    address: {
      "@type": "PostalAddress",
      addressRegion: "TX",
      addressCountry: "US",
    },
    areaServed: "Worldwide",
    sameAs: [LINKEDIN_URL, INSTAGRAM_URL],
    knowsAbout: services.map((service) => service.title),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function serviceSchema(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${service.href}#service`,
    name: service.title,
    description: service.pageIntro,
    serviceType: service.title,
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: "Worldwide",
    url: `${SITE_URL}${service.href}`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: service.title,
      itemListElement: service.capabilities.map((capability) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: capability,
        },
      })),
    },
  };
}

export function faqSchema(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function breadcrumbSchema(
  items: readonly { label: string; href: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: `${SITE_URL}${item.href}`,
    })),
  };
}

export function itemListSchema(
  items: readonly { name: string; url: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: `${SITE_URL}${item.url}`,
    })),
  };
}
