import { buildCountryReport, buildDistributorReport, buildOperatorReport, type ReportContextParams } from "@/lib/reporting";
import { scoreCountry } from "@/lib/scoring/country";
import { scoreDistributor } from "@/lib/scoring/distributor";
import type { CountryAnalysis, Distributor, ExportReport, GptQuery } from "@/lib/types";

const baseCountryAnalyses: CountryAnalysis[] = [
  {
    id: "country-brazil",
    slug: "brazil",
    name: "Brazil",
    region: "Latin America",
    productFocus: "Cardiovascular OCT",
    marketObjective: "Identify a clinically credible national launch partner.",
    overallScore: 0,
    priorityTier: "Tier 1",
    recommendedEntryMode: "Direct KOL + Distributor Hybrid",
    replacementWindowFlag: true,
    leadMotion: "Clinical Education",
    channelOpenState: "Selective",
    executiveSummary:
      "Brazil shows strong interventional cardiology demand, visible premium imaging education hubs, and a meaningful replacement window where clinical leadership matters more than broad catalog scale.",
    scoreBreakdown: {
      clinicalDemand: 16,
      octEducationReadiness: 10,
      marketAccessibility: 11,
      paymentReimbursement: 8,
      competitiveIntensityWindow: 13,
      channelAvailability: 11,
      strategicFit: 9,
      geopoliticalComplianceRisk: 5
    },
    evidence: [
      {
        id: "ev-br-1",
        sourceName: "ANVISA Device Registry",
        sourceType: "official registry",
        url: "https://www.gov.br/anvisa/",
        summary: "Registry patterns indicate established import pathways for high-value cardiovascular devices.",
        date: "2025-11-14",
        grade: "A",
        confidence: 88
      },
      {
        id: "ev-br-2",
        sourceName: "SBHCI Congress",
        sourceType: "association event",
        url: "https://www.sbhci.org.br/",
        summary: "Interventional cardiology congress participation suggests education receptivity for imaging-led adoption.",
        date: "2025-09-21",
        grade: "B",
        confidence: 76
      }
    ]
  },
  {
    id: "country-mexico",
    slug: "mexico",
    name: "Mexico",
    region: "Latin America",
    productFocus: "Cardiovascular OCT",
    marketObjective: "Build a dual-track partner list for private and institutional accounts.",
    overallScore: 0,
    priorityTier: "Tier 2",
    recommendedEntryMode: "Regional / Multi-Partner Model",
    replacementWindowFlag: true,
    leadMotion: "Commercial Execution",
    channelOpenState: "Open",
    executiveSummary:
      "Mexico offers a practical entry route through mixed private and institutional channels, with decent import readiness and a wider shortlist of cardiovascular distributors than Brazil.",
    scoreBreakdown: {
      clinicalDemand: 14,
      octEducationReadiness: 8,
      marketAccessibility: 12,
      paymentReimbursement: 7,
      competitiveIntensityWindow: 12,
      channelAvailability: 12,
      strategicFit: 8,
      geopoliticalComplianceRisk: 5
    },
    evidence: [
      {
        id: "ev-mx-1",
        sourceName: "COFEPRIS",
        sourceType: "official registry",
        url: "https://www.gob.mx/cofepris",
        summary: "Regulatory pathways appear workable for imported medical imaging products via experienced distributors.",
        date: "2025-10-07",
        grade: "A",
        confidence: 84
      },
      {
        id: "ev-mx-2",
        sourceName: "Expo Med",
        sourceType: "exhibition",
        url: "https://www.expomed.com.mx/",
        summary: "Distributor activity indicates a crowded but searchable device channel with cardiovascular specialization pockets.",
        date: "2025-06-17",
        grade: "B",
        confidence: 71
      }
    ]
  },
  {
    id: "country-spain",
    slug: "spain",
    name: "Spain",
    region: "Europe",
    productFocus: "Cardiovascular OCT",
    marketObjective: "Assess whether selective tender-led entry can beat entrenched premium pathways.",
    overallScore: 0,
    priorityTier: "Tier 2",
    recommendedEntryMode: "Project / Tender-led Entry",
    replacementWindowFlag: false,
    leadMotion: "Clinical Education",
    channelOpenState: "Crowded",
    executiveSummary:
      "Spain is attractive for credibility and clinical sophistication, but the market is more incumbent-shaped and requires selective pursuit where replacement space is visible.",
    scoreBreakdown: {
      clinicalDemand: 15,
      octEducationReadiness: 11,
      marketAccessibility: 9,
      paymentReimbursement: 8,
      competitiveIntensityWindow: 9,
      channelAvailability: 9,
      strategicFit: 8,
      geopoliticalComplianceRisk: 6
    },
    evidence: [
      {
        id: "ev-es-1",
        sourceName: "Spanish Ministry of Health",
        sourceType: "official government",
        url: "https://www.sanidad.gob.es/",
        summary: "Public procurement and clinical infrastructure support sophisticated device access, but pathways are structured and slower.",
        date: "2025-08-03",
        grade: "A",
        confidence: 82
      },
      {
        id: "ev-es-2",
        sourceName: "SEC Congress",
        sourceType: "association event",
        url: "https://secardiologia.es/",
        summary: "Academic cardiology footprint is strong, supporting education-led entry in selected centers.",
        date: "2025-10-18",
        grade: "B",
        confidence: 78
      }
    ]
  }
];

export const mockCountryAnalyses: CountryAnalysis[] = baseCountryAnalyses.map(scoreCountry);

const baseDistributors: Distributor[] = [
  {
    id: "dist-br-vitta",
    slug: "vitta-cardiovascular-brasil",
    countrySlug: "brazil",
    countryName: "Brazil",
    name: "Vitta Cardiovascular Brasil",
    city: "Sao Paulo",
    coverage: "National tertiary cardiac centers with Southeast concentration",
    relevance:
      "Strong interventional cardiology presence with cath lab account access and visible education activity.",
    portfolioSummary:
      "Sells premium cardiovascular devices and imaging-adjacent products without a clear hard incumbent lock in OCT.",
    serviceSummary:
      "Own clinical application team and field service capability for capital equipment onboarding.",
    decisionStructure: "Clear BU head and founder-led commercial governance.",
    confidence: 84,
    replacementWindowFlag: true,
    evidence: [
      {
        id: "ev-d1-1",
        sourceName: "Company Website",
        sourceType: "official company",
        url: "https://example.com/vitta",
        summary: "Highlights cardiology focus, hospital references, and application support team.",
        date: "2025-12-02",
        grade: "A",
        confidence: 87
      },
      {
        id: "ev-d1-2",
        sourceName: "LinkedIn",
        sourceType: "linkedin",
        url: "https://linkedin.com/company/vitta",
        summary: "Employees include product specialists and interventional cardiology sales managers.",
        date: "2025-11-25",
        grade: "C",
        confidence: 69
      }
    ],
    contacts: [
      {
        id: "contact-d1-1",
        name: "Marina Alves",
        title: "General Manager",
        department: "Executive",
        email: "marina.alves@vitta-example.com",
        linkedinUrl: "https://linkedin.com/in/marina-alves",
        contactType: "Owner / GM",
        confidence: 83
      },
      {
        id: "contact-d1-2",
        name: "Rafael Costa",
        title: "Clinical Applications Lead",
        department: "Clinical Support",
        linkedinUrl: "https://linkedin.com/in/rafael-costa",
        contactType: "Clinical Champion",
        confidence: 78
      }
    ],
    score: {
      totalScore: 0,
      tier: "A / Priority Target",
      confidence: 82,
      knockout: false,
      breakdown: {
        channelFit: 16,
        portfolioFit: 12,
        clinicalAccess: 15,
        commercialExecution: 12,
        regulatoryImportReadiness: 8,
        serviceApplicationSupport: 9,
        strategicAlignment: 10,
        decisionAccess: 5
      },
      strengths: [
        "Clear cath lab relevance in major cardiac centers",
        "Visible application support for clinically demanding products",
        "Premium device portfolio with room for OCT replacement narrative"
      ],
      risks: [
        "Need stronger regulatory pathway proof beyond website claims",
        "Southeast-heavy coverage may require channel expansion plan",
        "Decision-maker interest still inferred rather than confirmed"
      ],
      suggestedAction: "Immediate priority outreach with GM and clinical lead."
    }
  },
  {
    id: "dist-br-pulse",
    slug: "pulse-medtech-brasil",
    countrySlug: "brazil",
    countryName: "Brazil",
    name: "Pulse MedTech Brasil",
    city: "Curitiba",
    coverage: "South and selective private hospital groups",
    relevance: "Cardiovascular device distributor with more limited national depth but solid private account relationships.",
    portfolioSummary:
      "Balanced cardiology portfolio and diagnostics mix, with no strong evidence of premium OCT incumbent lock.",
    serviceSummary: "Lean service footprint with outsourced engineering partners and one applications specialist.",
    decisionStructure: "Commercial director visible; ownership access unclear.",
    confidence: 72,
    replacementWindowFlag: true,
    evidence: [
      {
        id: "ev-d2-1",
        sourceName: "Medical Fair Brazil Exhibitor List",
        sourceType: "exhibition",
        url: "https://example.com/medicalfair-br",
        summary: "Exhibitor profile emphasizes hospital device distribution and cardiology category presence.",
        date: "2025-09-09",
        grade: "B",
        confidence: 73
      },
      {
        id: "ev-d2-2",
        sourceName: "Company Website",
        sourceType: "official company",
        url: "https://example.com/pulse",
        summary: "Mentions product training, import support, and regional coverage.",
        date: "2025-12-04",
        grade: "A",
        confidence: 79
      }
    ],
    contacts: [
      {
        id: "contact-d2-1",
        name: "Luciana Torres",
        title: "Commercial Director",
        department: "Commercial",
        linkedinUrl: "https://linkedin.com/in/luciana-torres",
        contactType: "BU Head",
        confidence: 74
      }
    ],
    score: {
      totalScore: 0,
      tier: "B / Qualified Target",
      confidence: 73,
      knockout: false,
      breakdown: {
        channelFit: 13,
        portfolioFit: 11,
        clinicalAccess: 11,
        commercialExecution: 11,
        regulatoryImportReadiness: 8,
        serviceApplicationSupport: 7,
        strategicAlignment: 9,
        decisionAccess: 4
      },
      strengths: [
        "Practical private hospital access in the South",
        "Import support appears credible",
        "Flexible portfolio with possible opening for OCT"
      ],
      risks: [
        "Limited national coverage",
        "Service depth may be thin for a complex imaging platform",
        "Owner-level sponsorship not yet visible"
      ],
      suggestedAction: "Validate service depth and decision access before wider outreach."
    }
  },
  {
    id: "dist-mx-innova",
    slug: "innova-cardiac-mexico",
    countrySlug: "mexico",
    countryName: "Mexico",
    name: "Innova Cardiac Mexico",
    city: "Mexico City",
    coverage: "National private and institutional coverage",
    relevance: "Multi-channel cardiovascular specialist with strong device deployment reputation.",
    portfolioSummary:
      "Handles interventional cardiology lines and premium capital products, with some competitive adjacency but no confirmed hard lock.",
    serviceSummary: "Internal service engineers and application trainers across key metro regions.",
    decisionStructure: "Visible founder and BU leadership through public profiles.",
    confidence: 81,
    replacementWindowFlag: true,
    evidence: [
      {
        id: "ev-d3-1",
        sourceName: "COFEPRIS Importer Listing",
        sourceType: "official registry",
        url: "https://example.com/cofepris-importers",
        summary: "Entity appears in importer references tied to regulated medical devices.",
        date: "2025-10-11",
        grade: "A",
        confidence: 85
      },
      {
        id: "ev-d3-2",
        sourceName: "LinkedIn",
        sourceType: "linkedin",
        url: "https://linkedin.com/company/innova-cardiac",
        summary: "Sales and clinical specialists show cardiovascular specialization and national footprint.",
        date: "2025-11-19",
        grade: "C",
        confidence: 68
      }
    ],
    contacts: [
      {
        id: "contact-d3-1",
        name: "Daniel Ortega",
        title: "Managing Director",
        department: "Executive",
        email: "daniel.ortega@innova-example.com",
        contactType: "Owner / GM",
        confidence: 82
      }
    ],
    score: {
      totalScore: 0,
      tier: "A / Priority Target",
      confidence: 80,
      knockout: false,
      breakdown: {
        channelFit: 15,
        portfolioFit: 12,
        clinicalAccess: 14,
        commercialExecution: 13,
        regulatoryImportReadiness: 9,
        serviceApplicationSupport: 8,
        strategicAlignment: 10,
        decisionAccess: 5
      },
      strengths: [
        "National cardiovascular coverage",
        "Regulatory import references are stronger than average",
        "Decision-maker visibility is acceptable for first outreach"
      ],
      risks: [
        "Competitive overlap needs conflict mapping",
        "Institutional access process may be slower than private channel",
        "Clinical education capability should be validated on reference calls"
      ],
      suggestedAction: "Proceed to GM outreach and request clinical launch discussion."
    }
  },
  {
    id: "dist-mx-cardiosphere",
    slug: "cardiosphere-solutions-mexico",
    countrySlug: "mexico",
    countryName: "Mexico",
    name: "CardioSphere Solutions Mexico",
    city: "Guadalajara",
    coverage: "West and Bajio specialty account coverage",
    relevance: "Focused cardiology access in selective regions with decent teaching hospital relationships.",
    portfolioSummary: "Carries cath lab consumables and imaging-adjacent tools with moderate brand conflicts.",
    serviceSummary: "Application support present; technical service partially outsourced.",
    decisionStructure: "Commercial manager visible, ownership opaque.",
    confidence: 69,
    replacementWindowFlag: false,
    evidence: [
      {
        id: "ev-d4-1",
        sourceName: "Expo Med Speaker Listing",
        sourceType: "exhibition",
        url: "https://example.com/expomed-speakers",
        summary: "Commercial lead participated in hospital innovation panel.",
        date: "2025-06-21",
        grade: "B",
        confidence: 70
      },
      {
        id: "ev-d4-2",
        sourceName: "Company Website",
        sourceType: "official company",
        url: "https://example.com/cardiosphere",
        summary: "Shows cardiology category focus and support services, but limited proof depth.",
        date: "2025-11-02",
        grade: "A",
        confidence: 72
      }
    ],
    contacts: [
      {
        id: "contact-d4-1",
        name: "Paola Medina",
        title: "Commercial Manager",
        department: "Commercial",
        contactType: "Commercial Lead",
        confidence: 70
      }
    ],
    score: {
      totalScore: 0,
      tier: "B / Qualified Target",
      confidence: 68,
      knockout: false,
      breakdown: {
        channelFit: 12,
        portfolioFit: 10,
        clinicalAccess: 11,
        commercialExecution: 10,
        regulatoryImportReadiness: 7,
        serviceApplicationSupport: 7,
        strategicAlignment: 8,
        decisionAccess: 3
      },
      strengths: [
        "Focused specialty account coverage",
        "Evidence of cardiology-specific market activity",
        "Reasonable shortlist candidate for regional model"
      ],
      risks: [
        "Ownership access is unclear",
        "Service capability may not scale nationally",
        "Replacement window is not yet visible"
      ],
      suggestedAction: "Keep in qualified pool and upgrade evidence before executive outreach."
    }
  },
  {
    id: "dist-es-ibercardio",
    slug: "ibercardio-solutions-spain",
    countrySlug: "spain",
    countryName: "Spain",
    name: "IberCardio Solutions",
    city: "Madrid",
    coverage: "National with emphasis on tertiary cardiac centers",
    relevance: "High-quality cardiology specialist with strong teaching hospital references.",
    portfolioSummary:
      "Premium cardiovascular portfolio with some incumbent overlap, but not clearly closed to a selective project-led OCT opportunity.",
    serviceSummary: "Robust application support and service organization.",
    decisionStructure: "BU head and market access leadership are visible.",
    confidence: 79,
    replacementWindowFlag: false,
    evidence: [
      {
        id: "ev-d5-1",
        sourceName: "Hospital Tender Platform",
        sourceType: "tender source",
        url: "https://example.com/spain-tenders",
        summary: "Company appears in device tenders for interventional cardiology-related lines.",
        date: "2025-07-12",
        grade: "B",
        confidence: 80
      },
      {
        id: "ev-d5-2",
        sourceName: "Company Website",
        sourceType: "official company",
        url: "https://example.com/ibercardio",
        summary: "Clear hospital focus, training resources, and national support footprint.",
        date: "2025-10-30",
        grade: "A",
        confidence: 84
      }
    ],
    contacts: [
      {
        id: "contact-d5-1",
        name: "Javier Romero",
        title: "Business Unit Director",
        department: "Cardiovascular",
        contactType: "BU Head",
        confidence: 77
      }
    ],
    score: {
      totalScore: 0,
      tier: "B / Qualified Target",
      confidence: 77,
      knockout: false,
      breakdown: {
        channelFit: 14,
        portfolioFit: 11,
        clinicalAccess: 13,
        commercialExecution: 11,
        regulatoryImportReadiness: 8,
        serviceApplicationSupport: 9,
        strategicAlignment: 8,
        decisionAccess: 4
      },
      strengths: [
        "Strong tertiary center access",
        "Training and service capability look mature",
        "Serious operator-grade partner candidate"
      ],
      risks: [
        "Incumbent overlap may constrain replacement space",
        "Tender process reduces speed",
        "Need explicit proof of interest in emerging brands"
      ],
      suggestedAction: "Pursue selective project-led validation with BU director."
    }
  },
  {
    id: "dist-es-medaxis",
    slug: "medaxis-iberia-spain",
    countrySlug: "spain",
    countryName: "Spain",
    name: "MedAxis Iberia",
    city: "Barcelona",
    coverage: "Catalonia and selective national private groups",
    relevance: "Credible specialty distributor with more regional than national depth.",
    portfolioSummary: "Imaging and cath lab adjacent portfolio with moderate strategic fit.",
    serviceSummary: "Solid application support, limited national field engineering scale.",
    decisionStructure: "Regional management visible; owner access limited.",
    confidence: 66,
    replacementWindowFlag: false,
    evidence: [
      {
        id: "ev-d6-1",
        sourceName: "Company Website",
        sourceType: "official company",
        url: "https://example.com/medaxis",
        summary: "Showcases imaging specialization and hospital support, with regional emphasis.",
        date: "2025-09-28",
        grade: "A",
        confidence: 75
      },
      {
        id: "ev-d6-2",
        sourceName: "LinkedIn",
        sourceType: "linkedin",
        url: "https://linkedin.com/company/medaxis-iberia",
        summary: "Small specialist team with hospital account managers and application staff.",
        date: "2025-11-10",
        grade: "C",
        confidence: 61
      }
    ],
    contacts: [
      {
        id: "contact-d6-1",
        name: "Clara Vidal",
        title: "Regional Sales Manager",
        department: "Sales",
        contactType: "Regional Lead",
        confidence: 64
      }
    ],
    score: {
      totalScore: 0,
      tier: "C / Conditional Target",
      confidence: 65,
      knockout: false,
      breakdown: {
        channelFit: 10,
        portfolioFit: 10,
        clinicalAccess: 10,
        commercialExecution: 9,
        regulatoryImportReadiness: 7,
        serviceApplicationSupport: 7,
        strategicAlignment: 7,
        decisionAccess: 3
      },
      strengths: [
        "Regional specialty focus",
        "Imaging familiarity supports education-led conversations",
        "Lower conflict risk than some national incumbents"
      ],
      risks: [
        "Not clearly national",
        "Senior decision-maker access is weak",
        "Evidence base is thinner than top-tier targets"
      ],
      suggestedAction: "Retain as regional option, not primary national partner."
    }
  }
];

export const mockDistributors: Distributor[] = baseDistributors.map(scoreDistributor);

export const mockQueries: GptQuery[] = [
  {
    id: "query-1",
    mode: "ACTION",
    prompt: "How should Vivolight approach Brazil first?",
    answer: {
      executiveSummary:
        "Brazil is the strongest seeded launch market when Vivolight leads with clinical credibility rather than broad catalog scale.",
      evidenceBasedAnswer:
        "The seeded evidence points to strong interventional demand, education readiness, and at least one distributor with application support and visible cath lab access.",
      recommendedAction:
        "Open with GM-level outreach in Sao Paulo and validate service scale before discussing any exclusive arrangement.",
      cautionNotes: [
        "Regulatory depth still needs stronger confirmation.",
        "Coverage concentration in the Southeast should be validated against national expansion needs."
      ]
    },
    confidence: 74
  }
];

export function getCountryAnalyses(): CountryAnalysis[] {
  return mockCountryAnalyses;
}

export function getCountryBySlug(slug: string): CountryAnalysis | undefined {
  return mockCountryAnalyses.find((country) => country.slug === slug);
}

export function getDistributorBySlug(slug: string): Distributor | undefined {
  return mockDistributors.find((distributor) => distributor.slug === slug);
}

export function getDistributorsByCountry(slug?: string): Distributor[] {
  if (!slug) return mockDistributors;
  return mockDistributors.filter((distributor) => distributor.countrySlug === slug);
}

export function searchDistributors(query: string, countrySlug?: string): Distributor[] {
  const normalized = query.trim().toLowerCase();
  return getDistributorsByCountry(countrySlug).filter((distributor) => {
    if (!normalized) return true;
    return [distributor.name, distributor.relevance, distributor.portfolioSummary, distributor.city]
      .join(" ")
      .toLowerCase()
      .includes(normalized);
  });
}

export function getGptQueryHistory(): GptQuery[] {
  return mockQueries;
}

export function getExportReport(type: "country" | "distributor" | "operator", id?: string, context: ReportContextParams = {}): ExportReport {
  if (type === "country" && id) {
    const country = getCountryBySlug(id) ?? mockCountryAnalyses[0];
    return buildCountryReport(country, context, getDistributorsByCountry(country.slug));
  }

  if (type === "distributor" && id) {
    const distributor = getDistributorBySlug(id) ?? mockDistributors[0];
    return buildDistributorReport(distributor, context, getDistributorsByCountry(distributor.countrySlug));
  }

  return buildOperatorReport(mockCountryAnalyses, mockDistributors, context);
}
