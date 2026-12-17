// Original WonderLab canvas effects. No third-party footage or template assets.
export const BODY_EFFECTS = [
  {
    id: "bloom",
    title: "Bloom Garden",
    description: "Flowers follow your shoulders and hands.",
    accent: "#f9a7dc",
    sticker: "birthday",
  },
  {
    id: "starlight",
    title: "Starlight Motion",
    description: "A trail of stars moves with your arms.",
    accent: "#8de8fb",
    sticker: "new-year",
  },
  {
    id: "festival",
    title: "Festival Glow",
    description: "Bright confetti dances around your pose.",
    accent: "#f8c96c",
    sticker: "sinhala-hindu-new-year",
  },
];
export function bodyEffect(id) {
  return BODY_EFFECTS.find((effect) => effect.id === id) || BODY_EFFECTS[0];
}

export function visiblePoint(points, index) {
  const point = points?.[index];
  return point &&
    (point.visibility ?? 1) > 0.5 &&
    Number.isFinite(point.x) &&
    Number.isFinite(point.y)
    ? point
    : null;
}

function flower(ctx, x, y, radius, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.ellipse(
      0,
      -radius * 0.65,
      radius * 0.36,
      radius * 0.65,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fillStyle = color;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = "#ffe780";
  ctx.fill();
  ctx.restore();
}
function star(ctx, x, y, radius, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.43 : radius;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.shadowBlur = 15;
  ctx.shadowColor = color;
  ctx.fill();
  ctx.restore();
}

export function drawBodyEffect(ctx, points, effectId, time, width, height) {
  ctx.clearRect(0, 0, width, height);
  const effect = bodyEffect(effectId);
  const anchors = [11, 12, 13, 14, 15, 16, 23, 24];
  anchors.forEach((index, order) => {
    const point = visiblePoint(points, index);
    if (!point) return;
    const x = point.x * width,
      y = point.y * height;
    // Keep ornaments within the frame; no face landmarks or identity data used.
    for (let i = 0; i < (index === 15 || index === 16 ? 5 : 3); i++) {
      const phase = time * 0.0018 + order * 1.9 + i * 2.1;
      const distance = 15 + i * 21;
      const px = Math.max(0, Math.min(width, x + Math.cos(phase) * distance));
      const py = Math.max(
        0,
        Math.min(height, y + Math.sin(phase * 0.8) * distance),
      );
      const radius = 7 + (i % 3) * 3;
      if (effect.id === "bloom")
        flower(ctx, px, py, radius, i % 2 ? "#f5b4ed" : "#91e8d6", phase);
      else if (effect.id === "starlight")
        star(ctx, px, py, radius, i % 2 ? "#88eaff" : "#fff7a6", phase);
      else {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(phase);
        ctx.fillStyle = ["#ffbd68", "#ee7ad8", "#7be3c5", "#8cc9ff"][i % 4];
        ctx.fillRect(-radius / 2, -radius / 2, radius, radius * 1.8);
        ctx.restore();
      }
    }
  });
}
