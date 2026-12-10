// Personajes provisionales en el estilo plano de la ilustración de Manolo,
// hasta tener los retratos generados. Cada uno: camisa, pelo, peinado y detalles.
const PAL = { papel: '#F1EDE7', suelo: '#E4DDD4', salvia: '#AABDB0', salvia2: '#C4CFC7', maceta: '#DCD2CA', piel: '#FEBA8F', piel2: '#F3A57B', vaquero: '#52758C', marino: '#213951' };

const ASPECTO = {
  paqui:    { camisa: '#D98E8E', pelo: '#6B4A3A', peinado: 'mono' },
  lucia:    { camisa: '#7FA08E', pelo: '#3A2C26', peinado: 'largo', gafas: true },
  fermin:   { camisa: '#2E4157', pelo: '#A8A39D', peinado: 'corto', corbata: '#B8574A', americana: true },
  paco:     { camisa: '#F7F3EE', pelo: '#5A4636', peinado: 'calvo', bigote: true, delantal: true },
  pedro:    { camisa: '#52758C', pelo: '#4A3A30', peinado: 'corto', mono: true },
  julian:   { camisa: '#6E8B6A', pelo: '#BDB7AE', peinado: 'corto', bigote: true },
  abuela:   { camisa: '#A68CB0', pelo: '#D8D3CC', peinado: 'mono', gafas: true },
  kevin:    { camisa: '#2B2B2B', pelo: '#2B2B2B', peinado: 'tupe', cadena: true },
  comercial:{ camisa: '#F7F3EE', pelo: '#3A2C26', peinado: 'tupe', corbata: '#B8574A' },
  vane:     { camisa: '#E3B45B', pelo: '#6B4A3A', peinado: 'coleta' },
  ivan:     { camisa: '#5C86B5', pelo: '#3A2C26', peinado: 'corto' },
  suegra:   { camisa: '#8C6A8C', pelo: '#BDB7AE', peinado: 'rizos' },
};

function escenaSVG(quien) {
  // la pared, el suelo y las plantas van en un grupo aparte: si el lugar tiene su imagen, se esconden (.con-lugar)
  const fondo = `<g class="fondo-dibujo"><rect width="300" height="260" fill="${PAL.papel}"/><rect y="205" width="300" height="55" fill="${PAL.suelo}"/>`;
  const planta = `<g><rect x="232" y="168" width="34" height="40" rx="3" fill="${PAL.maceta}"/>
    <path d="M249 170 C 240 140, 222 128, 214 112 C 236 118, 247 138, 249 170Z" fill="${PAL.salvia}"/>
    <path d="M249 170 C 252 136, 268 118, 284 108 C 280 132, 264 150, 249 170Z" fill="${PAL.salvia}"/>
    <path d="M249 170 C 246 128, 250 104, 258 86 C 264 110, 258 140, 249 170Z" fill="${PAL.salvia2}"/></g>
    <g><path d="M20 210 C 14 186, 2 176, -6 168 C 16 170, 24 190, 20 210Z" fill="${PAL.salvia2}"/>
    <path d="M24 210 C 30 184, 44 172, 58 168 C 48 186, 36 198, 24 210Z" fill="${PAL.salvia}"/></g>`;
  if (quien === 'tele') {
    // la tele dibujada (el anuncio de la revolving) se queda siempre con su pared: sin ella, flotaba sobre el salón
    return `<svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMax slice">${fondo.replace(' class="fondo-dibujo"', '')}${planta}</g>
      <rect x="70" y="190" width="160" height="16" rx="3" fill="${PAL.maceta}"/>
      <rect x="82" y="80" width="136" height="104" rx="8" fill="${PAL.marino}"/>
      <rect x="92" y="90" width="116" height="80" rx="4" fill="#3E5F75"/>
      <path d="M100 150 L122 132 L138 142 L160 112 L178 126 L200 104" fill="none" stroke="#F08A7E" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="140" y="184" width="20" height="8" fill="${PAL.marino}"/></svg>`;
  }
  const a = ASPECTO[quien] || ASPECTO.ivan;
  const cx = 140;
  let pelo = '';
  if (a.peinado === 'corto') pelo = `<path d="M${cx-30} 66 C ${cx-30} 36, ${cx+30} 36, ${cx+30} 66 C ${cx+22} 52, ${cx-22} 52, ${cx-30} 66Z" fill="${a.pelo}"/>`;
  if (a.peinado === 'calvo') pelo = `<path d="M${cx-31} 74 C ${cx-33} 60, ${cx-28} 56, ${cx-24} 58 L ${cx-24} 76Z M${cx+31} 74 C ${cx+33} 60, ${cx+28} 56, ${cx+24} 58 L ${cx+24} 76Z" fill="${a.pelo}"/>`;
  if (a.peinado === 'tupe') pelo = `<path d="M${cx-30} 66 C ${cx-32} 30, ${cx+10} 26, ${cx+32} 46 C ${cx+34} 54, ${cx+30} 60, ${cx+30} 66 C ${cx+16} 48, ${cx-20} 50, ${cx-30} 66Z" fill="${a.pelo}"/>`;
  if (a.peinado === 'mono') pelo = `<circle cx="${cx}" cy="34" r="14" fill="${a.pelo}"/><path d="M${cx-31} 72 C ${cx-34} 38, ${cx+34} 38, ${cx+31} 72 C ${cx+24} 54, ${cx-24} 54, ${cx-31} 72Z" fill="${a.pelo}"/>`;
  if (a.peinado === 'rizos') pelo = [[-26,54],[-14,42],[0,38],[14,42],[26,54],[-30,68],[30,68]].map(([dx,dy]) => `<circle cx="${cx+dx}" cy="${dy}" r="12" fill="${a.pelo}"/>`).join('');
  const largo = a.peinado === 'largo' ? `<path d="M${cx-32} 70 C ${cx-36} 30, ${cx+36} 30, ${cx+32} 70 L ${cx+36} 128 L ${cx+18} 128 L ${cx+20} 70 C ${cx+10} 56, ${cx-10} 56, ${cx-20} 70 L ${cx-18} 128 L ${cx-36} 128Z" fill="${a.pelo}"/>` : '';
  const coleta = a.peinado === 'coleta' ? `<path d="M${cx+24} 50 C ${cx+50} 50, ${cx+52} 96, ${cx+40} 116 C ${cx+40} 92, ${cx+34} 72, ${cx+22} 64Z" fill="${a.pelo}"/><path d="M${cx-30} 66 C ${cx-30} 36, ${cx+30} 36, ${cx+30} 66 C ${cx+22} 52, ${cx-22} 52, ${cx-30} 66Z" fill="${a.pelo}"/>` : '';
  const cuerpoColor = a.mono ? PAL.vaquero : a.camisa;
  const cuerpo = `
    <rect x="${cx-34}" y="196" width="26" height="70" rx="6" fill="${PAL.vaquero}"/>
    <rect x="${cx+8}" y="196" width="26" height="70" rx="6" fill="${PAL.vaquero}"/>
    <path d="M${cx-52} 214 C ${cx-60} 160, ${cx-50} 118, ${cx-30} 112 L ${cx+30} 112 C ${cx+50} 118, ${cx+60} 160, ${cx+52} 214Z" fill="${cuerpoColor}"/>
    <path d="M${cx-48} 126 C ${cx-66} 150, ${cx-68} 178, ${cx-60} 198" stroke="${cuerpoColor}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <path d="M${cx+48} 126 C ${cx+70} 140, ${cx+82} 150, ${cx+96} 140" stroke="${cuerpoColor}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <circle cx="${cx-60}" cy="202" r="10" fill="${PAL.piel}"/>
    <ellipse cx="${cx+104}" cy="134" rx="14" ry="10" fill="${PAL.piel}"/>`;
  const extras = [
    a.americana ? `<path d="M${cx-30} 112 L ${cx} 160 L ${cx+30} 112" fill="#F7F3EE"/><path d="M${cx-30} 112 L ${cx-6} 150 L ${cx-20} 214 L ${cx-52} 214 C ${cx-60} 160, ${cx-50} 118, ${cx-30} 112Z M${cx+30} 112 L ${cx+6} 150 L ${cx+20} 214 L ${cx+52} 214 C ${cx+60} 160, ${cx+50} 118, ${cx+30} 112Z" fill="${a.camisa}"/>` : '',
    a.corbata ? `<path d="M${cx-5} 116 L ${cx+5} 116 L ${cx+8} 170 L ${cx} 180 L ${cx-8} 170Z" fill="${a.corbata}"/>` : '',
    a.delantal ? `<path d="M${cx-30} 140 L ${cx+30} 140 L ${cx+34} 214 L ${cx-34} 214Z" fill="${PAL.maceta}"/>` : '',
    a.mono ? `<rect x="${cx-24}" y="128" width="48" height="30" rx="4" fill="#466579"/>` : '',
    a.cadena ? `<path d="M${cx-16} 116 C ${cx-10} 134, ${cx+10} 134, ${cx+16} 116" stroke="#E3B45B" stroke-width="3" fill="none"/>` : '',
  ].join('');
  const cabeza = `
    <rect x="${cx-11}" y="94" width="22" height="22" fill="${PAL.piel2}"/>
    ${largo}
    <ellipse cx="${cx}" cy="72" rx="30" ry="33" fill="${PAL.piel}"/>
    <circle cx="${cx-31}" cy="76" r="6" fill="${PAL.piel2}"/><circle cx="${cx+31}" cy="76" r="6" fill="${PAL.piel2}"/>
    ${pelo}${coleta}
    <circle cx="${cx-11}" cy="72" r="3" fill="${PAL.marino}"/><circle cx="${cx+11}" cy="72" r="3" fill="${PAL.marino}"/>
    ${a.gafas ? `<circle cx="${cx-11}" cy="72" r="8" fill="none" stroke="${PAL.marino}" stroke-width="2"/><circle cx="${cx+11}" cy="72" r="8" fill="none" stroke="${PAL.marino}" stroke-width="2"/><path d="M${cx-3} 72 H ${cx+3}" stroke="${PAL.marino}" stroke-width="2"/>` : ''}
    ${a.bigote ? `<path d="M${cx-14} 88 C ${cx-6} 80, ${cx+6} 80, ${cx+14} 88 C ${cx+6} 86, ${cx-6} 86, ${cx-14} 88Z" fill="${a.pelo === '#BDB7AE' ? '#9C958C' : '#735D4E'}"/>` : ''}
    <path d="M${cx-8} 92 C ${cx-3} 97, ${cx+3} 97, ${cx+8} 92" stroke="#B5543F" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  return `<svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMax slice">${fondo}${planta}</g><g transform="translate(0,-4)">${cuerpo}${extras}${cabeza}</g></svg>`;
}
