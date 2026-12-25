import * as THREE from 'three'
import type { FaceStickerId } from '../data/faceStickers'

const TEX_SIZE = 512

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + rad, y)
  ctx.arcTo(x + w, y, x + w, y + h, rad)
  ctx.arcTo(x + w, y + h, x, y + h, rad)
  ctx.arcTo(x, y + h, x, y, rad)
  ctx.arcTo(x, y, x + w, y, rad)
  ctx.closePath()
}

function drawGitHub(ctx: CanvasRenderingContext2D) {
  // Deep charcoal circle badge
  ctx.fillStyle = '#161b22'
  ctx.beginPath()
  ctx.arc(256, 256, 166, 0, Math.PI * 2)
  ctx.fill()

  // Crisp subtle inner ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.lineWidth = 4
  ctx.stroke()

  // Classic Octocat silhouette in crisp white
  ctx.save()
  ctx.translate(256, 260)
  ctx.scale(1.18, 1.18)
  ctx.fillStyle = '#ffffff'

  // Head
  ctx.beginPath()
  ctx.ellipse(0, -14, 72, 62, 0, 0, Math.PI * 2)
  ctx.fill()

  // Left ear
  ctx.beginPath()
  ctx.moveTo(-54, -46)
  ctx.quadraticCurveTo(-72, -92, -32, -74)
  ctx.quadraticCurveTo(-18, -66, -24, -44)
  ctx.closePath()
  ctx.fill()

  // Right ear
  ctx.beginPath()
  ctx.moveTo(54, -46)
  ctx.quadraticCurveTo(72, -92, 32, -74)
  ctx.quadraticCurveTo(18, -66, 24, -44)
  ctx.closePath()
  ctx.fill()

  // Torso / shoulders
  ctx.beginPath()
  ctx.moveTo(-36, 36)
  ctx.quadraticCurveTo(-48, 72, -44, 108)
  ctx.lineTo(44, 108)
  ctx.quadraticCurveTo(48, 72, 36, 36)
  ctx.closePath()
  ctx.fill()

  // Curved left tail (classic Octocat hook)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 18
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-36, 82)
  ctx.bezierCurveTo(-72, 86, -80, 62, -98, 56)
  ctx.stroke()

  // Cute dark face inner cutout with two bright eyes
  ctx.fillStyle = '#161b22'
  ctx.beginPath()
  ctx.ellipse(0, -6, 46, 32, 0, 0, Math.PI * 2)
  ctx.fill()

  // Bright eyes
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(-18, -8, 8, 11, 0, 0, Math.PI * 2)
  ctx.ellipse(18, -8, 8, 11, 0, 0, Math.PI * 2)
  ctx.fill()

  // Subtle nose dot
  ctx.beginPath()
  ctx.arc(0, 6, 3.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawGoogleCloud(ctx: CanvasRenderingContext2D) {
  // Crisp white backing disc inside the cloud silhouette so the icon reads cleanly on skin
  ctx.save()
  ctx.translate(256, 266)

  // Draw the iconic 4-color Google Cloud ring mark
  const drawArcBand = (
    cx: number,
    cy: number,
    r: number,
    start: number,
    end: number,
    color: string,
    width: number
  ) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(cx, cy, r, start, end)
    ctx.stroke()
  }

  // Soft white interior fill for the cloud body
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, -30, 88, 0, Math.PI * 2)
  ctx.arc(-84, 34, 62, 0, Math.PI * 2)
  ctx.arc(84, 34, 62, 0, Math.PI * 2)
  ctx.fillRect(-84, 24, 168, 72)
  ctx.fill()

  const W = 40
  // Red top-left arch
  drawArcBand(0, -28, 76, Math.PI * 1.05, Math.PI * 1.82, '#EA4335', W)
  // Blue right cloud lobe
  drawArcBand(78, 30, 56, -Math.PI * 0.45, Math.PI * 0.5, '#4285F4', W)
  // Yellow left cloud lobe
  drawArcBand(-78, 30, 56, Math.PI * 0.5, Math.PI * 1.45, '#FBBC05', W)
  // Green bottom bar
  ctx.strokeStyle = '#34A853'
  ctx.lineWidth = W
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-76, 86)
  ctx.lineTo(76, 86)
  ctx.stroke()

  // Blue connector accent on top right
  drawArcBand(0, -28, 76, Math.PI * 1.76, Math.PI * 2.02, '#4285F4', W)

  // Clean white center cutout so the cloud ring pops unmistakably
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(0, -28, 48, 0, Math.PI * 2)
  ctx.arc(-74, 30, 32, 0, Math.PI * 2)
  ctx.arc(74, 30, 32, 0, Math.PI * 2)
  ctx.fillRect(-74, 16, 148, 46)
  ctx.fill()

  ctx.restore()
}

function drawAWS(ctx: CanvasRenderingContext2D) {
  // Rounded dark navy badge
  roundedRect(ctx, 76, 118, 360, 276, 56)
  const grad = ctx.createLinearGradient(76, 118, 436, 394)
  grad.addColorStop(0, '#232f3e')
  grad.addColorStop(1, '#131a22')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.strokeStyle = 'rgba(255, 153, 0, 0.35)'
  ctx.lineWidth = 4
  ctx.stroke()

  // Crisp "aws" wordmark
  ctx.fillStyle = '#ffffff'
  ctx.font = '800 132px "Helvetica Neue", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('aws', 256, 224)

  // Iconic orange smile arrow
  ctx.strokeStyle = '#FF9900'
  ctx.lineWidth = 18
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(132, 306)
  ctx.quadraticCurveTo(252, 366, 366, 304)
  ctx.stroke()

  // Arrowhead tip on the right
  ctx.fillStyle = '#FF9900'
  ctx.beginPath()
  ctx.moveTo(342, 294)
  ctx.lineTo(382, 298)
  ctx.lineTo(368, 336)
  ctx.closePath()
  ctx.fill()
}

function drawLinux(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.translate(256, 260)

  // Crisp penguin body (Tux)
  ctx.fillStyle = '#181a1f'
  ctx.beginPath()
  ctx.ellipse(0, 14, 116, 142, 0, 0, Math.PI * 2)
  ctx.fill()

  // Head
  ctx.beginPath()
  ctx.arc(0, -86, 80, 0, Math.PI * 2)
  ctx.fill()

  // Left & right flippers
  ctx.beginPath()
  ctx.ellipse(-112, 24, 34, 86, 0.28, 0, Math.PI * 2)
  ctx.ellipse(112, 24, 34, 86, -0.28, 0, Math.PI * 2)
  ctx.fill()

  // Bright white belly
  ctx.fillStyle = '#f8fafc'
  ctx.beginPath()
  ctx.ellipse(0, 36, 78, 102, 0, 0, Math.PI * 2)
  ctx.fill()

  // White eye patches
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.ellipse(-28, -94, 24, 30, -0.08, 0, Math.PI * 2)
  ctx.ellipse(28, -94, 24, 30, 0.08, 0, Math.PI * 2)
  ctx.fill()

  // Pupils + highlights
  ctx.fillStyle = '#111827'
  ctx.beginPath()
  ctx.ellipse(-22, -92, 11, 14, 0, 0, Math.PI * 2)
  ctx.ellipse(22, -92, 11, 14, 0, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(-19, -97, 4, 0, Math.PI * 2)
  ctx.arc(25, -97, 4, 0, Math.PI * 2)
  ctx.fill()

  // Iconic Tux golden-orange beak
  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.moveTo(-36, -64)
  ctx.quadraticCurveTo(0, -76, 36, -64)
  ctx.quadraticCurveTo(0, -24, -36, -64)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 4
  ctx.stroke()

  // Webbed feet
  ctx.fillStyle = '#f59e0b'
  ctx.beginPath()
  ctx.ellipse(-56, 140, 48, 22, -0.14, 0, Math.PI * 2)
  ctx.ellipse(56, 140, 48, 22, 0.14, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d97706'
  ctx.lineWidth = 4
  ctx.stroke()

  ctx.restore()
}

function drawDNA(ctx: CanvasRenderingContext2D) {
  ctx.save()
  ctx.translate(256, 256)
  ctx.rotate(-0.48)

  // Deep biotech capsule backing
  roundedRect(ctx, -104, -182, 208, 364, 104)
  const bg = ctx.createLinearGradient(-104, -182, 104, 182)
  bg.addColorStop(0, '#0b192c')
  bg.addColorStop(1, '#112c38')
  ctx.fillStyle = bg
  ctx.fill()

  const steps = 64
  const amp = 62
  const span = 280
  const rungColors = ['#34d399', '#fbbf24', '#38bdf8', '#f472b6']

  // Base-pair rungs first (so strands weave over them)
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9
    const y = -span / 2 + t * span
    const phase = t * Math.PI * 2.2
    const x1 = Math.sin(phase) * amp
    const x2 = -x1
    ctx.strokeStyle = rungColors[i % rungColors.length]
    ctx.lineWidth = 11
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x1, y)
    ctx.lineTo(x2, y)
    ctx.stroke()
  }

  // Strand A (cyan-teal)
  ctx.strokeStyle = '#2dd4bf'
  ctx.lineWidth = 22
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = -span / 2 + t * span
    const x = Math.sin(t * Math.PI * 2.2) * amp
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Strand B (coral-magenta)
  ctx.strokeStyle = '#fb7185'
  ctx.lineWidth = 22
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = -span / 2 + t * span
    const x = -Math.sin(t * Math.PI * 2.2) * amp
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Highlight dots at strand crossings
  ctx.fillStyle = '#ffffff'
  for (let i = 0; i < 3; i++) {
    const t = (i + 0.25) / 2.2
    const y = -span / 2 + t * span
    ctx.beginPath()
    ctx.arc(0, y, 5, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

function drawNCBI(ctx: CanvasRenderingContext2D) {
  // Clean scientific shield / rounded badge
  roundedRect(ctx, 74, 114, 364, 284, 52)
  const grad = ctx.createLinearGradient(74, 114, 438, 398)
  grad.addColorStop(0, '#1e4b8f')
  grad.addColorStop(1, '#0f2750')
  ctx.fillStyle = grad
  ctx.fill()

  // Subtle top accent bar
  ctx.fillStyle = '#38bdf8'
  roundedRect(ctx, 116, 146, 280, 12, 6)
  ctx.fill()

  // Mini double-helix motif on top
  ctx.strokeStyle = '#7dd3fc'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i <= 28; i++) {
    const t = i / 28
    const x = 132 + t * 248
    const y = 194 + Math.sin(t * Math.PI * 4) * 14
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  ctx.strokeStyle = '#34d399'
  ctx.beginPath()
  for (let i = 0; i <= 28; i++) {
    const t = i / 28
    const x = 132 + t * 248
    const y = 194 - Math.sin(t * Math.PI * 4) * 14
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.stroke()

  // Bold NCBI typography
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 108px "Helvetica Neue", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('NCBI', 256, 286)

  // Small subtitle
  ctx.fillStyle = '#bae6fd'
  ctx.font = '700 26px "Helvetica Neue", Arial, sans-serif'
  ctx.fillText('GENOME DB', 256, 356)
}

function drawBLAST(ctx: CanvasRenderingContext2D) {
  // Bioinformatics sequence-alignment sticker
  roundedRect(ctx, 72, 116, 368, 280, 52)
  const grad = ctx.createLinearGradient(72, 116, 440, 396)
  grad.addColorStop(0, '#0f172a')
  grad.addColorStop(1, '#1e293b')
  ctx.fillStyle = grad
  ctx.fill()

  // Bold BLAST header
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 88px "Helvetica Neue", Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('BLAST', 256, 200)

  // Color-coded nucleotide alignment tiles (A T G C)
  const bases = [
    { ch: 'A', col: '#22c55e' },
    { ch: 'T', col: '#ef4444' },
    { ch: 'G', col: '#f59e0b' },
    { ch: 'C', col: '#3b82f6' },
  ]
  const tileW = 64
  const tileH = 64
  const gap = 14
  const startX = 256 - (bases.length * tileW + (bases.length - 1) * gap) / 2

  bases.forEach((b, i) => {
    const x = startX + i * (tileW + gap)
    const y = 264
    roundedRect(ctx, x, y, tileW, tileH, 14)
    ctx.fillStyle = b.col
    ctx.fill()

    ctx.fillStyle = '#ffffff'
    ctx.font = '800 38px "Helvetica Neue", Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(b.ch, x + tileW / 2, y + tileH / 2 + 2)
  })

  // Alignment score bar underneath
  roundedRect(ctx, 116, 348, 280, 14, 7)
  const bar = ctx.createLinearGradient(116, 0, 396, 0)
  bar.addColorStop(0, '#22c55e')
  bar.addColorStop(0.5, '#f59e0b')
  bar.addColorStop(1, '#3b82f6')
  ctx.fillStyle = bar
  ctx.fill()
}

const ART_DRAWERS: Record<FaceStickerId, (ctx: CanvasRenderingContext2D) => void> = {
  github: drawGitHub,
  gcp: drawGoogleCloud,
  aws: drawAWS,
  linux: drawLinux,
  dna: drawDNA,
  ncbi: drawNCBI,
  blast: drawBLAST,
}

/**
 * Generates a 512x512 die-cut vinyl sticker texture with a crisp white contour
 * border, subtle contact shadow, and vivid icon artwork.
 */
export function createDieCutStickerTexture(id: FaceStickerId): THREE.CanvasTexture {
  // 1) Draw raw artwork onto an offscreen canvas
  const art = document.createElement('canvas')
  art.width = TEX_SIZE
  art.height = TEX_SIZE
  const artCtx = art.getContext('2d')!
  ART_DRAWERS[id](artCtx)

  // 2) Build a solid dilated silhouette for the die-cut white vinyl border
  const mask = document.createElement('canvas')
  mask.width = TEX_SIZE
  mask.height = TEX_SIZE
  const maskCtx = mask.getContext('2d')!

  const radii = [22, 13]
  const samples = 36
  for (const r of radii) {
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2
      maskCtx.drawImage(art, Math.cos(a) * r, Math.sin(a) * r)
    }
  }
  maskCtx.drawImage(art, 0, 0)

  // Tint the dilated silhouette to warm die-cut vinyl white
  maskCtx.globalCompositeOperation = 'source-in'
  maskCtx.fillStyle = '#f7f5f0'
  maskCtx.fillRect(0, 0, TEX_SIZE, TEX_SIZE)

  // 3) Composite final sticker with subtle edge shadow + vinyl white border + artwork
  const out = document.createElement('canvas')
  out.width = TEX_SIZE
  out.height = TEX_SIZE
  const outCtx = out.getContext('2d')!

  // Soft contact rim shadow so the sticker reads physically adhered to skin
  outCtx.save()
  outCtx.shadowColor = 'rgba(12, 14, 20, 0.42)'
  outCtx.shadowBlur = 10
  outCtx.shadowOffsetX = 0
  outCtx.shadowOffsetY = 4
  outCtx.drawImage(mask, 0, 0)
  outCtx.restore()

  // Crisp vinyl border on top of shadow
  outCtx.drawImage(mask, 0, 0)

  // Crisp artwork centered inside the die-cut white contour
  outCtx.drawImage(art, 0, 0)

  const tex = new THREE.CanvasTexture(out)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  return tex
}
