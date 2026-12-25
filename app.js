{
  const $ = (id) => document.getElementById(id);
  // Ilustración: molino en corte
  const cx = 270, cy = 250, R = 205;
  const pol = (r, deg) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)].map((n) => n.toFixed(1));
  };
  const ring = (n, f) => Array.from({ length: n }, (_, i) => f((i * 360) / n)).join("");
  const bolts = ring(24, (d) => { const [x, y] = pol(R - 13, d); return `<circle cx="${x}" cy="${y}" r="5"/>`; });
  const lifters = ring(16, (d) => `<path d="M-13 0L-8 -24H8L13 0Z" transform="translate(${pol(R - 27, d)}) rotate(${d - 90})"/>`);
  const teeth = ring(48, (d) => `<rect x="-7" y="-10" width="14" height="13" transform="translate(${pol(R + 3, d)}) rotate(${d + 90})"/>`);

  // Carga de mineral: pseudoaleatorio fijo para que el dibujo no cambie en cada visita
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rock = (x, y, r, c) => {
    const pts = Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * 6.283, q = r * (0.78 + rnd() * 0.35);
      return `${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`;
    });
    return `<polygon points="${pts.join(" ")}" class="${c}"/>`;
  };
  let rocks = "";
  for (let i = 0; i < 190; i++) {
    const x = 105 + rnd() * 330, y = 215 + rnd() * 210;
    const surface = 330 - (x - 270) * 0.55;
    if (y > surface && Math.hypot(x - cx, y - cy) < 158) rocks += rock(x, y, 10 + rnd() * 13, ["r1", "r2", "r3"][i % 3]);
  }
  const falling = [[372, 208, 12], [340, 182, 9], [300, 190, 11], [262, 218, 8], [225, 262, 10], [318, 228, 7]]
    .map(([x, y, r], i) => rock(x, y, r, ["r1", "r3"][i % 2])).join("");

  // Señal de vibración que sale del descanso
  let sig = `M${cx} ${cy}H470`;
  for (let x = 474; x <= 640; x += 6) {
    const t = (x - 474) / 166;
    const amp = 8 + 62 * Math.exp(-(((t - 0.55) / 0.16) ** 2));
    sig += `L${x} ${(cy + amp * Math.sin(x * 1.9)).toFixed(1)}`;
  }

  $("molino").innerHTML = `
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d5f63"/><stop offset="1" stop-color="#17292d"/></linearGradient>
      <clipPath id="in"><circle cx="${cx}" cy="${cy}" r="${R - 27}"/></clipPath>
    </defs>
    <path class="sombra" d="M40 492H600L560 520H0Z"/>
    <path class="base" d="M95 492L150 385H390L445 492Z"/>
    <path class="base2" d="M390 385L445 492H375L335 385Z"/>
    <g class="gira"><g class="corona">${teeth}</g>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#g)"/>
      <g class="pernos">${bolts}</g></g>
    <circle class="hueco" cx="${cx}" cy="${cy}" r="${R - 27}"/>
    <g clip-path="url(#in)">${rocks}${falling}</g>
    <g class="gira lift">${lifters}</g>
    <path class="brillo" d="M${pol(R - 5, 190)}A${R - 5} ${R - 5} 0 0 1 ${pol(R - 5, 285)}"/>
    <path class="senal" d="${sig}"/>
    <circle class="eje" cx="${cx}" cy="${cy}" r="15"/>`;
}
