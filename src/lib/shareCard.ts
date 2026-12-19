import { getLeagueLabel, LeagueName } from "@/lib/gamification";

export interface ShareCardData {
  displayName: string;
  totalXp: number;
  streak: number;
  level: number;
  levelTitle: string;
  leagueName: LeagueName;
  nextLeague: LeagueName | null;
  leagueProgressPct: number;
  locale?: "pt-BR" | "en-GB";
}

const LEAGUE_PALETTE: Record<
  LeagueName,
  { accent: string; bg: string; border: string; label: string }
> = {
  Bronze: {
    accent: "#f59e0b",
    bg: "rgba(217, 119, 6, 0.20)",
    border: "rgba(245, 158, 11, 0.55)",
    label: "Bronze",
  },
  Prata: {
    accent: "#e2e8f0",
    bg: "rgba(148, 163, 184, 0.22)",
    border: "rgba(226, 232, 240, 0.55)",
    label: "Prata",
  },
  Ouro: {
    accent: "#fde047",
    bg: "rgba(234, 179, 8, 0.22)",
    border: "rgba(253, 224, 71, 0.60)",
    label: "Ouro",
  },
  Mithril: {
    accent: "#67e8f9",
    bg: "rgba(6, 182, 212, 0.22)",
    border: "rgba(103, 232, 249, 0.60)",
    label: "Mithril",
  },
  Valinor: {
    accent: "#d8b4fe",
    bg: "rgba(168, 85, 247, 0.24)",
    border: "rgba(216, 180, 254, 0.65)",
    label: "Valinor",
  },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function renderShareCardBlob(data: ShareCardData): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new Error("Canvas rendering requires a browser environment.");
  }

  const size = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not initialize 2D canvas context.");
  }

  const effectiveLocale = data.locale ?? "pt-BR";
  const isEn = effectiveLocale === "en-GB";
  const palette = LEAGUE_PALETTE[data.leagueName] ?? LEAGUE_PALETTE.Bronze;
  const leagueLabel = getLeagueLabel(data.leagueName, effectiveLocale);
  const nextLeagueLabel = data.nextLeague
    ? getLeagueLabel(data.nextLeague, effectiveLocale)
    : null;

  // 1. Fundo esmeralda profundo
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, "#091712");
  bgGrad.addColorStop(0.5, "#10261e");
  bgGrad.addColorStop(1, "#0c1d17");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // 2. Brilho radial dourado central
  const glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 520);
  glow.addColorStop(0, "rgba(251, 191, 36, 0.14)");
  glow.addColorStop(0.55, "rgba(16, 185, 129, 0.06)");
  glow.addColorStop(1, "rgba(9, 23, 18, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // 3. Estrelas sutis decorativas
  const stars = [
    [130, 170, 2.5, 0.45],
    [940, 190, 3, 0.5],
    [210, 880, 2, 0.35],
    [880, 840, 2.5, 0.45],
    [175, 510, 2, 0.3],
    [910, 490, 2.2, 0.35],
  ];
  for (const [sx, sy, sr, sa] of stars) {
    ctx.fillStyle = `rgba(253, 230, 138, ${sa})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Moldura ornamental dupla
  ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 42, 42, size - 84, size - 84, 38);
  ctx.stroke();

  ctx.strokeStyle = "rgba(251, 191, 36, 0.16)";
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 60, 60, size - 120, size - 120, 28);
  ctx.stroke();

  // 5. Topo: emblema NEO-QUENYA + nome do usuário
  ctx.textAlign = "center";
  ctx.fillStyle = "#fde68a";
  ctx.font = "700 26px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText("✦  NEO-QUENYA  ✦", size / 2, 132);

  const safeName = (data.displayName || (isEn ? "Elvish Learner" : "Estudante de Quenya")).trim();
  ctx.fillStyle = "rgba(236, 253, 245, 0.88)";
  ctx.font = "600 32px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(safeName.slice(0, 28), size / 2, 192);

  // 6. Pílula da Liga
  const leaguePillText = isEn
    ? `LEAGUE • ${leagueLabel.toUpperCase()}`
    : `LIGA • ${leagueLabel.toUpperCase()}`;
  ctx.font = "700 24px system-ui, -apple-system, Segoe UI, sans-serif";
  const pillWidth = Math.max(300, ctx.measureText(leaguePillText).width + 76);
  const pillX = (size - pillWidth) / 2;
  const pillY = 250;

  ctx.fillStyle = palette.bg;
  drawRoundedRect(ctx, pillX, pillY, pillWidth, 58, 29);
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = palette.accent;
  ctx.fillText(leaguePillText, size / 2, pillY + 38);

  // 7. Nível em destaque + título élfico
  ctx.fillStyle = "#fffbeb";
  ctx.font = "800 96px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    isEn ? `Level ${data.level}` : `Nível ${data.level}`,
    size / 2,
    435
  );

  ctx.fillStyle = "#fcd34d";
  ctx.font = "600 38px Georgia, serif";
  ctx.fillText(data.levelTitle, size / 2, 496);

  // Divisor sutil
  ctx.strokeStyle = "rgba(251, 191, 36, 0.25)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(220, 545);
  ctx.lineTo(size - 220, 545);
  ctx.stroke();

  // 8. Três blocos de métricas (XP Total, Liga, Ofensiva)
  const cardW = 276;
  const cardH = 180;
  const gap = 30;
  const startX = (size - (cardW * 3 + gap * 2)) / 2;
  const cardY = 595;

  const metrics = [
    {
      label: isEn ? "TOTAL XP" : "XP TOTAL",
      value: `${data.totalXp}`,
      color: "#fde68a",
    },
    {
      label: isEn ? "LEAGUE" : "LIGA",
      value: leagueLabel,
      color: palette.accent,
    },
    {
      label: isEn ? "STREAK" : "OFENSIVA",
      value: `${data.streak}d`,
      color: "#fdba74",
    },
  ];

  metrics.forEach((metric, index) => {
    const cx = startX + index * (cardW + gap);
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    drawRoundedRect(ctx, cx, cardY, cardW, cardH, 24);
    ctx.fill();
    ctx.strokeStyle = "rgba(251, 191, 36, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "rgba(209, 250, 229, 0.72)";
    ctx.font = "700 20px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(metric.label, cx + cardW / 2, cardY + 58);

    ctx.fillStyle = metric.color;
    ctx.font = "800 50px system-ui, -apple-system, Segoe UI, sans-serif";
    ctx.fillText(metric.value, cx + cardW / 2, cardY + 130);
  });

  // 9. Barra de progresso da liga
  const barW = 740;
  const barH = 18;
  const barX = (size - barW) / 2;
  const barY = 855;

  ctx.fillStyle = "rgba(255, 255, 255, 0.10)";
  drawRoundedRect(ctx, barX, barY, barW, barH, 9);
  ctx.fill();

  const pct = Math.max(4, Math.min(100, data.leagueProgressPct));
  ctx.fillStyle = palette.accent;
  drawRoundedRect(ctx, barX, barY, (barW * pct) / 100, barH, 9);
  ctx.fill();

  ctx.fillStyle = "rgba(236, 253, 245, 0.75)";
  ctx.font = "600 22px system-ui, -apple-system, Segoe UI, sans-serif";
  const progressText = nextLeagueLabel
    ? isEn
      ? `Next league: ${nextLeagueLabel} (${Math.round(data.leagueProgressPct)}%)`
      : `Próxima liga: ${nextLeagueLabel} (${Math.round(data.leagueProgressPct)}%)`
    : isEn
      ? "Highest league of Valinor reached!"
      : "Liga máxima de Valinor alcançada!";
  ctx.fillText(progressText, size / 2, barY + 54);

  // 10. Rodapé
  ctx.fillStyle = "rgba(253, 230, 138, 0.75)";
  ctx.font = "600 24px system-ui, -apple-system, Segoe UI, sans-serif";
  ctx.fillText(
    isEn
      ? "✦ Learn Neo-Quenya • Aiya! ✦"
      : "✦ Aprenda Neo-Quenya • Aiya! ✦",
    size / 2,
    982
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error("Failed to export share card PNG."));
      }
    }, "image/png");
  });
}
