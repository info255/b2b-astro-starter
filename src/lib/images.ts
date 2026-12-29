import type { ImageMetadata } from 'astro';

import heroFactoryImg from '@assets/photo-1586528116311-ad8dd3c8310d.jpg';
import cncLineImg from '@assets/photo-1581091226825-a6a2a5aee158.jpg';
import sheetMetalImg from '@assets/photo-1565043589221-1a6fd9ae45c7.jpg';
import dieCastingImg from '@assets/photo-1518770660439-4636190af475.jpg';
import assemblyLineImg from '@assets/photo-1553413077-190dd305871c.jpg';
import inspectionLabImg from '@assets/photo-1551288049-bebda4e38f71.jpg';
import warehouseExportImg from '@assets/photo-1578575437130-527eed3abbec.jpg';
import teamMeetingImg from '@assets/photo-1522071820081-009f0129c71c.jpg';
import engineeringReviewImg from '@assets/photo-1454165804606-c3d57bc86b40.jpg';
import industrialPlantImg from '@assets/photo-1486406146926-c627a92ad1ab.jpg';
import containerFreightImg from '@assets/photo-1601584115197-04ecc0da31d7.jpg';
import qualityAuditImg from '@assets/photo-1450101499163-c8848c66ca85.jpg';

export const IMAGE_REGISTRY = {
  heroFactory: heroFactoryImg,
  cncLine: cncLineImg,
  sheetMetal: sheetMetalImg,
  dieCasting: dieCastingImg,
  assemblyLine: assemblyLineImg,
  inspectionLab: inspectionLabImg,
  warehouseExport: warehouseExportImg,
  teamMeeting: teamMeetingImg,
  engineeringReview: engineeringReviewImg,
  industrialPlant: industrialPlantImg,
  containerFreight: containerFreightImg,
  qualityAudit: qualityAuditImg,
} as const satisfies Record<string, ImageMetadata>;

export type ImageKey = keyof typeof IMAGE_REGISTRY;

export function getImageAsset(key: string): ImageMetadata {
  if (key in IMAGE_REGISTRY) {
    return IMAGE_REGISTRY[key as ImageKey];
  }
  return heroFactoryImg;
}
