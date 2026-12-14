// Concise editorial summaries of the supplied conditional content draft.
// Practitioner approval remains required before publication.
export type Service = {
  slug: string;
  title: string;
  intro: string;
  description: string;
  searchTitle?: string;
  searchDescription: string;
  group: "traffic" | "practice";
  sections: { title: string; items: string[] }[];
};

export const services: Service[] = [
  {
    slug: "speeding-tickets",
    searchTitle: "Speeding Ticket Paralegal in Ontario",
    searchDescription:
      "Get help with an Ontario speeding ticket. See which details to check, what to have ready and how to arrange a consultation in Scarborough.",
    title: "Speeding tickets",
    intro: "Review the alleged speed, road and notice.",
    description:
      "The speed recorded, applicable limit and available evidence help frame a review of the allegation.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Alleged speed and speed limit",
          "Location and date",
          "Ticket or summons and next deadline",
        ],
      },
    ],
  },
  {
    slug: "careless-driving",
    searchDescription:
      "Facing a careless driving charge in Ontario? Learn what to bring to your first discussion, including any collision records and upcoming court dates.",
    title: "Careless driving",
    intro: "Understand the allegation and the circumstances.",
    description:
      "A review starts with the driving alleged, the surrounding circumstances and the available records.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Exact charge wording",
          "Collision or officer records, if available",
          "Court dates and notices",
        ],
      },
    ],
  },
  {
    slug: "distracted-driving",
    searchDescription:
      "Ask about an Ontario distracted driving ticket involving a handheld device or display screen. Find out which details to have ready.",
    title: "Distracted driving & display screens",
    intro: "Clarify the device or screen allegation.",
    description:
      "The type of device, its use and the wording of the charge matter to an individual assessment.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Device or screen described",
          "Circumstances recorded on the notice",
          "Relevant dates and documents",
        ],
      },
    ],
  },
  {
    slug: "red-light-tickets",
    searchDescription:
      "Received a red light ticket or camera notice in Ontario? Find out what to check on the document before contacting FairAnchor.",
    title: "Red lights & traffic signals",
    intro: "Identify the type of notice you received.",
    description:
      "A camera notice and a charge issued personally to a driver require different questions. Start with the document itself.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Camera notice or officer-issued ticket",
          "Location and signal involved",
          "Response or appearance date",
        ],
      },
    ],
  },
  {
    slug: "suspended-licence",
    searchDescription:
      "Discuss a driving while suspended charge in Ontario. Find out which suspension letters, dates and licence records to bring.",
    title: "Driving while suspended",
    intro: "Review the licence history and notices.",
    description:
      "A review considers the suspension alleged, the notices received and the dates involved.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Suspension notices",
          "Licence history and correspondence",
          "Ticket or summons",
        ],
      },
    ],
  },
  {
    slug: "stunt-driving",
    searchDescription:
      "Get help understanding a stunt driving or racing charge in Ontario. See which roadside notices and upcoming dates to have ready.",
    title: "Stunt driving & racing",
    intro: "Make sense of the charge and next steps.",
    description:
      "The alleged conduct, documents and scheduled dates are the starting point for assessing the matter.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Exact allegation",
          "Roadside notices and related documents",
          "Upcoming court dates",
        ],
      },
    ],
  },
  {
    slug: "insurance-hta",
    searchDescription:
      "Review the wording of an Ontario auto insurance charge, including whether it concerns missing proof of insurance or an uninsured vehicle.",
    title: "Driving without automobile insurance",
    intro: "Distinguish an insurance charge from missing proof.",
    description:
      "An allegation involving an uninsured vehicle is different from failing to carry or produce an insurance card. The exact charge needs review.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Charge wording",
          "Policy and coverage dates",
          "Insurance correspondence",
        ],
      },
    ],
  },
  {
    slug: "driving-without-licence",
    searchDescription:
      "Learn what to have ready for a driving without a licence inquiry in Ontario, including vehicle class, licence history and the notice you received.",
    title: "Driving without a licence",
    intro: "Check the licence class and allegation.",
    description:
      "The vehicle class, licence held and relevant dates help clarify the issue. An expired licence and a suspended licence are different circumstances.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Licence class and history",
          "Vehicle class",
          "Ticket or summons",
        ],
      },
    ],
  },
  {
    slug: "zero-blood-alcohol",
    searchTitle: "Zero-Alcohol Conditions for Ontario Drivers",
    searchDescription:
      "Questions about a zero-alcohol condition for a novice or young driver in Ontario? Check which licence and test records to have ready.",
    title: "Zero-alcohol conditions",
    intro: "Review an allegation involving novice or young drivers.",
    description:
      "Identify the licence class and the specific condition alleged. This service topic concerns provincial driving conditions, not a general criminal impaired-driving service.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Licence class",
          "Exact provision on the notice",
          "Test records and scheduled dates",
        ],
      },
    ],
  },
  {
    slug: "zero-drug-requirements",
    searchTitle: "Zero-Drug Conditions for Ontario Drivers",
    searchDescription:
      "Ask about a provincial zero-drug allegation involving a young or novice driver in Ontario. See which details to check on your notice.",
    title: "Zero-drug conditions",
    intro: "Understand the provincial condition alleged.",
    description:
      "A review starts with the licence class, documents and exact allegation involving novice or young drivers. Criminal allegations require a separate scope assessment.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Licence class",
          "Wording on the notice",
          "Related records and deadlines",
        ],
      },
    ],
  },
  {
    slug: "seatbelt-offences",
    searchDescription:
      "Find out what to check on an Ontario seatbelt ticket involving a driver, passenger or restraint before discussing your options.",
    title: "Seatbelt offences",
    intro: "Clarify who and what the charge concerns.",
    description:
      "The allegation may concern a driver, passenger or restraint requirement. The specific wording and circumstances need review.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Person identified in the allegation",
          "Restraint described",
          "Notice and deadline",
        ],
      },
    ],
  },
  {
    slug: "improper-turns",
    searchDescription:
      "Discuss an improper turn ticket in Ontario. Learn how the intersection, signs and direction of travel can help explain your question.",
    title: "Improper turns",
    intro: "Review the turn, signs and circumstances.",
    description:
      "The location, road signs and movement alleged help identify what needs to be assessed.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Location and signs",
          "Direction of travel",
          "Ticket and relevant records",
        ],
      },
    ],
  },
  {
    slug: "unsafe-lane-changes",
    searchDescription:
      "Get help with an Ontario ticket for an unsafe lane change or signalling issue. See which road and traffic details to have ready.",
    title: "Lane changes & signalling",
    intro: "Review the movement and signalling alleged.",
    description:
      "A review considers the road layout, traffic circumstances and the wording of the allegation.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Road layout",
          "Movement and signal alleged",
          "Available records and dates",
        ],
      },
    ],
  },
  {
    slug: "following-too-closely",
    searchDescription:
      "Received an Ontario ticket for following too closely? Prepare for your consultation with the notice and details about traffic and road conditions.",
    title: "Following too closely",
    intro: "Understand the distance and conditions alleged.",
    description:
      "Traffic, speed, road conditions and available records can help frame a review of the allegation.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Traffic and road conditions",
          "Vehicles and movement described",
          "Notice and supporting records",
        ],
      },
    ],
  },
  {
    slug: "failure-to-report-collision",
    searchDescription:
      "Ask about a failure to report a collision charge in Ontario. See which reporting records, dates and police correspondence to gather.",
    title: "Failure to report a collision",
    intro: "Review the reporting allegation.",
    description:
      "Start with the circumstances of the collision and any reporting or police correspondence.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Collision date and location",
          "Reporting records",
          "Exact charge and court date",
        ],
      },
    ],
  },
  {
    slug: "failure-to-remain",
    searchDescription:
      "Discuss a failure to remain allegation in Ontario. Check the wording on your notice and what information to have ready about the collision scene.",
    title: "Failure to remain at a collision",
    intro: "Identify the charge and relevant events.",
    description:
      "A review begins with the exact allegation and what happened at the scene. Confirm whether the charge falls within the practice’s permitted scope.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Ticket or summons",
          "Records of events at the scene",
          "Police correspondence and deadlines",
        ],
      },
    ],
  },
  {
    slug: "failure-to-stop-police",
    searchDescription:
      "Find out what to have ready when asking about an Ontario failure to stop for police charge, including the wording and appearance date.",
    title: "Failure to stop for police",
    intro: "Review the exact allegation and procedure.",
    description:
      "The charge wording and circumstances of the alleged police direction determine the starting point for a scope assessment.",
    group: "traffic",
    sections: [
      {
        title: "What to have ready",
        items: [
          "Exact charge",
          "Location and circumstances",
          "Notices and appearance dates",
        ],
      },
    ],
  },
  {
    slug: "provincial-offences",
    searchTitle: "Ontario Traffic Tickets & Provincial Offences",
    searchDescription:
      "Browse Ontario traffic charges, from speeding and careless driving to licence and insurance matters. Speak with a Scarborough paralegal in English or Bengali.",
    title: "Traffic tickets & provincial offences",
    intro: "Understand your notice and the next steps.",
    description:
      "Explore traffic and provincial offence matters, from speeding and traffic signals to licence and insurance allegations. Each matter needs an individual review.",
    group: "practice",
    sections: [
      {
        title: "How the practice may help",
        items: [
          "Review the charge and relevant documents",
          "Explain available procedures and discuss options",
          "Prepare documents and provide representation within the agreed scope",
        ],
      },
    ],
  },
  {
    slug: "small-claims",
    searchTitle: "Small Claims Court Paralegal in Toronto",
    searchDescription:
      "Get help bringing or defending a Small Claims Court case in Toronto and the GTA involving unpaid invoices, contracts, debts or property damage.",
    title: "Small Claims Court",
    intro: "Help with eligible civil disputes.",
    description:
      "FairAnchor’s Small Claims services cover eligible disputes involving money or personal property, for individuals and businesses.",
    group: "practice",
    sections: [
      {
        title: "Common matters",
        items: [
          "Unpaid debts, invoices and loans",
          "Contract, consumer and renovation disputes",
          "Property damage and recovery of personal property",
          "Defending claims and eligible judgment enforcement",
        ],
      },
      {
        title: "How the practice may help",
        items: [
          "Review the dispute and relevant records",
          "Prepare documents and discuss settlement",
          "Prepare for and represent you at permitted court stages",
        ],
      },
    ],
  },
  {
    slug: "landlord-tenant",
    searchTitle: "Landlord & Tenant Board Paralegal in Toronto",
    searchDescription:
      "Get help with Landlord and Tenant Board matters in Toronto and the GTA, including rent arrears, repairs and eviction notices.",
    title: "Landlord & Tenant Board",
    intro: "Help with residential tenancy disputes.",
    description:
      "FairAnchor’s tenancy services assist residential landlords and tenants with eligible disputes before the Landlord and Tenant Board.",
    group: "practice",
    sections: [
      {
        title: "For landlords",
        items: [
          "Rent arrears and persistent late payment",
          "Termination notices and eviction applications",
          "Property damage and interference with reasonable enjoyment",
          "Own-use and renovation-related applications",
        ],
      },
      {
        title: "For tenants",
        items: [
          "Maintenance and repair concerns",
          "Rent increases, charges and deposit disputes",
          "Entry, lockout and harassment concerns",
          "Eviction notices and alleged bad-faith evictions",
        ],
      },
      {
        title: "How the practice may help",
        items: [
          "Explain options and prepare documents",
          "Prepare evidence and discuss settlement",
          "Provide representation at permitted hearings",
        ],
      },
    ],
  },
];

export const practiceAreas = services.filter(
  (service) => service.group === "practice",
);
export const trafficServices = services.filter(
  (service) => service.group === "traffic",
);

// Group related notices together so links work in both directions.
const topicGroups = [
  ["speeding-tickets", "stunt-driving", "careless-driving"],
  ["careless-driving", "following-too-closely", "unsafe-lane-changes"],
  ["red-light-tickets", "improper-turns", "unsafe-lane-changes"],
  ["failure-to-report-collision", "failure-to-remain", "careless-driving"],
  ["suspended-licence", "driving-without-licence", "insurance-hta"],
  ["zero-blood-alcohol", "zero-drug-requirements", "driving-without-licence"],
  ["distracted-driving", "seatbelt-offences"],
  ["failure-to-stop-police", "stunt-driving"],
];

export function relatedTrafficTopics(slug: string) {
  const groups = topicGroups.filter((group) => group.includes(slug));
  return trafficServices.filter(
    (topic) =>
      topic.slug !== slug && groups.some((group) => group.includes(topic.slug)),
  );
}
