export const BOOKING_URL = "https://topmate.io/muhammad_dayan/2397800";

export const CONTACT_EMAIL = "contact@xiomics.systems";

export const LINKEDIN_URL = "https://www.linkedin.com/company/xiomics-systems/";

export const INSTAGRAM_URL = "https://www.instagram.com/xiomics.systems/";

export const SITE_URL = "https://www.xiomics.systems";

export const SITE_NAME = "Xiomics Systems";

export const SITE_TITLE = "Xiomics Systems — AI Automation, Agentic AI & Integration Engineering";

export const SITE_DESCRIPTION =
  "Xiomics Systems designs and builds AI voice agents, workflow automation, custom AI agents, digital foundations for small businesses, data dashboards and AI and API integrations for businesses internationally.";

export const COMPANY_DESCRIPTION =
  "AI automation, agentic AI systems, digital transformation, data intelligence and integration engineering, built around how your business already works.";

// Confirmed company identity. Do not add a city, street address or registration number without records.
export const LEGAL_NAME = "Xiomics Systems LLC";

export const REGISTERED_JURISDICTION = "Texas, USA";

export const OPERATING_MODEL = "Remote-first, serving businesses internationally";

export const DELIVERY_SUMMARY = "Remote-first, international";

export const LEGAL_NOTE = `${LEGAL_NAME} is registered in ${REGISTERED_JURISDICTION}.`;

export const navLinks = [
  { label: "Services", href: "/services/" },
  { label: "How we work", href: "/how-we-work/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const footerExplore = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services/" },
  { label: "How we work", href: "/how-we-work/" },
  { label: "Work", href: "/work/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const socialLinks = [
  { label: "LinkedIn", href: LINKEDIN_URL },
  { label: "Instagram", href: INSTAGRAM_URL },
] as const;

export const legalLinks = [
  { label: "Privacy Policy", href: "/privacy/" },
  { label: "Terms of Service", href: "/terms/" },
] as const;

export const heroFacts = [
  { label: "Free", value: "Discovery call, no obligation" },
  { label: "Custom", value: "Built around your business" },
  { label: "Remote-first", value: "Serving businesses internationally" },
  { label: "Optional", value: "Ongoing support, available separately" },
] as const;

export const supportingServices = [
  "Automation audits",
  "Workflow optimization",
  "Technical documentation and handover",
  "Ongoing maintenance (optional)",
] as const;

export type ServiceId =
  | "voice"
  | "workflows"
  | "agents"
  | "small-business"
  | "data"
  | "integrations";

export type ServiceVisualId =
  | "voice"
  | "workflow"
  | "agents"
  | "small-business"
  | "data"
  | "integration";

export type DemoStep = {
  title: string;
  detail: string;
  sources?: readonly number[];
  destinations?: readonly number[];
};

export type FaqItem = {
  question: string;
  answer: string;
};

export type Service = {
  id: ServiceId;
  slug: string;
  href: string;
  index: string;
  tabLabel: string;
  title: string;
  kicker: string;
  description: string;
  pageIntro: string;
  highlights: readonly string[];
  capabilities: readonly string[];
  problems: readonly string[];
  deliverables: readonly string[];
  useCases: readonly string[];
  faqs: readonly FaqItem[];
  visual: ServiceVisualId;
  sources: readonly number[];
  destinations: readonly number[];
  demoSteps: readonly DemoStep[];
  related: readonly ServiceId[];
};

export const sourceLabels = [
  "Calls",
  "Messages",
  "Web enquiries",
  "Documents",
] as const;

export const destinationLabels = [
  "CRM",
  "Calendar",
  "Team assistant",
  "Dashboard",
] as const;

export const services: readonly Service[] = [
  {
    id: "voice",
    slug: "ai-voice-agents",
    href: "/services/ai-voice-agents/",
    index: "01",
    tabLabel: "Voice",
    title: "AI Voice Agents",
    kicker: "Calls & enquiries",
    description:
      "Handle incoming calls, answer common enquiries, qualify leads, and route conversations according to your business requirements.",
    pageIntro:
      "A voice agent can answer routine calls, capture the reason for the call, qualify the enquiry and hand over a clear next step. It is designed around your scripts, opening hours and escalation rules.",
    highlights: [
      "Inbound AI calling agents",
      "Lead qualification",
      "Appointment scheduling and booking",
      "Call routing and after-hours support",
    ],
    capabilities: [
      "Inbound AI calling agents",
      "Outbound calling agents",
      "AI receptionists",
      "Customer support voice agents",
      "Lead qualification",
      "Appointment scheduling and booking",
      "Automated follow-ups",
      "Call routing and after-hours support",
    ],
    problems: [
      "Calls arrive when the team is already busy or closed.",
      "Reception spends time repeating the same qualifying questions.",
      "Important details are lost between the call and the follow-up.",
    ],
    deliverables: [
      "A call flow mapped to your common enquiries and escalation rules.",
      "A configured voice agent with approved language and guardrails.",
      "Call summaries, qualification fields and routing to the right next step.",
      "A test plan covering common, edge-case and handover conversations.",
    ],
    useCases: [
      "After-hours enquiry handling",
      "Appointment booking and rescheduling",
      "Lead qualification for service businesses",
      "First-line customer support",
      "Call routing to the right team member",
    ],
    faqs: [
      {
        question: "Can the agent hand calls to a person?",
        answer:
          "Yes. Handover rules can be based on the caller's request, the topic, your opening hours or a defined escalation condition. The exact behaviour is agreed during scoping.",
      },
      {
        question: "Does it replace the whole reception team?",
        answer:
          "No. The usual starting point is a focused set of routine calls, with clear boundaries and human handover where judgement is needed.",
      },
      {
        question: "Which telephony tools can it work with?",
        answer:
          "The right setup depends on your current phone system and the tools you already use. We review the available integration options before recommending an approach.",
      },
    ],
    visual: "voice",
    sources: [0],
    destinations: [1, 0],
    demoSteps: [
      {
        title: "Call arrives",
        detail: "An inbound call reaches the voice agent outside office hours.",
        sources: [0],
      },
      {
        title: "Agent answers",
        detail: "The agent greets the caller and explains what it can help with.",
        sources: [0],
      },
      {
        title: "Intent captured",
        detail: "Qualifying questions capture the caller's goal and urgency.",
        sources: [0],
      },
      {
        title: "Calendar checked",
        detail: "The agent checks availability against the booking calendar.",
        sources: [0],
        destinations: [1],
      },
      {
        title: "Appointment booked",
        detail: "A suitable time is confirmed and the call is routed.",
        sources: [0],
        destinations: [1, 0],
      },
      {
        title: "Summary delivered",
        detail: "A short summary and next step are sent to the team.",
        sources: [0],
        destinations: [0, 2],
      },
    ],
    related: ["workflows", "small-business"],
  },
  {
    id: "workflows",
    slug: "ai-business-workflow-automation",
    href: "/services/ai-business-workflow-automation/",
    index: "02",
    tabLabel: "Workflows",
    title: "AI & Business Workflow Automation",
    kicker: "Repetitive tasks",
    description:
      "Custom workflows built around your existing tools and processes. Automate repetitive tasks so routine business operations require less manual effort.",
    pageIntro:
      "Workflow automation connects the steps that already happen in your business: an enquiry arrives, information is checked, a record is updated, someone is notified and a follow-up is scheduled. The goal is a reliable handoff, not another disconnected tool.",
    highlights: [
      "CRM automation and integrations",
      "Email and WhatsApp workflows",
      "Document and data processing",
      "Reporting and operational automation",
    ],
    capabilities: [
      "Sales and lead management automation",
      "CRM automation and integrations",
      "Email and WhatsApp workflows",
      "Lead capture and qualification",
      "Customer onboarding",
      "Customer support workflows",
      "Document and data processing",
      "Reporting and operational automation",
      "Cross-platform workflow automation",
      "Repetitive administrative task automation",
    ],
    problems: [
      "Enquiries arrive in different places and need manual copying.",
      "Follow-ups depend on someone remembering to send them.",
      "Teams repeat the same status updates across several tools.",
    ],
    deliverables: [
      "A mapped workflow with clear triggers, decisions and owners.",
      "Connections between the tools you already use where supported.",
      "Validation, error handling and a visible record of each run.",
      "A documented process so the workflow can be maintained.",
    ],
    useCases: [
      "Lead capture and qualification",
      "Customer onboarding",
      "CRM updates and team notifications",
      "Email and WhatsApp follow-ups",
      "Document and data processing",
      "Recurring operational reporting",
    ],
    faqs: [
      {
        question: "Do we need to replace our current tools?",
        answer:
          "The first aim is to work with the tools you already use. If a connection is not practical, we explain the limitation and discuss the smallest sensible alternative.",
      },
      {
        question: "How do you handle failures?",
        answer:
          "Workflows should make failures visible. We include validation, retries where appropriate, and a clear place for the team to review exceptions.",
      },
      {
        question: "What if our tools need a custom integration?",
        answer:
          "Workflow automation uses the connections your tools already offer. When a workflow needs custom API, webhook or AI model integration work, that is scoped under AI Integration & API Engineering, and the two can be planned together.",
      },
    ],
    visual: "workflow",
    sources: [1, 2, 3],
    destinations: [0, 3],
    demoSteps: [
      {
        title: "Enquiry received",
        detail: "A message or form submission enters the workflow.",
        sources: [2, 1],
      },
      {
        title: "AI triage",
        detail: "The enquiry is classified and checked for missing information.",
        sources: [2, 1, 3],
      },
      {
        title: "CRM updated",
        detail: "The record is created or updated with the right fields.",
        sources: [2, 1, 3],
        destinations: [0],
      },
      {
        title: "Team notified",
        detail: "The right person receives a clear summary and next action.",
        sources: [2, 1],
        destinations: [2],
      },
      {
        title: "Follow-up scheduled",
        detail: "A follow-up is queued with the agreed timing and channel.",
        sources: [1, 2],
        destinations: [0, 1],
      },
      {
        title: "Dashboard updated",
        detail: "The workflow records the outcome for operational reporting.",
        sources: [3],
        destinations: [3],
      },
    ],
    related: ["integrations", "agents"],
  },
  {
    id: "agents",
    slug: "custom-ai-agents-assistants",
    href: "/services/custom-ai-agents-assistants/",
    index: "03",
    tabLabel: "Agents",
    title: "Custom AI Agents & Assistants",
    kicker: "Documents & knowledge",
    description:
      "AI assistants and agents that work with your documents, knowledge and research tasks.",
    pageIntro:
      "A custom assistant can help a team find an answer, extract information from a document or work through a defined research task. The useful version is grounded in approved sources, clear instructions and a review step where accuracy matters.",
    highlights: [
      "Business knowledge assistants",
      "Document Q&A systems",
      "Intelligent document extraction",
      "Multi-step AI workflows",
    ],
    capabilities: [
      "AI research agents",
      "Business knowledge assistants",
      "Internal AI assistants",
      "Document Q&A systems",
      "Intelligent document extraction",
      "Multi-step AI workflows",
      "Research and information processing agents",
    ],
    problems: [
      "Knowledge is spread across documents, inboxes and shared drives.",
      "Teams repeat the same research and extraction work.",
      "Generic AI answers are difficult to verify against source material.",
    ],
    deliverables: [
      "A defined source set and permission model for the assistant.",
      "Instructions, retrieval and response formats suited to the task.",
      "Source references and a review path for sensitive answers.",
      "An evaluation set covering common questions and edge cases.",
    ],
    useCases: [
      "Internal knowledge assistants",
      "Document question answering",
      "Information extraction from forms and files",
      "Research and information processing",
      "Multi-step internal workflows",
    ],
    faqs: [
      {
        question: "Can the assistant cite its sources?",
        answer:
          "Where the source material allows it, responses can include references so the team can check the answer. The exact format is part of the build.",
      },
      {
        question: "What documents can it use?",
        answer:
          "The source set is agreed during scoping. The practical answer depends on document formats, access rules and the quality of the material.",
      },
      {
        question: "Does it learn automatically from everything?",
        answer:
          "No. A useful assistant works from a defined source set. Changes to that set should be deliberate and reviewable.",
      },
    ],
    visual: "agents",
    sources: [3, 1],
    destinations: [2],
    demoSteps: [
      {
        title: "Question received",
        detail: "A team member asks a question in plain language.",
        sources: [1],
      },
      {
        title: "Sources retrieved",
        detail: "The assistant searches the approved document set.",
        sources: [3, 1],
      },
      {
        title: "Passages extracted",
        detail: "Relevant passages are isolated from the source material.",
        sources: [3],
      },
      {
        title: "Answer drafted",
        detail: "A response is drafted using the retrieved context.",
        sources: [3],
        destinations: [2],
      },
      {
        title: "Sources cited",
        detail: "The answer includes references for the team to verify.",
        sources: [3],
        destinations: [2],
      },
      {
        title: "Team reviews",
        detail: "A person reviews the answer before it is used externally.",
        sources: [3],
        destinations: [2, 0],
      },
    ],
    related: ["workflows", "data"],
  },
  {
    id: "small-business",
    slug: "small-business-digital-transformation",
    href: "/services/small-business-digital-transformation/",
    index: "04",
    tabLabel: "Small business",
    title: "Small Business Digital Transformation",
    kicker: "Online presence",
    description:
      "Helping traditional and small businesses set up or improve their online presence and day-to-day digital tools.",
    pageIntro:
      "For many small businesses, the first useful step is a clear online presence connected to the way enquiries are handled. That can mean a focused website, a booking path, a business profile and a simple record of every lead.",
    highlights: [
      "Business websites and landing pages",
      "Booking and appointment systems",
      "WhatsApp Business integration",
      "Basic CRM and lead tracking",
    ],
    capabilities: [
      "Business websites and landing pages",
      "Online catalogs and digital storefront foundations",
      "Booking and appointment systems",
      "Lead capture forms",
      "WhatsApp Business integration",
      "Google Business Profile setup and optimization",
      "Basic CRM and lead tracking",
      "Online customer enquiry systems",
      "Digital business process improvements",
    ],
    problems: [
      "The business is difficult to find or understand online.",
      "Enquiries arrive through personal messages and get lost.",
      "Booking, reminders and follow-ups are handled manually.",
    ],
    deliverables: [
      "A clear website or landing page focused on the next action.",
      "A booking or enquiry path connected to the right destination.",
      "A simple lead record so enquiries are not lost.",
      "Practical handover notes for the team who will run it.",
    ],
    useCases: [
      "Service business websites",
      "Booking and appointment flows",
      "Lead capture and enquiry tracking",
      "WhatsApp Business enquiries",
      "Google Business Profile improvements",
    ],
    faqs: [
      {
        question: "Do I need a large website?",
        answer:
          "No. A focused site that explains the service and makes the next step obvious is often more useful than a large site with no clear path.",
      },
      {
        question: "Can it connect to WhatsApp?",
        answer:
          "WhatsApp Business integration is part of this service where it fits the business and the available tools. The exact setup is reviewed during scoping.",
      },
      {
        question: "Can you work with an existing website?",
        answer:
          "Yes. We first review what is already there and keep what works. A rebuild is only recommended when it is the practical option.",
      },
    ],
    visual: "small-business",
    sources: [2, 1],
    destinations: [1, 0],
    demoSteps: [
      {
        title: "Visitor arrives",
        detail: "A potential customer lands on the business website.",
        sources: [2],
      },
      {
        title: "Service enquiry",
        detail: "The visitor chooses a service and shares the basics.",
        sources: [2, 1],
      },
      {
        title: "Booking request",
        detail: "The enquiry becomes a booking request with a chosen time.",
        sources: [2, 1],
        destinations: [1],
      },
      {
        title: "Confirmation sent",
        detail: "The customer receives a clear confirmation.",
        sources: [1],
        destinations: [1, 0],
      },
      {
        title: "Reminder scheduled",
        detail: "A reminder is queued for the customer and the team.",
        sources: [1],
        destinations: [1, 2],
      },
      {
        title: "Lead tracked",
        detail: "The enquiry is recorded so follow-up is not missed.",
        sources: [2, 1],
        destinations: [0, 3],
      },
    ],
    related: ["voice", "workflows"],
  },
  {
    id: "data",
    slug: "data-analytics-business-intelligence",
    href: "/services/data-analytics-business-intelligence/",
    index: "05",
    tabLabel: "Data & BI",
    title: "Data Analytics & Business Intelligence",
    kicker: "Dashboards & reports",
    description:
      "Turning business data into clear dashboards and reports you can act on.",
    pageIntro:
      "A useful dashboard answers a small number of operational questions consistently. We start with the decisions you need to make, then work backwards to the data, definitions and reporting rhythm.",
    highlights: [
      "Custom dashboards",
      "KPI reporting",
      "Automated business reports",
      "Data-driven insights",
    ],
    capabilities: [
      "Data cleaning and processing",
      "Custom dashboards",
      "KPI reporting",
      "Automated business reports",
      "Data-driven insights",
      "Business intelligence workflows",
    ],
    problems: [
      "Reporting takes time and produces different answers each month.",
      "Data sits in several tools with no shared definitions.",
      "Dashboards show activity but do not support a decision.",
    ],
    deliverables: [
      "A small set of agreed questions and metric definitions.",
      "A cleaned and documented data path from source to dashboard.",
      "A dashboard or report designed around the decisions it supports.",
      "A refresh and review routine the team can maintain.",
    ],
    useCases: [
      "Operational KPI dashboards",
      "Automated weekly or monthly reports",
      "Lead and sales pipeline visibility",
      "Service delivery and workload reporting",
      "Data cleaning and preparation",
    ],
    faqs: [
      {
        question: "Which tools do you build dashboards in?",
        answer:
          "The tool should fit the data and the team. We review the existing stack and recommend a practical option rather than forcing a particular platform.",
      },
      {
        question: "Can you work with messy data?",
        answer:
          "Yes. Cleaning and processing is part of the service. The first step is understanding the source and agreeing how each metric is defined.",
      },
      {
        question: "Will the dashboard update automatically?",
        answer:
          "Where the source tools allow it, refreshes can be scheduled. The exact refresh cadence is agreed during scoping.",
      },
    ],
    visual: "data",
    sources: [3, 2],
    destinations: [3],
    demoSteps: [
      {
        title: "Sources connected",
        detail: "The relevant business systems are identified and connected.",
        sources: [3, 2],
      },
      {
        title: "Data cleaned",
        detail: "Missing values and inconsistent fields are handled.",
        sources: [3, 2],
      },
      {
        title: "Metrics calculated",
        detail: "Agreed definitions are applied to produce the KPIs.",
        sources: [3],
        destinations: [3],
      },
      {
        title: "Dashboard updated",
        detail: "The current view is refreshed for the team.",
        sources: [3],
        destinations: [3],
      },
      {
        title: "Insight flagged",
        detail: "A change worth reviewing is highlighted in context.",
        sources: [3],
        destinations: [3, 2],
      },
      {
        title: "Report shared",
        detail: "A scheduled summary is prepared for the next review.",
        sources: [3],
        destinations: [3, 2],
      },
    ],
    related: ["workflows", "agents"],
  },
  {
    id: "integrations",
    slug: "ai-integration-api-engineering",
    href: "/services/ai-integration-api-engineering/",
    index: "06",
    tabLabel: "Integrations",
    title: "AI Integration & API Engineering",
    kicker: "APIs & system connections",
    description:
      "We connect AI models, business applications, APIs and data systems through reliable, maintainable integration architectures.",
    pageIntro:
      "Many systems fail at the joins: an API changes, a webhook is missed, a model times out or two tools disagree about the same record. This service designs and builds the integration layer itself, with authenticated connections, data synchronization, model calls and the error handling around them, so the systems your business depends on keep working together.",
    highlights: [
      "REST API and webhook integrations",
      "LLM integration",
      "System-to-system data synchronization",
      "Error handling, retries and fallbacks",
    ],
    capabilities: [
      "REST API and webhook integrations",
      "LLM integration",
      "API orchestration",
      "Authentication and authorization integration",
      "System-to-system data synchronization",
      "Custom integration workflows",
      "Error handling, retries and fallback strategies",
      "Integration monitoring and reliability engineering",
    ],
    problems: [
      "Tools that should share data depend on exports, copy and paste or fragile one-off scripts.",
      "An integration fails quietly, and nobody notices until a customer or a report is affected.",
      "Adding an AI model to an existing product raises questions about credentials, cost, latency and what happens when the model is unavailable.",
    ],
    deliverables: [
      "An integration design covering data flow, authentication, ownership and failure modes.",
      "Implemented API, webhook or model connections with validation at each boundary.",
      "Agreed retry, timeout and fallback behaviour for each external dependency.",
      "Logging, alerts and documentation so the integration can be monitored and maintained.",
    ],
    useCases: [
      "Connecting a CRM, booking tool or online store to internal systems",
      "Adding an LLM to an existing application behind a server-side API",
      "Syncing records between systems with no native integration",
      "Receiving and processing webhooks reliably",
      "Replacing manual exports with scheduled synchronization",
    ],
    faqs: [
      {
        question: "How is this different from workflow automation?",
        answer:
          "Workflow automation focuses on the business process: the steps, handoffs and notifications. Integration engineering focuses on the technical connection between systems: APIs, authentication, data mapping and failure handling. Many projects need both, and we scope them together where that is simpler.",
      },
      {
        question: "Where are API keys and credentials kept?",
        answer:
          "On the server side or in the platform's own secret storage, never in browser code. The exact approach depends on the systems involved and is agreed during scoping.",
      },
      {
        question: "What happens when a model or an API is unavailable?",
        answer:
          "Each dependency gets an agreed behaviour: retry, queue the work, fall back to a simpler path or alert a person. The aim is for failures to be visible and recoverable rather than silent.",
      },
      {
        question: "Can you work with an API that has limited documentation?",
        answer:
          "Often, but it takes longer to verify. We review what documentation exists, test access in a safe environment and confirm what is reliably supported before committing to a design.",
      },
    ],
    visual: "integration",
    sources: [2, 3],
    destinations: [0, 3],
    demoSteps: [
      {
        title: "Webhook received",
        detail: "An event arrives from a connected business application.",
        sources: [2],
      },
      {
        title: "Payload validated",
        detail: "The request is checked against the expected schema before anything else runs.",
        sources: [2],
      },
      {
        title: "Access authorized",
        detail: "The call is authorized with credentials held on the server, not in the browser.",
        sources: [2, 3],
      },
      {
        title: "Model called",
        detail: "An AI model classifies the request through a private server-side call.",
        sources: [2, 3],
      },
      {
        title: "Retry on failure",
        detail: "A temporary error is retried; a persistent one takes the agreed fallback path.",
        sources: [3],
        destinations: [0],
      },
      {
        title: "Systems in sync",
        detail: "Records are updated in each system and the run is logged for monitoring.",
        sources: [3],
        destinations: [0, 3],
      },
    ],
    related: ["workflows", "agents"],
  },
] as const;

const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// Spelled-out service count for copy, derived from the data so it cannot drift from the catalogue.
export const serviceCountWord: string = numberWords[services.length] ?? String(services.length);

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export const processSteps = [
  {
    number: "01",
    title: "Free discovery call",
    description:
      "Talk through your business, your goals and your current tools. We look at where repetitive work could be automated and agree practical next steps — no obligation.",
  },
  {
    number: "02",
    title: "Focused first deployment",
    description:
      "Clear project scope, agreed milestones and defined deliverables. We agree goals up front — such as time saved, faster responses or more enquiries — and review progress against them.",
  },
  {
    number: "03",
    title: "Custom-built solution",
    description:
      "Every solution is designed around your business model, your existing tools and your goals. The smallest useful system comes first.",
  },
  {
    number: "04",
    title: "Optional ongoing support",
    description:
      "Maintenance, monitoring and system improvements are optional ongoing support services, available separately and not automatically included in every project.",
  },
] as const;

export const engagementPrinciples = [
  {
    title: "Start with the workflow",
    copy: "We map what happens today before recommending a tool. The process should be understood before it is automated.",
  },
  {
    title: "Build the smallest useful system",
    copy: "A focused first deployment is easier to test, easier to explain and easier to improve than a large platform with no clear owner.",
  },
  {
    title: "Keep people in the loop",
    copy: "Automation should make handoffs clearer. Where judgement or risk matters, a person stays in the review path.",
  },
  {
    title: "Measure against the original goal",
    copy: "The goal might be time saved, faster responses or fewer missed enquiries. We agree what success means before building.",
  },
] as const;

export const contactPoints = [
  "Your business, goals and current tools",
  "Repetitive work that could be automated",
  "Systems, APIs or AI models that need to work together",
  "Website, booking or online presence needs",
  "Practical next steps — no obligation",
] as const;

export const contactPreparation = [
  "A short description of the workflow you want to improve.",
  "The tools your team already uses day to day.",
  "What a good outcome would look like.",
  "Any constraints on timing, access or review.",
] as const;

export const serviceSlugs = services.map((service) => service.slug);

export function getService(slug: string) {
  return services.find((service) => service.slug === slug);
}

export function getServiceById(id: ServiceId) {
  return services.find((service) => service.id === id);
}
