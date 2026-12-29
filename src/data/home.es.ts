import type { ImageKey } from '@lib/images';
import type { FaqItem } from '@data/home';

export const HOME_DATA_ES = {
  seo: {
    title: 'Fabricante OEM de Piezas Metálicas y Envolventes | APEXFORGE',
    description:
      'Mecanizado CNC y chapa metálica propios en Ningbo integrados con fundición a presión, acabados y kitting de exportación bajo un solo control QC.',
  },
  hero: {
    eyebrow: 'Planta en Ningbo + Red Coordinada de Ensamble',
    h1: 'Socio OEM en Piezas Metálicas y Envolventes a Medida',
    subtitle:
      'Mecanizado CNC y chapa metálica propios integrados con fundición, tratamientos superficiales y kitting bajo una sola lista de control.',
    primaryCta: { label: 'Solicitar Cotización', href: '#project-brief' },
    secondaryCta: { label: 'Ver Control de Calidad', href: '/es/quality/' },
    image: 'heroFactory' as ImageKey,
    imageAlt: 'Planta de fabricación industrial y despacho de exportación en Ningbo',
    facilityBadge: 'Distrito Beilun, Ningbo · FOB CNNGB',
  },
  kpiStrip: [
    { label: 'Capacidad Propia en Planta', value: 'Mecanizado CNC y Chapa Metálica' },
    { label: 'Revisión de Ingeniería', value: 'Feedback DFM en 1 Día Hábil' },
    { label: 'Trazabilidad de Lotes', value: 'Colada de Material y Reportes FAI' },
    { label: 'Despacho de Exportación', value: 'Kitting Protegido y Embarque FOB Ningbo' },
  ],
  painPoints: {
    heading: 'Por Qué los Compradores Industriales Consolidan Proveedores Aquí',
    lead: 'Dividir mecanizado, anodizado o pintura y empaque final entre talleres desconectados provoca desvíos de tolerancia y retrasos en puerto.',
    items: [
      {
        title: 'Desajuste de Tolerancias Entre Talleres',
        detail:
          'Cuando un taller mecaniza y otro aplica anodizado duro sin enmascarar roscas, los pernos se traban en su inspección de entrada.',
        resolution: 'Una sola hoja de ruta controla calibres antes y después del acabado.',
      },
      {
        title: 'Cotizaciones Opacas y Costos NRE Ocultos',
        detail:
          'Precios globales vagos esconden costos de utillajes, mermas de material y mínimos de baño hasta después de emitir la orden de compra.',
        resolution: 'Desglose transparente de unidad, utillaje NRE y escalas de volumen.',
      },
      {
        title: 'Certificados Genéricos Reciclados',
        detail:
          'Un certificado ISO genérico colgado en pared no demuestra que su colada específica ni el espesor de recubrimiento cumplan su plano.',
        resolution: 'Reportes FAI medidos por orden y certificados de colada por lote.',
      },
      {
        title: 'Empaques Separados que Frenan su Línea',
        detail:
          'Recibir carcasas por separado de soportes, juntas y tornillería obliga a su almacén a operar como estación de clasificación.',
        resolution: 'Kits pesados por báscula y subensambles con torque verificado.',
      },
    ],
  },
  comparison: {
    heading: 'Compare Nuestras Rutas OEM, ODM y Suministro de Componentes',
    lead: 'Elija el esquema comercial alineado con la madurez de sus planos, presupuesto de utillaje y frecuencia de reposición.',
    rows: [
      {
        dimension: 'Documentación Requerida',
        oem: 'Plano 2D PDF con tolerancias + modelo 3D STEP/IGES o muestra física',
        odm: 'Dimensiones internas, recortes de conectores y distribución de montaje',
        component: 'Plano de pieza individual o programa estándar de herrajes',
      },
      {
        dimension: 'Utillajes y Moldes',
        oem: 'Mordazas CNC dedicadas o moldes de fundición/estampado exclusivos',
        odm: 'Adaptación de utillaje base existente para reducir inversión inicial',
        component: 'Cotizado según geometría de pieza y previsión anual',
      },
      {
        dimension: 'Validación de Muestra',
        oem: 'Muestra de Inspección de Primer Artículo (FAI) con tabla dimensional',
        odm: 'Prototipo de ajuste + aprobación de muestra física de acabado',
        component: 'Lote piloto validado con calibres Pasa / No Pasa de entrada',
      },
      {
        dimension: 'Política MOQ y Precio',
        oem: 'Cotizado según complejidad del plano, aleación y tamaño de lote',
        odm: 'Cotizado según alcance de modificación y volumen anual objetivo',
        component: 'Cotizado según peso, tiempo de ciclo CNC y tamaño de colada',
      },
      {
        dimension: 'Perfil Ideal de Comprador',
        oem: 'Fabricantes de maquinaria OEM e integradores con ingeniería propia',
        odm: 'Marcas de hardware industrial que aceleran lanzamientos con menor NRE',
        component: 'Plantas ensambladoras que tercerizan subcomponentes metálicos',
      },
    ],
  },
  factoryWalkthrough: {
    eyebrow: 'Transparencia de Planta y Metrología',
    heading: 'Dentro de Nuestras Naves de Mecanizado e Inspección en Ningbo',
    lead: 'Separación clara entre operaciones ejecutadas en nuestra planta y socios auditados de fundición y acabado químico.',
    cards: [
      {
        image: 'cncLine' as ImageKey,
        alt: 'Centro de mecanizado CNC fresando carcasa de aluminio de precisión',
        title: 'Naves de Fresado y Torneado CNC',
        caption: 'Utillajes dedicados para controlar datums críticos desde prototipos hasta series.',
      },
      {
        image: 'sheetMetal' as ImageKey,
        alt: 'Estación de plegado CNC y corte láser para envolventes de chapa metálica',
        title: 'Chapa Metálica y Plegado CNC',
        caption: 'Radios de plegado limpios, insertos PEM y soldadura TIG/MIG pulida.',
      },
      {
        image: 'inspectionLab' as ImageKey,
        alt: 'Técnico de calidad revisando mediciones dimensionales en consola digital',
        title: 'Control Dimensional y Superficial',
        caption: 'Micrómetros calibrados, calibres de rosca, medidores de espesor y CMM.',
      },
    ],
  },
  procurementGuide: {
    heading: 'Guía de Compras: Estructura de Costos, Plazos y Requisitos de Brief',
    lead: 'Hitos comerciales transparentes para que compras e ingeniería comparen rutas antes de emitir la orden de compra.',
    pillars: [
      {
        title: 'Factores Reales de Costo',
        detail:
          'Separamos aprovechamiento de materia prima, minutos de ciclo CNC, preparación de acabado superficial y utillaje NRE para optimizar tolerancias.',
      },
      {
        title: 'Plazos por Hitos Verificables',
        detail:
          'Confirmación de colada de material, despacho de muestra T1/FAI y liberación de lote siguen fechas escritas en lugar de estimaciones vagas.',
      },
      {
        title: 'Acuerdo SLA ante No Conformidades',
        detail:
          'Cada embarque viaja con registro de lote para resolver con agilidad cualquier desvío atribuible a especificaciones del plano.',
      },
    ],
    sixInputs: [
      { num: '01', title: 'Planos 2D PDF y 3D STEP', detail: 'Indique tolerancias críticas, roscas y caras cosméticas.' },
      { num: '02', title: 'Grado de Aleación', detail: 'Especifique material (ej. 6061-T6, SUS304, ADC12) o ambiente de uso.' },
      { num: '03', title: 'Acabado Superficial', detail: 'Tipo/color de anodizado, código RAL en polvo, granallado o pasivado.' },
      { num: '04', title: 'Cantidad Muestra y Serie', detail: 'Unidades prototipo más primer pedido y consumo anual estimado.' },
      { num: '05', title: 'Destino e Incoterms', detail: 'País destino y término logístico preferido (EXW, FOB Ningbo, CIF, DDP).' },
      { num: '06', title: 'Pruebas y Cumplimiento', detail: 'Certificados requeridos: colada, RoHS/REACH, niebla salina o IP.' },
    ],
  },
  buyerFeedback: [
    {
      quote:
        'Unificar la carcasa CNC y el anodizado duro bajo una sola orden eliminó problemas en roscas. El reporte FAI coincidió con nuestra metrología.',
      attribution: 'Líder de Compras Técnicas, OEM de Automatización Industrial (Alemania)',
    },
    {
      quote:
        'Su revisión DFM detectó dos nervaduras delgadas antes de mecanizar el molde. Los lotes recurrentes llegan etiquetados listos para almacén.',
      attribution: 'Gerente de Operaciones, Integrador de Controles (Estados Unidos)',
    },
    {
      quote:
        'La transparencia entre mecanizado propio y socios de acabado facilitó nuestra auditoría técnica de proveedor antes de iniciar serie.',
      attribution: 'Director de Abastecimiento, Ensamblador de Robótica (Reino Unido)',
    },
  ],
  specialistRoles: [
    'Coordinador Senior de Proyectos OEM y DFM',
    'Líder de Calidad y Cumplimiento Normativo',
    'Coordinador de Kitting y Logística de Exportación',
  ],
  faqs: [
    {
      question: '¿Firman acuerdo de confidencialidad (NDA) antes de revisar archivos CAD 3D y planos?',
      answer:
        'Sí. Firmamos su NDA corporativo o facilitamos nuestro acuerdo bilateral estándar antes de que comparta modelos STEP, planos de ensamble o listas BOM.',
    },
    {
      question: '¿Cuál es el pedido mínimo (MOQ) habitual para piezas OEM?',
      answer:
        'El MOQ se cotiza según la complejidad del plano, mínimos de barra o lámina y carga mínima de baño superficial. Podemos cotizar lotes piloto junto con escalas de serie.',
    },
    {
      question: '¿Qué procesos se ejecutan en planta propia y cuáles con socios auditados?',
      answer:
        'El fresado y torneado CNC, corte y plegado de chapa, soldadura, metrología y kitting final se realizan en nuestra planta de Ningbo. La fundición a presión y baños químicos se ejecutan en socios auditados bajo nuestra inspección de entrada.',
    },
    {
      question: '¿Qué documentación acompaña los envíos de producción?',
      answer:
        'Según su orden de compra, incluimos certificados de colada de materia prima, reportes dimensionales FAI/AQL, registros de espesor de recubrimiento y declaraciones RoHS/REACH.',
    },
    {
      question: '¿Cuánto tardan en entregar una cotización tras enviar el brief técnico?',
      answer:
        'Las piezas estándar de mecanizado CNC o chapa reciben notas DFM y cotización desglosada en 1 día hábil. Ensambles multiproceso o moldes de fundición toman de 2 a 3 días hábiles.',
    },
  ] satisfies FaqItem[],
} as const;
