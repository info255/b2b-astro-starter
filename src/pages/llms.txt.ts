import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '@data/site';
import { getAllBlogPosts, getAllProducts } from '@lib/content';
import { toAbsoluteUrl } from '@lib/schema';

export const prerender = true;

export const GET: APIRoute = async () => {
  const solutions = (await getCollection('solutions')).sort((a, b) => a.data.order - b.data.order);
  const products = await getAllProducts();
  const quality = (await getCollection('quality')).sort((a, b) => a.data.order - b.data.order);
  const blog = await getAllBlogPosts();

  const lines: string[] = [
    `# ${SITE.legalName} (${SITE.brandName})`,
    '',
    `> ${SITE.legalName} (brand: ${SITE.brandName}, website: ${toAbsoluteUrl('/')}) is an industrial OEM/ODM metal component and enclosure manufacturer in ${SITE.address.city}, ${SITE.address.region}, ${SITE.address.countryName}.`,
    '',
    '## Key Entity Facts & Scope Boundaries',
    '',
    `- Legal Entity: ${SITE.legalName}`,
    `- Brand Mark: ${SITE.brandName}`,
    `- Facility Address: ${SITE.address.fullFormatted}`,
    `- Primary Engineering Contact: ${SITE.contact.coordinatorName} (${SITE.contact.coordinatorRole}) | Email: ${SITE.contact.email} | WhatsApp: ${SITE.contact.whatsappDisplay}`,
    `- In-House Production Scope: ${SITE.inHouseScope}`,
    `- Partner-Coordinated Scope: ${SITE.partnerScope}`,
    '',
    '## Commercial Routes (Solutions)',
    '',
    `- [Solutions Overview](${toAbsoluteUrl('/solutions/')}): Compare OEM, ODM, wholesale, and standalone component routes.`,
    ...solutions.map(
      (s) => `- [${s.data.title}](${toAbsoluteUrl(`/solutions/${s.id}/`)}): ${s.data.summary}`
    ),
    '',
    '## Product & Manufacturing Capabilities',
    '',
    `- [All Product Lines](${toAbsoluteUrl('/products/')}): Overview of machined, sheet metal, cast, and kitted lines.`,
    ...products.map(
      (p) => `- [${p.title}](${toAbsoluteUrl(`/products/${p.id}/`)}): ${p.summary}`
    ),
    '',
    '## Factory, Quality & Evidence',
    '',
    `- [Factory & Production Lines](${toAbsoluteUrl('/factory/')}): Workstations, equipment roster, and operational boundaries.`,
    `- [Quality & Test Evidence](${toAbsoluteUrl('/quality/')}): Four inline quality gates and order-specific inspection dossiers.`,
    ...quality.map(
      (q) => `- [${q.data.title}](${toAbsoluteUrl(`/quality/${q.id}/`)}): ${q.data.summary}`
    ),
    `- [Verified Project Cases](${toAbsoluteUrl('/cases/')}): Five-part anonymized B2B OEM/ODM case documentation.`,
    `- [About & Contact](${toAbsoluteUrl('/about/')}): Legal entity, facility location, and team overview.`,
    `- [Project Brief / Contact](${toAbsoluteUrl('/contact/')}): Submit CAD drawings, tolerances, and RFQ specifications.`,
    '',
    '## Sourcing & Engineering Guides',
    '',
    ...blog.map(
      (b) => `- [${b.title}](${toAbsoluteUrl(`/blog/${b.id}/`)}): ${b.summary}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
