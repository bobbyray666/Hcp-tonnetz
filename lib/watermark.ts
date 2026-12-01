// HCP Tonnetz — Cryptographic Provenance & Multi-Layer Visual Watermark Engine
// Author & Discoverer: Bobby Ray Crisler | Copyright (c) 2026 Bobby Ray Crisler

export const WATERMARK_OWNER = 'Bobby Ray Crisler' as const;
export const WATERMARK_PRODUCT = 'HCP Tonnetz' as const;
export const WATERMARK_COPYRIGHT = 'Copyright (c) 2026 Bobby Ray Crisler' as const;
export const WATERMARK_REPOSITORY = 'https://github.com/bobbyray666/hcp-tonnetz' as const;
export const WATERMARK_DISCLOSURE_DATE = '2026-11-30' as const;
export const WATERMARK_DISPLAY_TEXT = '© 2026 Bobby Ray Crisler · HCP Tonnetz' as const;

export type WatermarkScope = 'json-export' | 'midi-export' | 'snapshot-png';

export interface WatermarkRecord {
  readonly schema: 'hcp-tonnetz-watermark-v1';
  readonly owner: typeof WATERMARK_OWNER;
  readonly product: typeof WATERMARK_PRODUCT;
  readonly copyright: typeof WATERMARK_COPYRIGHT;
  readonly repository: typeof WATERMARK_REPOSITORY;
  readonly disclosureDate: typeof WATERMARK_DISCLOSURE_DATE;
  readonly scope: WatermarkScope;
  readonly issuedAt: string;
  readonly signature: string;
}

const DOMAIN_SALT = 'HCP-TONNETZ::BOBBY-RAY-CRISLER::2026-11-30::PROVENANCE-V1';

/**
 * Computes a deterministic 64-bit dual-lane FNV-1a provenance signature tag
 * bound to Bobby Ray Crisler's authorship domain salt and the canonical payload.
 */
export function computeWatermarkSignature(canonicalPayload: string): string {
  const material = `${DOMAIN_SALT}::${canonicalPayload}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;

  for (let i = 0; i < material.length; i++) {
    const code = material.charCodeAt(i);
    h1 ^= code & 0xff;
    h1 = Math.imul(h1, 0x01000193) >>> 0;

    h2 ^= (code >>> 8) ^ ((code & 0xff) * 31);
    h2 = Math.imul(h2 ^ (h1 >>> 13), 0x85ebca6b) >>> 0;
  }

  // Final avalanche mix
  h1 ^= h2 >>> 16;
  h1 = Math.imul(h1, 0xc2b2ae35) >>> 0;
  h2 ^= h1 >>> 15;
  h2 = Math.imul(h2, 0x27d4eb2f) >>> 0;

  return `hcp-wm1-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/**
 * Computes a standard SHA-256 hex digest using Web Crypto when available.
 */
export async function computeSha256WatermarkHex(
  canonicalPayload: string
): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  const encoded = new TextEncoder().encode(`${DOMAIN_SALT}::${canonicalPayload}`);
  const digest = await subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function buildWatermarkRecord(options: {
  scope: WatermarkScope;
  canonicalSummary: string;
  issuedAt?: string;
}): WatermarkRecord {
  const issuedAt = options.issuedAt ?? new Date().toISOString();
  const signature = computeWatermarkSignature(
    `${options.scope}|${issuedAt}|${options.canonicalSummary}`
  );
  return {
    schema: 'hcp-tonnetz-watermark-v1',
    owner: WATERMARK_OWNER,
    product: WATERMARK_PRODUCT,
    copyright: WATERMARK_COPYRIGHT,
    repository: WATERMARK_REPOSITORY,
    disclosureDate: WATERMARK_DISCLOSURE_DATE,
    scope: options.scope,
    issuedAt,
    signature,
  };
}

export function verifyWatermarkRecord(
  record: WatermarkRecord,
  expectedCanonicalSummary: string
): boolean {
  if (
    record.schema !== 'hcp-tonnetz-watermark-v1' ||
    record.owner !== WATERMARK_OWNER ||
    record.copyright !== WATERMARK_COPYRIGHT
  ) {
    return false;
  }
  const expectedSig = computeWatermarkSignature(
    `${record.scope}|${record.issuedAt}|${expectedCanonicalSummary}`
  );
  return record.signature === expectedSig;
}

/**
 * Produces a strictly sanitized PNG download filename from a chord symbol.
 */
export function buildSnapshotWatermarkFilename(chordName: string): string {
  const safeChord = chordName
    .toLowerCase()
    .replace(/#/g, 'sharp')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `hcp-tonnetz-${safeChord || 'crystal'}-watermarked.png`;
}

/**
 * Composites a subtle diagonal provenance pattern and crisp attribution footer bar
 * onto an exported 3D WebGL snapshot canvas without modifying the live viewport.
 */
export function compositeWatermarkedSnapshotCanvas(
  sourceCanvas: HTMLCanvasElement,
  metadata: {
    chordName: string;
    cellType: string;
    modeLabel: string;
    tuningLabel: string;
    signature: string;
    timestampIso: string;
  }
): HTMLCanvasElement {
  const width = Math.max(1, sourceCanvas.width);
  const height = Math.max(1, sourceCanvas.height);

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) return out;

  ctx.drawImage(sourceCanvas, 0, 0, width, height);

  // Subtle diagonal micro-watermark pattern
  ctx.save();
  ctx.globalAlpha = 0.055;
  ctx.fillStyle = '#E2E8F0';
  const tileFontSize = Math.max(12, Math.round(Math.min(width, height) * 0.018));
  ctx.font = `600 ${tileFontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const stepX = Math.max(260, Math.round(width * 0.28));
  const stepY = Math.max(160, Math.round(height * 0.24));
  ctx.translate(width / 2, height / 2);
  ctx.rotate(-Math.PI / 7);
  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.fillText(WATERMARK_DISPLAY_TEXT, x, y);
    }
  }
  ctx.restore();

  // Crisp bottom provenance bar
  const barHeight = Math.max(36, Math.round(height * 0.055));
  const padX = Math.max(16, Math.round(width * 0.02));
  ctx.save();
  ctx.fillStyle = 'rgba(7, 9, 15, 0.84)';
  ctx.fillRect(0, height - barHeight, width, barHeight);

  ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, height - barHeight + 0.5);
  ctx.lineTo(width, height - barHeight + 0.5);
  ctx.stroke();

  const fontSize = Math.max(11, Math.round(barHeight * 0.34));
  ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#E2E8F0';
  ctx.textAlign = 'left';
  const leftLabel = `${WATERMARK_DISPLAY_TEXT} · ${metadata.chordName} (${metadata.cellType})`;
  ctx.fillText(leftLabel, padX, height - barHeight / 2);

  ctx.fillStyle = '#67E8F9';
  ctx.textAlign = 'right';
  const shortDate = metadata.timestampIso.slice(0, 10);
  const rightLabel = `${metadata.modeLabel} · ${metadata.tuningLabel} · ${metadata.signature} · ${shortDate}`;
  ctx.fillText(rightLabel, width - padX, height - barHeight / 2);
  ctx.restore();

  return out;
}
