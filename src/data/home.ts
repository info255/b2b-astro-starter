import type { ImageKey } from '@lib/images';

export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_DATA = {
  seo: {
    title: 'OEM Metal Parts & Enclosure Manufacturing Partner',
    description:
      'In-house CNC machining and sheet metal fabrication with coordinated die-casting, finishing, and export assembly for industrial OEM buyers.',
  },
  hero: {
    eyebrow: 'Ningbo Plant + Coordinated Assembly Network',
    h1: 'OEM Metal Components & Custom Enclosures',
    subtitle:
      'In-house CNC machining and sheet metal fabrication paired with audited casting, finishing, and kitting under one QC checklist.',
    primaryCta: { label: 'Request Project Quote', href: '#project-brief' },
    secondaryCta: { label: 'Inspect Quality Gates', href: '/quality/' },
    image: 'heroFactory' as ImageKey,
    imageAlt: 'Automated industrial manufacturing and export warehouse floor at Ningbo facility',
    facilityBadge: 'Beilun District, Ningbo · FOB CNNGB',
  },
  kpiStrip: [
    { label: 'Core In-House Floor', value: 'CNC Machining & Sheet Metal' },
    { label: 'Engineering Review', value: '1-Business-Day DFM Feedback' },
    { label: 'Quality Traceability', value: 'Heat-Lot & FAI Dimensional Logs' },
    { label: 'Export Readiness', value: 'Kitted Packs & FOB Ningbo Dispatch' },
  ],
  painPoints: {
    heading: 'Why Engineering Buyers Consolidate Vendors Here',
    lead: 'Splitting machining, surface finishing, and final hardware kitting across disconnected workshops creates tolerance drift and missed container dates.',
    items: [
      {
        title: 'Multi-Vendor Tolerance Mismatch',
        detail:
          'When one shop machines the housing and another applies hard anodizing without masking plugs, mating threads seize at incoming inspection.',
        resolution: 'Single master router controls pre- and post-finish gauging.',
      },
      {
        title: 'Opaque Pricing & Hidden NRE Surprises',
        detail:
          'Vague lump-sum quotes hide fixture charges, material waste assumptions, and finishing tank minimums until after purchase order release.',
        resolution: 'Itemized unit cost, fixture NRE, and volume tiers upfront.',
      },
      {
        title: 'Recycled Generic Certificates',
        detail:
          'Wall-mounted ISO certificates for unrelated parts do not verify that your specific alloy lot, coating thickness, or gasket compression passed.',
        resolution: 'Order-specific FAI sheets and lot-tagged mill certificates.',
      },
      {
        title: 'Split Kitting & Delayed Line Assembly',
        detail:
          'Receiving bare housings separately from brackets, seals, and stainless fasteners forces your destination warehouse to double as a sorting bay.',
        resolution: 'Weighed hardware kits and torque-checked sub-assemblies.',
      },
    ],
  },
  comparison: {
    heading: 'Compare OEM Custom, ODM Adapted, and Component Supply Routes',
    lead: 'Select the engagement structure aligned to your drawing maturity, tooling budget, and inventory cadence.',
    rows: [
      {
        dimension: 'Engineering Input Needed',
        oem: '2D PDF tolerances + 3D STEP/IGES CAD or physical master sample',
        odm: 'Functional envelope, connector cutouts, and mounting layout brief',
        component: 'Single-part drawing or standard hardware schedule',
      },
      {
        dimension: 'Tooling & Fixtures',
        oem: 'Custom CNC fixtures or dedicated die/stamping molds per design',
        odm: 'Modified existing enclosure tooling to reduce upfront NRE cost',
        component: 'Quoted per part geometry and annual run forecast',
      },
      {
        dimension: 'Sampling Gate',
        oem: 'First-Article Inspection (FAI) sample with dimensional sheet',
        odm: 'Fit-check prototype + finish swatch sign-off before batch run',
        component: 'Pre-production sample batch matched to incoming gauge check',
      },
      {
        dimension: 'MOQ & Pricing Basis',
        oem: 'Quoted per drawing complexity, material grade, and batch size',
        odm: 'Quoted per platform modification and target annual volume',
        component: 'Quoted per part weight, machine cycle time, and lot size',
      },
      {
        dimension: 'Best Fit Buyer',
        oem: 'Industrial OEMs, equipment builders, and engineering teams',
        odm: 'Hardware brands launching enclosures faster with lower NRE',
        component: 'Contract assemblers and factories sourcing finished metal sub-parts',
      },
    ],
  },
  factoryWalkthrough: {
    eyebrow: 'Facility & Metrology Transparency',
    heading: 'Inside Our Ningbo Machining Bays & Inspection Lab',
    lead: 'Clear visibility across in-house CNC/sheet-metal stations, audited finishing partners, and calibrated outgoing QC gates.',
    cards: [
      {
        image: 'cncLine' as ImageKey,
        alt: 'Precision CNC machining workstation milling aluminum housing component',
        title: 'CNC Milling & Turning Bays',
        caption: 'Dedicated fixturing for repeatable datum control across prototype and batch lots.',
      },
      {
        image: 'sheetMetal' as ImageKey,
        alt: 'Sheet metal bending and laser fabrication station for industrial enclosures',
        title: 'Sheet Metal & Enclosure Forming',
        caption: 'Clean bend radii, PEM stud insertion, and weld finishing for equipment housings.',
      },
      {
        image: 'inspectionLab' as ImageKey,
        alt: 'Quality technician reviewing dimensional measurement data on digital console',
        title: 'Dimensional & Surface QC Gate',
        caption: 'Calibrated micrometers, thread gauges, coating thickness meters, and CMM checks.',
      },
    ],
  },
  procurementGuide: {
    heading: 'Procurement Guide: Cost Structure, Lead-Time Gates & Brief Inputs',
    lead: 'Transparent commercial checkpoints help purchasing and engineering teams benchmark tooling trade-offs before issuing a PO.',
    pillars: [
      {
        title: 'Transparent Cost Drivers',
        detail:
          'Quotations separate raw alloy yield, machine cycle minutes, secondary finishing setup, and dedicated fixture NRE so you can optimize tolerances where they matter.',
      },
      {
        title: 'Milestone-Gated Lead Times',
        detail:
          'Raw stock confirmation, T1/FAI sample dispatch, and batch completion follow written milestones rather than open-ended estimates.',
      },
      {
        title: 'Corrective Action & Rework SLA',
        detail:
          'Every shipment travels with lot-tagged inspection logs so any non-conformance traced to drawing specs is resolved rapidly with replacement or rework.',
      },
    ],
    sixInputs: [
      { num: '01', title: '2D PDF & 3D STEP Files', detail: 'Include critical tolerances, thread callouts, and cosmetic faces.' },
      { num: '02', title: 'Material Grade', detail: 'Specify alloy (e.g., 6061-T6, SUS304, ADC12) or functional environment.' },
      { num: '03', title: 'Surface Finish', detail: 'Anodize type/color, powder coat RAL code, bead blast, or passivation.' },
      { num: '04', title: 'Sample & Batch Quantity', detail: 'Prototype count plus initial order and forecast annual volume.' },
      { num: '05', title: 'Destination & Incoterms', detail: 'Target country and preferred shipping basis (EXW, FOB Ningbo, CIF, DDP).' },
      { num: '06', title: 'Test & Compliance Needs', detail: 'Required certificates such as mill certs, RoHS/REACH, salt spray, or IP rating.' },
    ],
  },
  buyerFeedback: [
    {
      quote:
        'Moving our sensor housing and Type III anodizing under one PO eliminated thread galling at incoming QC. The ballooned FAI sheet matched our German metrology checks.',
      attribution: 'Procurement Engineering Lead, Industrial Automation OEM (Germany)',
    },
    {
      quote:
        'Their DFM notes flagged two thin-wall ribs before we cut steel, saving a mold revision cycle. Repeat batch cartons arrive consistently labeled for our warehouse.',
      attribution: 'Operations Manager, Commercial Controls Integrator (United States)',
    },
    {
      quote:
        'Clear separation between what they machine in-house and what goes to finishing partners gave our audit team real confidence during supplier onboarding.',
      attribution: 'Sourcing Director, Robotics Hardware Assembler (United Kingdom)',
    },
  ],
  faqs: [
    {
      question: 'Do you require an NDA before reviewing our 3D CAD files and 2D drawings?',
      answer:
        'Yes. We are happy to sign your mutual NDA or provide our standard bilateral NDA before you upload STEP files, assembly drawings, or proprietary bill-of-materials data.',
    },
    {
      question: 'What is your typical minimum order quantity (MOQ) for OEM parts?',
      answer:
        'MOQ is quoted per drawing complexity, raw material stock minimums, and surface finishing tank setups. Prototype validation runs and low-volume bridge batches can be scoped alongside mass-production tier pricing.',
    },
    {
      question: 'Which operations are completed in-house vs. with partner workshops?',
      answer:
        'CNC milling, CNC turning, sheet metal cutting/forming, welding, metrology inspection, and final kitting are handled on our Ningbo floor. Specialized high-pressure die casting and chemical plating/anodizing are executed by long-term audited partner plants under our incoming QC inspection.',
    },
    {
      question: 'What documentation ships with production batches?',
      answer:
        'Depending on your purchase order requirements, shipments can include material mill certificates, dimensional inspection sheets (FAI/AQL), coating thickness logs, packing lists, and RoHS/REACH compliance declarations.',
    },
    {
      question: 'How long does it take to receive a quotation after sending a project brief?',
      answer:
        'Most standard machining or sheet metal briefs receive initial DFM notes and itemized pricing within 1 business day. Multi-process die-cast or sub-assembly BOMs typically take 2 to 3 business days.',
    },
  ] satisfies FaqItem[],
} as const;
