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
  locale?: 'en' | 'es';
}

interface PrefillDetail {
  scope?: string;
  briefNote: string;
}

type IndustryKey = 'automation' | 'hvac' | 'hydraulics' | 'controls';
type VolumeKey = 'pilot' | 'batch' | 'annual';
type PriorityKey = 'tolerance' | 'enclosure' | 'cost' | 'kitting';

const COPY = {
  en: {
    tabSelector: 'Guided Route Selector',
    tabMatrix: 'Industry × Process Matrix',
    tabHint: 'Pre-populates the engineering RFQ brief below',
    step1: '1. Industry Application',
    step2: '2. Target Batch & Volume Stage',
    step3: '3. Primary Engineering Priority',
    recBadge: 'Recommended Manufacturing Route',
    qcLabel: 'Primary QC Gate',
    nextLabel: 'Next Step',
    nextText: 'Share 3D STEP + 2D PDF tolerances for itemized pricing and DFM notes.',
    prefillBtn: 'Pre-Fill Project Brief',
    routeLinkText: 'Review Route Workflow',
    inspectPrefix: 'Inspect',
    browsePrefix: 'Browse',
    matrixHeaders: [
      'Industry Sector',
      'Typical Components',
      'Core Process',
      'Common Alloys',
      'Key QC Focus',
      'Capability',
    ],
    industries: [
      { key: 'automation' as IndustryKey, label: 'Industrial Automation & Robotics' },
      { key: 'hvac' as IndustryKey, label: 'HVAC, Thermal & Fluid Systems' },
      { key: 'hydraulics' as IndustryKey, label: 'Hydraulics & Heavy Equipment' },
      { key: 'controls' as IndustryKey, label: 'Commercial Controls & Enclosures' },
    ],
    volumes: [
      { key: 'pilot' as VolumeKey, label: 'Prototype / Pilot Validation' },
      { key: 'batch' as VolumeKey, label: 'Recurring Mid-Volume Batches' },
      { key: 'annual' as VolumeKey, label: 'High-Volume Annual Schedule' },
    ],
    priorities: [
      { key: 'tolerance' as PriorityKey, label: 'Tight GD&T & Mating Fit' },
      { key: 'enclosure' as PriorityKey, label: 'Sealing & Protective Finish' },
      { key: 'cost' as PriorityKey, label: 'Near-Net-Shape Unit Cost' },
      { key: 'kitting' as PriorityKey, label: 'Consolidated Sub-Assembly' },
    ],
  },
  es: {
    tabSelector: 'Selector Guiado de Ruta',
    tabMatrix: 'Matriz Industria × Proceso',
    tabHint: 'Prellena el formulario RFQ de ingeniería abajo',
    step1: '1. Aplicación Industrial',
    step2: '2. Etapa de Lote y Volumen',
    step3: '3. Prioridad Técnica Principal',
    recBadge: 'Ruta de Fabricación Recomendada',
    qcLabel: 'Puerta QC Principal',
    nextLabel: 'Siguiente Paso',
    nextText: 'Comparta modelos 3D STEP + planos 2D PDF para recibir desglose y notas DFM.',
    prefillBtn: 'Prellenar Especificación',
    routeLinkText: 'Ver Flujo de la Ruta',
    inspectPrefix: 'Ver',
    browsePrefix: 'Explorar',
    matrixHeaders: [
      'Sector Industrial',
      'Componentes Típicos',
      'Proceso Base',
      'Aleaciones Comunes',
      'Foco de Control QC',
      'Capacidad',
    ],
    industries: [
      { key: 'automation' as IndustryKey, label: 'Automatización Industrial y Robótica' },
      { key: 'hvac' as IndustryKey, label: 'HVAC, Térmica y Fluidos' },
      { key: 'hydraulics' as IndustryKey, label: 'Hidráulica y Maquinaria Pesada' },
      { key: 'controls' as IndustryKey, label: 'Controles Comerciales y Gabinetes' },
    ],
    volumes: [
      { key: 'pilot' as VolumeKey, label: 'Prototipo / Lote Piloto' },
      { key: 'batch' as VolumeKey, label: 'Series Medias Recurrentes' },
      { key: 'annual' as VolumeKey, label: 'Programa Anual Alto Volumen' },
    ],
    priorities: [
      { key: 'tolerance' as PriorityKey, label: 'Tolerancia GD&T y Ajuste Crítico' },
      { key: 'enclosure' as PriorityKey, label: 'Sellado y Acabado Protector' },
      { key: 'cost' as PriorityKey, label: 'Optimización Costo Unitario' },
      { key: 'kitting' as PriorityKey, label: 'Subensamble Consolidado' },
    ],
  },
} as const;

const MATRIX_EN = [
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

const MATRIX_ES = [
  {
    industry: 'Automatización Industrial y Robótica',
    parts: 'Soportes 5 ejes para sensores, bridas servomotor, bloques CNC',
    processes: 'Fresado y Torneado CNC',
    materials: '6061-T6, 7075-T6, SUS304',
    qcFocus: 'Concentricidad CMM, roscas Pasa/No Pasa y diámetros tras anodizado',
    preferredProductSlug: 'cnc-machined-parts',
  },
  {
    industry: 'HVAC, Térmica y Fluidos',
    parts: 'Gabinetes exteriores, bastidores y soportes de intercambiadores',
    processes: 'Láser Fibra + Plegado CNC + Soldadura',
    materials: 'SECC, 5052-H32, SUS316L',
    qcFocus: 'Escuadra diagonal, compresión de junta EPDM y prueba de recubrimiento',
    preferredProductSlug: 'sheet-metal-enclosures',
  },
  {
    industry: 'Hidráulica y Maquinaria Pesada',
    parts: 'Tapas de bomba, cuerpos de válvula y soportes estructurales',
    processes: 'Fundición a Presión + CNC Secundario',
    materials: 'ADC12, A380, Acero al Carbono',
    qcFocus: 'Auditoría T1 de molde, planitud de sellado y cuarentena de entrada',
    preferredProductSlug: 'die-cast-housings',
  },
  {
    industry: 'Controles Comerciales y Gabinetes',
    parts: 'Envolventes armados, placas láser y kits con tornillería',
    processes: 'Fabricación Mixta + Kitting',
    materials: 'Aluminio + Inoxidable + EPDM',
    qcFocus: 'Pesaje BOM por báscula, control de torque y cajas serializadas',
    preferredProductSlug: 'custom-assemblies',
  },
] as const;

export default function ProjectSelector({
  activeProducts,
  locale = 'en',
}: ProjectSelectorProps) {
  const isEs = locale === 'es';
  const t = COPY[locale];
  const matrixRows = isEs ? MATRIX_ES : MATRIX_EN;
  const prefix = isEs ? '/es' : '';

  const [activeTab, setActiveTab] = useState<'selector' | 'matrix'>('selector');
  const [industry, setIndustry] = useState<IndustryKey>('automation');
  const [volume, setVolume] = useState<VolumeKey>('batch');
  const [priority, setPriority] = useState<PriorityKey>('tolerance');

  const resolveProductLink = (slug: string, fallbackTitle: string) => {
    const matched = activeProducts.find((p) => p.id === slug);
    if (matched) {
      return {
        href: `${prefix}/products/${matched.id}/`,
        label: `${t.inspectPrefix} ${matched.title}`,
      };
    }
    if (activeProducts.length > 0) {
      const first = activeProducts[0];
      return {
        href: `${prefix}/products/${first.id}/`,
        label: `${t.inspectPrefix} ${first.title}`,
      };
    }
    return { href: `${prefix}/products/`, label: `${t.browsePrefix} ${fallbackTitle}` };
  };

  const recommendation = useMemo(() => {
    const industryLabel = t.industries.find((i) => i.key === industry)?.label || '';
    const volumeLabel = t.volumes.find((v) => v.key === volume)?.label || '';
    const priorityLabel = t.priorities.find((p) => p.key === priority)?.label || '';

    let routeTitle = isEs
      ? 'Piezas OEM a Medida (Desde Planos / STEP)'
      : 'OEM Custom Parts (From Drawings / STEP)';
    let routeSlug = `${prefix}/solutions/oem-manufacturing/`;
    let productSlug = 'cnc-machined-parts';
    let productFallback = isEs ? 'Piezas Mecanizadas CNC' : 'CNC Machined Parts';
    let qcGate = isEs
      ? 'Inspección de Primer Artículo (FAI) acotada + certificado de colada'
      : 'Ballooned First-Article Inspection (FAI) + heat-lot mill cert match';

    if (priority === 'kitting') {
      routeTitle = isEs
        ? 'Piezas OEM a Medida (Desde Planos / STEP)'
        : 'OEM Custom Parts (From Drawings / STEP)';
      routeSlug = `${prefix}/solutions/oem-manufacturing/`;
      productSlug = 'custom-assemblies';
      productFallback = isEs ? 'Subensambles a Medida' : 'Custom Assemblies';
      qcGate = isEs
        ? 'Verificación BOM en báscula + auditoría de torque + AQL previo a empaque'
        : 'BOM counting-scale verification + torque-driver audit + pre-pack AQL';
    } else if (priority === 'enclosure' || industry === 'hvac' || industry === 'controls') {
      routeTitle =
        volume === 'pilot'
          ? isEs
            ? 'Programa ODM de Envolvente o Herraje Adaptado'
            : 'ODM Adapted Enclosure / Hardware Program'
          : isEs
            ? 'Piezas OEM a Medida (Desde Planos / STEP)'
            : 'OEM Custom Parts (From Drawings / STEP)';
      routeSlug =
        volume === 'pilot'
          ? `${prefix}/solutions/odm-development/`
          : `${prefix}/solutions/oem-manufacturing/`;
      productSlug = 'sheet-metal-enclosures';
      productFallback = isEs ? 'Envolventes de Chapa Metálica' : 'Sheet Metal Enclosures';
      qcGate = isEs
        ? 'Verificación de desarrollo DXF + espesor de pintura + prueba de junta'
        : 'Flat-pattern check + coating film thickness + gasket seal inspection';
    } else if (priority === 'cost' && volume === 'annual') {
      routeTitle = isEs
        ? 'Suministro Mayorista y Lotes Recurrentes'
        : 'Wholesale & Repeat Batch Supply';
      routeSlug = `${prefix}/solutions/wholesale-supply/`;
      productSlug = 'die-cast-housings';
      productFallback = isEs ? 'Carcasas de Fundición a Presión' : 'Die-Cast Housings';
      qcGate = isEs
        ? 'Aprobación T1 de molde + fresado CNC propio + control AQL por lote'
        : 'T1 casting approval + in-house CNC datum milling + lot-to-lot AQL';
    } else if (industry === 'hydraulics' && volume !== 'pilot') {
      routeTitle = isEs
        ? 'Solo Mecanizado de Componentes / Subensamble'
        : 'Component Machining / Sub-Assembly Only';
      routeSlug = `${prefix}/solutions/component-supply/`;
      productSlug = 'die-cast-housings';
      productFallback = isEs ? 'Carcasas de Fundición a Presión' : 'Die-Cast Housings';
      qcGate = isEs
        ? 'Cuarentena de fundición + calibres Pasa/No Pasa 100% en cotas críticas'
        : 'Incoming casting quarantine + 100% mating bore Go/No-Go gauging';
    }

    const productLink = resolveProductLink(productSlug, productFallback);
    const briefNote = isEs
      ? [
          `[Alcance Seleccionado]`,
          `Industria: ${industryLabel}`,
          `Etapa de Volumen: ${volumeLabel}`,
          `Prioridad Técnica: ${priorityLabel}`,
          `Ruta Recomendada: ${routeTitle}`,
          `Por favor revisen el CAD/STEP y tolerancias 2D para feedback DFM y cotización.`,
        ].join('\n')
      : [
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
  }, [industry, volume, priority, activeProducts, isEs, prefix, t]);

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
            <span>{t.tabSelector}</span>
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
            <span>{t.tabMatrix}</span>
          </button>
        </div>
        <span className="text-xs text-slate-600">{t.tabHint}</span>
      </div>

      {activeTab === 'selector' ? (
        <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t.step1}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {t.industries.map((item) => (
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
                {t.step2}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {t.volumes.map((item) => (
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
                {t.step3}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {t.priorities.map((item) => (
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

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-950 p-6 text-white lg:col-span-5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-md bg-brand-700/30 px-2.5 py-1 text-xs font-semibold text-brand-200">
                <Icon name="lucide:compass" className="h-3.5 w-3.5" />
                <span>{t.recBadge}</span>
              </div>

              <p className="text-xl font-bold leading-snug text-white">
                {recommendation.routeTitle}
              </p>

              <div className="space-y-3 border-t border-slate-800 pt-4 text-xs text-slate-300">
                <div>
                  <span className="block font-semibold text-slate-400">{t.qcLabel}</span>
                  <span className="mt-0.5 block text-slate-100">{recommendation.qcGate}</span>
                </div>
                <div>
                  <span className="block font-semibold text-slate-400">{t.nextLabel}</span>
                  <span className="mt-0.5 block text-slate-100">{t.nextText}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-4">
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
                <span>{t.prefillBtn}</span>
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
                  {t.routeLinkText}
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto p-5 sm:p-6">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">{t.tabMatrix}</caption>
            <thead className="bg-slate-900 text-white">
              <tr>
                {t.matrixHeaders.map((hdr) => (
                  <th key={hdr} scope="col" className="px-4 py-3.5 font-semibold">
                    {hdr}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {matrixRows.map((row) => {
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
