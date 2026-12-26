import {
  resolvePosterColors,
  type PosterDraft,
  type PosterTemplate,
} from '../data/miguelStudio';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(' ');
        current = rest;
        break;
      }
    }
  }
  lines.push(current);
  return lines.slice(0, maxLines);
}

export async function renderPosterToPngDataUrl(
  draft: PosterDraft,
  template: PosterTemplate,
  scale = 1
): Promise<string> {
  const width = Math.round(900 * scale);
  const height = Math.round(1125 * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const s = (n: number) => n * scale;
  const colors = resolvePosterColors(draft, template);

  // 1. FUNDO
  const bgImg = await loadImage(template.bgImage);
  if (bgImg) {
    drawCoverImage(ctx, bgImg, 0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, template.fallbackGradient[0]);
    grad.addColorStop(1, template.fallbackGradient[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Detalhe geométrico limpo para modelos sem foto de fundo
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.arc(width * 0.84, height * 0.16, s(210), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(width * 0.14, height * 0.78, s(240), 0, Math.PI * 2);
    ctx.fill();
  }

  // Scrim de contraste para legibilidade impecável
  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  if (template.isLightBg) {
    scrim.addColorStop(0, 'rgba(255,255,255,0.52)');
    scrim.addColorStop(0.45, 'rgba(255,255,255,0.22)');
    scrim.addColorStop(1, 'rgba(255,255,255,0.75)');
  } else {
    scrim.addColorStop(0, 'rgba(2,6,23,0.62)');
    scrim.addColorStop(0.45, 'rgba(2,6,23,0.18)');
    scrim.addColorStop(1, 'rgba(2,6,23,0.82)');
  }
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width, height);

  const isCenter = draft.alignment === 'center';
  const padX = s(64);
  const textX = isCenter ? width / 2 : padX;
  ctx.textAlign = isCenter ? 'center' : 'left';
  ctx.textBaseline = 'top';

  // Etiqueta discreta do tema
  ctx.font = `700 ${s(22)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = colors.accentColor;
  ctx.fillText(template.category.toUpperCase(), textX, s(56));

  // TÍTULO GRANDE
  const scaledTitleSize = Math.round(draft.titleSize * 1.55);
  ctx.font = `800 ${s(scaledTitleSize)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = colors.titleColor;
  const titleLines = wrapLines(
    ctx,
    draft.eventTitle.trim() || 'TÍTULO DO CARTAZ',
    width - padX * 2,
    2
  );
  let yCursor = s(96);
  for (const line of titleLines) {
    ctx.fillText(line, textX, yCursor);
    yCursor += s(scaledTitleSize * 1.12);
  }

  // Subtítulo curto
  if (draft.subtitle.trim()) {
    ctx.font = `600 ${s(25)}px "DM Sans", sans-serif`;
    ctx.fillStyle = template.isLightBg ? '#334155' : 'rgba(241, 245, 249, 0.92)';
    ctx.fillText(draft.subtitle.trim().slice(0, 56), textX, yCursor + s(8));
  }

  // 2. PESSOA RECORTADA / FOTO PRINCIPAL
  const personImg = await loadImage(draft.personPhoto);
  const photoAreaTop = s(310);
  const photoSize = s(370);
  const photoX = (width - photoSize) / 2;

  if (personImg) {
    ctx.save();
    if (draft.photoFrame === 'circle') {
      ctx.beginPath();
      ctx.arc(width / 2, photoAreaTop + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      drawCoverImage(ctx, personImg, photoX, photoAreaTop, photoSize, photoSize);
      ctx.restore();

      ctx.strokeStyle = colors.accentColor;
      ctx.lineWidth = s(8);
      ctx.beginPath();
      ctx.arc(width / 2, photoAreaTop + photoSize / 2, photoSize / 2, 0, Math.PI * 2);
      ctx.stroke();
    } else if (draft.photoFrame === 'rounded') {
      drawRoundedRect(ctx, photoX, photoAreaTop, photoSize, photoSize, s(36));
      ctx.clip();
      drawCoverImage(ctx, personImg, photoX, photoAreaTop, photoSize, photoSize);
      ctx.restore();

      ctx.strokeStyle = colors.accentColor;
      ctx.lineWidth = s(6);
      drawRoundedRect(ctx, photoX, photoAreaTop, photoSize, photoSize, s(36));
      ctx.stroke();
    } else {
      // Modo recortado sem moldura (mantém proporção original com transparência)
      const ratio = Math.min(photoSize / personImg.width, (photoSize * 1.15) / personImg.height);
      const dw = personImg.width * ratio;
      const dh = personImg.height * ratio;
      ctx.drawImage(personImg, (width - dw) / 2, photoAreaTop + (photoSize - dh) / 2, dw, dh);
      ctx.restore();
    }
  } else {
    // Silhueta limpa indicando onde entra a foto recortada
    ctx.save();
    ctx.strokeStyle = template.isLightBg ? 'rgba(15,23,42,0.22)' : 'rgba(255,255,255,0.35)';
    ctx.setLineDash([s(10), s(10)]);
    ctx.lineWidth = s(4);
    ctx.beginPath();
    ctx.arc(width / 2, photoAreaTop + photoSize / 2, photoSize * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `600 ${s(24)}px "DM Sans", sans-serif`;
    ctx.fillStyle = template.isLightBg ? '#475569' : 'rgba(255,255,255,0.85)';
    ctx.textAlign = 'center';
    ctx.fillText('Espaço da Pessoa Recortada', width / 2, photoAreaTop + photoSize / 2 - s(14));
    ctx.restore();
  }

  // Nome da Pessoa em Destaque
  if (draft.personName.trim()) {
    ctx.textAlign = isCenter ? 'center' : 'left';
    ctx.font = `800 ${s(34)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = colors.accentColor;
    ctx.fillText(draft.personName.trim().slice(0, 36), textX, s(714));
  }

  // 3. BLOCO ORGANIZADO DOS DADOS (Data, Hora, Local, Telefone)
  const boxX = s(56);
  const boxY = s(784);
  const boxW = width - s(112);
  const boxH = s(266);

  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, s(28));
  ctx.fillStyle = colors.cardBg;
  ctx.fill();
  ctx.strokeStyle = template.isLightBg ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = s(2);
  ctx.stroke();
  ctx.restore();

  const innerX = isCenter ? width / 2 : boxX + s(34);
  ctx.textAlign = isCenter ? 'center' : 'left';

  ctx.font = `700 ${s(32)}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillStyle = colors.accentColor;
  const dateAndTime = [draft.dateText.trim(), draft.timeText.trim()].filter(Boolean).join(' · ');
  ctx.fillText(dateAndTime || 'Data · Horário', innerX, boxY + s(38));

  ctx.font = `600 ${s(28)}px "DM Sans", sans-serif`;
  ctx.fillStyle = colors.cardText;
  ctx.fillText(draft.locationText.trim() || 'Local do evento', innerX, boxY + s(106));

  ctx.font = `600 ${s(24)}px "JetBrains Mono", monospace`;
  ctx.fillStyle = template.isLightBg ? '#475569' : 'rgba(226,232,240,0.92)';
  ctx.fillText(
    draft.phoneText.trim() ? `Contato: ${draft.phoneText.trim()}` : 'Telefone de contato',
    innerX,
    boxY + s(176)
  );

  // Rodapé discreto
  ctx.textAlign = 'center';
  ctx.font = `600 ${s(17)}px "DM Sans", sans-serif`;
  ctx.fillStyle = template.isLightBg ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.65)';
  ctx.fillText('Arte criada na Oficina do Miguel', width / 2, height - s(46));

  // MARCA D'ÁGUA DE PRÉVIA PROTEGIDA
  if (draft.watermarkOn) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${s(46)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillStyle = template.isLightBg ? 'rgba(15, 23, 42, 0.16)' : 'rgba(255, 255, 255, 0.24)';

    for (let row = -320; row <= 320; row += 190) {
      ctx.fillText('PRÉVIA PROTEGIDA · MIGUEL', 0, s(row));
    }
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
