// Concise editorial summaries of the supplied conditional content draft.
// Practitioner approval remains required before publication.
const highwayTrafficAct = {
  name: "Highway Traffic Act",
  url: "https://www.ontario.ca/laws/statute/90h08",
};

const insuranceAct = {
  name: "Compulsory Automobile Insurance Act",
  url: "https://www.ontario.ca/laws/statute/90c25",
};

export type Service = {
  slug: string;
  title: string;
  intro: string;
  description: string;
  searchTitle?: string;
  searchDescription: string;
  sections: { title: string; items: string[] }[];
  questions: [question: string, answer: string][];
} & (
  | {
      group: "traffic";
      review: {
        statute_section: string;
        last_reviewed: string;
        source: typeof highwayTrafficAct;
      };
    }
  | { group: "practice" | "notary"; review?: never }
);

export const notaryServices =
  "Document notarization, affidavits and statutory declarations, and document commissioning where authorized.";

export const catalog: Service[] = [
  {
    slug: "speeding-tickets",
    searchTitle: "Speeding ticket paralegal in Ontario",
    searchDescription:
      "Get help with an Ontario speeding ticket. See which details to check, what to have ready and how to arrange a consultation with a Scarborough paralegal.",
    title: "Speeding tickets",
    intro: "Check the speed and location shown on your ticket.",
    description:
      "We can compare the speed on your ticket with the limit shown for that stretch of road. Tell us if the speed limit changed along your route or if you remember a different posted limit.",
    questions: [
      [
        "What if the ticket lists a different speed than the one discussed at the roadside?",
        "Keep the ticket as issued and make a note of what you remember being told. We can review both with you.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    intro: "Talk through what happened before, during and after the incident.",
    description:
      "A careless driving charge can leave you unsure which part of the incident is in question. We can go through the wording on the summons alongside the road conditions, witness accounts and any collision records.",
    questions: [
      [
        "What if I don’t have a collision report yet?",
        "You can still call. Tell us which records you have, which ones you’re waiting for and the date of any court appearance.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Ask a Scarborough paralegal about an Ontario distracted driving ticket involving a handheld device or display screen. See which details to have ready.",
    title: "Distracted driving & display screens",
    intro: "Discuss a ticket involving a phone, handheld device or screen.",
    description:
      "Tell us where the device was, what was visible and what you were doing when the officer observed you. We can compare those details with the specific charge on your ticket.",
    questions: [
      [
        "Does it matter if the device was mounted?",
        "Mention how the device was positioned and whether you touched it. A photo of the setup, if you already have one, may help explain your question.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Received a red light ticket or camera notice in Ontario? Find out what to check on the document before contacting a paralegal in Scarborough.",
    title: "Red lights & traffic signals",
    intro:
      "Find out where to start with a camera notice or an officer-issued ticket.",
    description:
      "Start with the name of the issuing authority and the heading on the notice. We can check whether it concerns a camera image or an officer’s observation and discuss the process shown on your document.",
    questions: [
      [
        "What if a notice arrived in the mail for a car I own?",
        "Mention that it came by mail, the type of notice and the response date. Have the notice and any accompanying images available when you call.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Discuss a driving while suspended charge with a Scarborough paralegal. Find out which suspension letters, dates and licence records to have ready.",
    title: "Driving while suspended",
    intro: "Compare the date of the charge with the suspension timeline.",
    description:
      "A suspension letter, reinstatement record and roadside charge may each show different dates. We can put those dates in order and discuss the licence status in question at the time of the stop.",
    questions: [
      [
        "What if I never received a suspension letter?",
        "Tell us when you first learned of the suspension. Have any address changes, licence records and correspondence ready for the discussion.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Get help understanding a stunt driving or racing charge in Ontario. See which roadside notices and dates to have ready when you call FairAnchor in Scarborough.",
    title: "Stunt driving & racing",
    intro: "Get help sorting through a summons and roadside paperwork.",
    description:
      "A single stop may leave you with several documents. We can review the driving described in the charge, the location and any separate vehicle or licence notices you received.",
    questions: [
      [
        "Which documents should I mention first?",
        "Start with the summons and the earliest date on any of the paperwork. Mention any related suspension or impoundment notice as well.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Review an Ontario auto insurance charge with a Scarborough paralegal. Check whether it concerns missing proof of insurance or an uninsured vehicle.",
    title: "Driving without automobile insurance",
    intro:
      "Check whether your ticket concerns insurance coverage or proof of it.",
    description:
      "If your policy was renewed, cancelled or changed near the date of the stop, we can compare those dates with the charge. The wording helps distinguish a coverage issue from a request to show proof of insurance.",
    questions: [
      [
        "What if the vehicle belongs to someone else?",
        "Tell us whether you were the driver, the owner or both. Have any information about coverage for that vehicle on the date of the stop available.",
      ],
    ],
    group: "traffic",
    review: { statute_section: "", last_reviewed: "", source: insuranceAct },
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
    intro:
      "Discuss a ticket about an expired licence or the class of vehicle you drove.",
    description:
      "We can compare the vehicle you were driving with the class and expiry date on your licence. If there was also a suspension, mention it so we can review the issues together.",
    questions: [
      [
        "I renewed my licence after the stop. What should I bring?",
        "Keep the renewal confirmation as well as the earlier expiry date and your ticket. We can review the sequence of events with you.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    searchTitle: "Zero-alcohol conditions for Ontario drivers",
    searchDescription:
      "Questions about a zero-alcohol condition for a novice or young driver in Ontario? Check which licence and test records to have ready for a call with FairAnchor.",
    title: "Zero-alcohol conditions",
    intro:
      "Ask about a provincial alcohol condition for a young or novice driver.",
    description:
      "We can review the licence class, the condition named on your notice and any test records. This page covers provincial driving conditions. Mention any separate criminal charge so we can check the limits of our services.",
    questions: [
      [
        "What if I received both a ticket and a suspension notice?",
        "Mention both documents and the dates on each. We can check which issues the practice can address.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    searchTitle: "Zero-drug conditions for Ontario drivers",
    searchDescription:
      "Ask a Scarborough paralegal about an Ontario zero-drug allegation involving a young or novice driver. See which details to check on your notice.",
    title: "Zero-drug conditions",
    intro:
      "Discuss a provincial drug condition on a young or novice driver’s licence.",
    description:
      "Tell us which condition is listed, the licence class held at the time and whether you received other paperwork at the stop. Any criminal allegation needs a separate review of whether we can assist.",
    questions: [
      [
        "Do I need to include medical information in my inquiry?",
        "No. Start with the charge wording and any upcoming date. Ask how to share sensitive records if they are needed later.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Find out what to check on an Ontario seatbelt ticket involving a driver, passenger or restraint before discussing your options with a Scarborough paralegal.",
    title: "Seatbelt offences",
    intro: "Identify the seat, passenger or restraint named on your ticket.",
    description:
      "We can review who received the ticket, which seat was involved and what the officer described. If the issue concerns a child restraint, mention the type of restraint without sharing the child’s personal details.",
    questions: [
      [
        "Several people were in the car. Whose details do you need?",
        "Start with the role of the person charged and where each relevant passenger was sitting. Leave names and identification numbers out of the first message.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Discuss an improper turn ticket with a Scarborough paralegal. Learn how the intersection, posted signs and direction of travel can help explain your question.",
    title: "Improper turns",
    intro:
      "Discuss a turn restriction, lane marking or sign at an intersection.",
    description:
      "Describe the street you turned from, the direction you travelled and where you ended up. We can review the route alongside the signs, lane markings and time listed on the ticket.",
    questions: [
      [
        "What if a sign limits turns only at certain hours?",
        "Note the day, time and direction of the turn. If you have a photo showing the wording and hours on the sign, keep it for the consultation.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Get help with an Ontario ticket for an unsafe lane change or signalling issue. See which road and traffic details to have ready for a call with FairAnchor.",
    title: "Lane changes & signalling",
    intro: "Talk through a lane change, merge or signalling ticket.",
    description:
      "We can help identify whether the charge concerns a signal, the movement between lanes or both. A description of nearby traffic and the lane markings can help explain what happened.",
    questions: [
      [
        "How can I describe a complicated merge?",
        "A simple sketch showing the lanes and where the vehicles started and ended can help. Mention any lane closures or construction.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    intro: "Review a ticket about the distance between vehicles.",
    description:
      "Tell us about the traffic speed, visibility and any sudden stops or lane changes. We can review those details alongside the notice and any available video or collision records.",
    questions: [
      [
        "Can I ask about dashcam footage?",
        "Yes. Mention the footage and what part of the drive it covers. Keep the original file and ask how to share it securely.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Ask FairAnchor in Scarborough about a failure to report a collision charge in Ontario. See which reporting records, dates and correspondence to gather.",
    title: "Failure to report a collision",
    intro: "Compare the collision timeline with the reports you made.",
    description:
      "We can review when the collision happened, whom you contacted and any instructions you received. Reference numbers or confirmations can help connect each report to the event.",
    questions: [
      [
        "What if I contacted my insurer or a collision reporting centre?",
        "List each contact separately with its date and any confirmation you received. We can compare your records with the wording of the charge.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    intro: "Discuss a charge about leaving the scene of a collision.",
    description:
      "Walk us through what happened at the scene, any information exchanged and later contact with police. We’ll check the precise charge before confirming what help we can offer.",
    questions: [
      [
        "What if I also received a failure to report charge?",
        "Mention both charges and any separate court dates. Have a timeline of events at the scene and of later reports ready.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
      "Find out what to have ready when asking a Scarborough paralegal about a failure to stop for police charge, including the wording and appearance date.",
    title: "Failure to stop for police",
    intro: "Discuss a charge about an officer’s direction to stop.",
    description:
      "Tell us how the direction was given, what you observed and where the vehicle stopped. We need the exact charge wording to check whether the practice can assist.",
    questions: [
      [
        "What if I have more than one summons?",
        "Give the title of each charge and the earliest appearance date when you call. Keep all of the documents for your consultation.",
      ],
    ],
    group: "traffic",
    review: {
      statute_section: "",
      last_reviewed: "",
      source: highwayTrafficAct,
    },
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
    searchTitle: "Ontario traffic tickets and provincial offences",
    searchDescription:
      "Browse Ontario traffic charges, from speeding and careless driving to licence and insurance matters. Speak with a Scarborough paralegal in English or Bengali.",
    title: "Traffic tickets & provincial offences",
    intro: "Get help understanding a ticket, summons or upcoming court date.",
    description:
      "Tell us what the notice says and where it was issued. We can review the charge with you, from a speeding ticket to a licence or insurance issue, and discuss what the next step could involve.",
    questions: [
      [
        "I received several tickets at once. Which should I mention?",
        "Mention each charge and any dates listed on the notices. Keep the documents together so we can review how they relate.",
      ],
      [
        "Can someone attend court for me?",
        "That depends on the charge, the hearing and the work we agree to do. Confirm who must attend before the date on your notice.",
      ],
    ],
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
    searchTitle: "Small Claims Court paralegal in Toronto",
    searchDescription:
      "Get help bringing or defending a Small Claims Court case in Scarborough or Toronto involving unpaid invoices, contracts, debts or property damage.",
    title: "Small Claims Court",
    intro: "Bring or defend a claim involving money or personal property.",
    description:
      "A customer hasn’t paid an invoice, a contractor left work unfinished, or you’ve received a claim you dispute. We help individuals and businesses assess whether Ontario Small Claims Court is a fit and prepare to bring or defend an eligible claim.",
    questions: [
      [
        "Can I ask about an unpaid invoice without a signed contract?",
        "Yes. Have the invoice, estimate, messages about the work and any payment records ready. We can discuss what those records show and what else may be useful.",
      ],
      [
        "What if I received a claim against me?",
        "Tell us when you received the claim and whether a court date has been set. Keep the claim, attachments and a short timeline of events for the consultation.",
      ],
    ],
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
    searchTitle: "Landlord & Tenant Board paralegal in Toronto",
    searchDescription:
      "Get help with Landlord and Tenant Board matters in Scarborough and Toronto. Ask about rent arrears, repairs, eviction notices and preparation for a hearing.",
    title: "Landlord & Tenant Board",
    intro: "Discuss a rent, repair or eviction issue as a landlord or tenant.",
    description:
      "If you’ve received a notice, missed rent payments or reported a repair that still hasn’t been made, we can review the timeline and your records. We assist residential landlords and tenants with eligible matters before Ontario’s Landlord and Tenant Board (LTB).",
    questions: [
      [
        "What should I have ready about a repair problem?",
        "Have your lease, dated photos, repair requests and the responses you received nearby. A short timeline helps explain what has changed and what still needs attention.",
      ],
      [
        "Can I contact you after a hearing has been scheduled?",
        "Yes. Mention the hearing date and the type of application when you call. We need to check availability and possible conflicts before confirming whether we can assist.",
      ],
    ],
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
  {
    slug: "notary",
    title: "Notary services & affidavits",
    searchTitle: "Notary public and affidavits in Scarborough",
    searchDescription:
      "Ask about document notarization, affidavits, statutory declarations and authorized document commissioning in Scarborough. Call to confirm fees and ID.",
    intro: notaryServices,
    description:
      "Syed Monzur Ali is a Notary Public and Commissioner for Taking Affidavits. We offer appointments in English and Bengali. Tell us who requested the document and what they need you to provide.",
    group: "notary",
    sections: [
      {
        title: "Before your appointment",
        items: [
          "Have the document name and the receiving organization’s instructions handy.",
          "Mention how many people need to sign, how many copies you need and any deadline.",
          "Confirm the fee, which originals and identification to bring, and when to sign.",
        ],
      },
    ],
    questions: [
      [
        "Do I need a notary or a commissioner?",
        "A commissioner can take an affidavit or declaration. A notary can also certify a copy of an original document or witness a signature. Check the wording of the request with the organization that will receive your document.",
      ],
      [
        "Can I get a certified copy?",
        "Tell us what kind of document you have and whether the original is available. We’ll confirm whether we can help with that document.",
      ],
      [
        "Should I email my ID or the document?",
        "Please leave identity documents and confidential attachments out of your first message. We’ll explain what to bring or how to share information if needed.",
      ],
    ],
  },
];
