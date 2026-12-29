import { useMemo, useState } from 'react';
import Icon from 'astro-iconset/react';

export interface ActiveProductSummary {
  id: string;
  title: string;
  category: string;
  summary: string;
}

interface ProjectSelectorProps {
  activeProducts: ActiveProductSummary[];
}

interface PrefillDetail {
  scope?: string;
  briefNote: string;
}

type IndustryKey = 'automation' | 'hvac' | 'hydraulics' | 'controls';
type VolumeKey = 'pilot' | 'batch' | 'annual';
type PriorityKey = 'tolerance' | 'enclosure' | 'cost' | 'kitting';

const INDUSTRIES: { key: IndustryKey; label: string }[] = [
  { key: 'automation', label: 'Industrial Automation & Robotics' },
  { key: 'hvac', label: 'HVAC, Thermal & Fluid Systems' },
  { key: 'hydraulics', label: 'Hydraulics & Heavy Equipment' },
  { key: 'controls', label: 'Commercial Controls & Enclosures' },
];

const VOLUMES: { key: VolumeKey; label: string }[] = [
  { key: 'pilot', label: 'Prototype / Pilot Validation' },
  { key: 'batch', label: 'Recurring Mid-Volume Batches' },
  { key: 'annual', label: 'High-Volume Annual Schedule' },
];

const PRIORITIES: { key: PriorityKey; label: string }[] = [
  { key: 'tolerance', label: 'Tight GD&T & Mating Fit' },
  { key: 'enclosure', label: 'Sealing & Protective Finish' },
  { key: 'cost', label: 'Near-Net-Shape Unit Cost' },
  { key: 'kitting', label: 'Consolidated Sub-Assembly' },
];

const APPLICATION_MATRIX = [
  {
    industry: 'Industrial Automation & Robotics',
    parts: '5-axis sensor mounts, servo motor brackets, machined manifolds',
    processes: 'CNC Milling + Turning',
    materials: '6061-T6, 7075-T6, SUS304',
    qcFocus: 'CMM datum concentricity, Go/No-Go threads, post-anodize bore check',
    preferredProductSlug: 'cnc-machined-parts',
  },
  {
    industry: 'HVAC, Thermal & Fluid Systems',
    parts: 'Outdoor control cabinets, mounting frames, heat-exchanger brackets',
    processes: 'Fiber Laser + CNC Bending + Welding',
    materials: 'SECC, 5052-H32, SUS316L',
    qcFocus: 'Diagonal squareness, EPDM gasket compression, salt-spray coating check',
    preferredProductSlug: 'sheet-metal-enclosures',
  },
  {
    industry: 'Hydraulics & Heavy Equipment',
    parts: 'Pump end covers, valve housings, structural cast brackets',
    processes: 'Die Casting + Secondary CNC',
    materials: 'ADC12, A380, Carbon Steel',
    qcFocus: 'T1 mold dimension audit, sealing land flatness, incoming casting quarantine',
    preferredProductSlug: 'die-cast-housings',
  },
  {
    industry: 'Commercial Controls & Enclosures',
    parts: 'Pre-fitted enclosures, laser-marked plates, fastener-kitted packs',
    processes: 'Mixed Fabrication + Kitting',
    materials: 'Aluminum + Stainless Hardware + EPDM',
    qcFocus: 'BOM weight verification, torque audit, serialized export carton check',
    preferredProductSlug: 'custom-assemblies',
  },
] as const;

export default function ProjectSelector({ activeProducts }: ProjectSelectorProps) {
  const [activeTab, setActiveTab] = useState<'selector' | 'matrix'>('selector');
  const [industry, setIndustry] = useState<IndustryKey>('automation');
  const [volume, setVolume] = useState<VolumeKey>('batch');
  const [priority, setPriority] = useState<PriorityKey>('tolerance');

  const resolveProductLink = (slug: string, fallbackTitle: string) => {
    const matched = activeProducts.find((p) => p.id === slug);
    if (matched) {
      return { href: `/products/${matched.id}/`, label: `Inspect ${matched.title}` };
    }
    if (activeProducts.length > 0) {
      const first = activeProducts[0];
      return { href: `/products/${first.id}/`, label: `Inspect ${first.title}` };
    }
    return { href: '/products/', label: `Browse ${fallbackTitle}` };
  };

  const recommendation = useMemo(() => {
    const industryLabel = INDUSTRIES.find((i) => i.key === industry)?.label || '';
    const volumeLabel = VOLUMES.find((v) => v.key === volume)?.label || '';
    const priorityLabel = PRIORITIES.find((p) => p.key === priority)?.label || '';

    let routeTitle = 'OEM Custom Parts (From Drawings / STEP)';
    let routeSlug = '/solutions/oem-manufacturing/';
    let productSlug = 'cnc-machined-parts';
    let productFallback = 'CNC Machined Parts';
    let qcGate = 'Ballooned First-Article Inspection (FAI) + heat-lot mill cert match';

    if (priority === 'kitting') {
      routeTitle = 'OEM Custom Parts (From Drawings / STEP)';
      routeSlug = '/solutions/oem-manufacturing/';
      productSlug = 'custom-assemblies';
      productFallback = 'Custom Assemblies';
      qcGate = 'BOM counting-scale verification + torque-driver audit + pre-pack AQL';
    } else if (priority === 'enclosure' || industry === 'hvac' || industry === 'controls') {
      routeTitle =
        volume === 'pilot'
          ? 'ODM Adapted Enclosure / Hardware Program'
          : 'OEM Custom Parts (From Drawings / STEP)';
      routeSlug =
        volume === 'pilot' ? '/solutions/odm-development/' : '/solutions/oem-manufacturing/';
      productSlug = 'sheet-metal-enclosures';
      productFallback = 'Sheet Metal Enclosures';
      qcGate = 'Flat-pattern check + coating film thickness + gasket seal inspection';
    } else if (priority === 'cost' && volume === 'annual') {
      routeTitle = 'Wholesale & Repeat Batch Supply';
      routeSlug = '/solutions/wholesale-supply/';
      productSlug = 'die-cast-housings';
      productFallback = 'Die-Cast Housings';
      qcGate = 'T1 casting approval + in-house CNC datum milling + lot-to-lot AQL';
    } else if (industry === 'hydraulics' && volume !== 'pilot') {
      routeTitle = 'Component Machining / Sub-Assembly Only';
      routeSlug = '/solutions/component-supply/';
      productSlug = 'die-cast-housings';
      productFallback = 'Die-Cast Housings';
      qcGate = 'Incoming casting quarantine + 100% mating bore Go/No-Go gauging';
    }

    const productLink = resolveProductLink(productSlug, productFallback);
    const briefNote = [
      `[Selector Scope]`,
      `Industry: ${industryLabel}`,
      `Batch Stage: ${volumeLabel}`,
      `Engineering Priority: ${priorityLabel}`,
      `Target Route: ${routeTitle}`,
      `Please review attached/linked CAD & 2D tolerances for DFM and unit pricing.`,
    ].join('\n');

    return {
      routeTitle,
      routeSlug,
      productLink,
      qcGate,
      briefNote,
    };
  }, [industry, volume, priority, activeProducts]);

  const handlePrefillBrief = (detail: PrefillDetail) => {
    window.dispatchEvent(new CustomEvent<PrefillDetail>('b2b:prefill-rfq', { detail }));
    const target = document.getElementById('project-brief');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2" role="tablist" aria-label="Engineering Selection Views">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'selector'}
            onClick={() => setActiveTab('selector')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === 'selector'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Icon name="lucide:sliders-horizontal" className="h-4 w-4" />
            <span>Guided Route Selector</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'matrix'}
            onClick={() => setActiveTab('matrix')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              activeTab === 'matrix'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Icon name="lucide:table-2" className="h-4 w-4" />
            <span>Industry &times; Process Matrix</span>
          </button>
        </div>
        <span className="text-xs text-slate-600">
          Pre-populates the engineering RFQ brief below
        </span>
      </div>

      {activeTab === 'selector' ? (
        <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12">
          {/* Left Controls */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                1. Industry Application
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {INDUSTRIES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setIndustry(item.key)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                      industry === item.key
                        ? 'border-brand-700 bg-brand-50 text-brand-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Target Batch &amp; Volume Stage
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {VOLUMES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setVolume(item.key)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                      volume === item.key
                        ? 'border-brand-700 bg-brand-50 text-brand-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Primary Engineering Priority
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PRIORITIES.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setPriority(item.key)}
                    className={`rounded-lg border px-3.5 py-2.5 text-left text-xs font-semibold transition-all sm:text-sm ${
                      priority === item.key
                        ? 'border-brand-700 bg-brand-50 text-brand-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Recommendation */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-950 p-6 text-white lg:col-span-5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-md bg-brand-700/30 px-2.5 py-1 text-xs font-semibold text-brand-200">
                <Icon name="lucide:compass" className="h-3.5 w-3.5" />
                <span>Recommended Manufacturing Route</span>
              </div>

              <p className="text-xl font-bold leading-snug text-white">
                {recommendation.routeTitle}
              </p>

              <div className="space-y-3 border-t border-slate-800 pt-4 text-xs text-slate-300">
                <div>
                  <span className="block font-semibold text-slate-400">Primary QC Gate</span>
                  <span className="mt-0.5 block text-slate-100">{recommendation.qcGate}</span>
                </div>
                <div>
                  <span className="block font-semibold text-slate-400">Next Step</span>
                  <span className="mt-0.5 block text-slate-100">
                    Share 3D STEP + 2D PDF tolerances for itemized pricing and DFM notes.
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() =>
                  handlePrefillBrief({
                    scope: recommendation.routeTitle,
                    briefNote: recommendation.briefNote,
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-brand-500 active:scale-[0.98]"
              >
                <span>Pre-Fill Project Brief</span>
                <Icon name="lucide:arrow-down" className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <a
                  href={recommendation.productLink.href}
                  className="font-semibold text-brand-300 hover:text-white underline underline-offset-2"
                >
                  {recommendation.productLink.label}
                </a>
                <a
                  href={recommendation.routeSlug}
                  className="font-semibold text-slate-300 hover:text-white underline underline-offset-2"
                >
                  Review Route Workflow
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto p-5 sm:p-6">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Industry Application by Manufacturing Process Matrix
            </caption>
            <thead className="bg-slate-900 text-white">
              <tr>
                <th scope="col" className="px-4 py-3.5 font-semibold">Industry Sector</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Typical Components</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Core Process</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Common Alloys</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Key QC Focus</th>
                <th scope="col" className="px-4 py-3.5 font-semibold">Capability</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {APPLICATION_MATRIX.map((row) => {
                const pLink = resolveProductLink(row.preferredProductSlug, row.processes);
                return (
                  <tr key={row.industry} className="hover:bg-slate-50">
                    <th scope="row" className="px-4 py-3.5 font-semibold text-slate-900">
                      {row.industry}
                    </th>
                    <td className="px-4 py-3.5 text-slate-700">{row.parts}</td>
                    <td className="px-4 py-3.5 text-slate-700">{row.processes}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.materials}</td>
                    <td className="px-4 py-3.5 text-slate-600">{row.qcFocus}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <a
                        href={pLink.href}
                        className="font-semibold text-brand-700 hover:text-brand-800 underline underline-offset-2"
                      >
                        {pLink.label}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
