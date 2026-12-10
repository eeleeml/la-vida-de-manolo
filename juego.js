(() => {
  const $ = id => document.getElementById(id);
  const EDAD_INI = 35, EDAD_FIN = 67;
  const APORTE = 300;          // cañas al año si aporta
  const PUNTO = 40;            // cañas por punto de Bolsillo al mover dinero
  const COBRA = { banco: ['Fermín', .02], exclusivo: ['Fermín', .038] };
  const PROD = {
    cuenta:     'Quieta en la cuenta',
    indexado:   'En un fondo indexado',
    banco:      'En el fondo del banco',
    exclusivo:  'En el fondo «exclusivo»',
    apalancado: 'En un producto que multiplica por tres',
  };
  const FINALES = {
    juego: { quien: 'lucia', t: 'Por fin, Manolo no fue Manolo', x: 'Se jubila con su objetivo cumplido, sin haber vendido en ninguna caída y sin pagarle la vida a Fermín. En el bar, por primera vez, es Paco quien le pregunta a él. Manolo abre una newsletter nueva: los aciertos de Manolo.',
            real: 'Fin del juego. Lo que lo ha conseguido es lo de siempre: un objetivo claro, comisiones bajas, no vender con miedo y dejar que pase el tiempo.' },
    b0:   { quien: 'paco', t: 'Sin colchón', x: 'Se rompen el coche y la caldera el mismo mes. Sin ahorros a mano, Manolo pide un préstamo con unos intereses de los que dan miedo, y Paco le invita a las cañas por pena.',
            real: 'Antes de invertir conviene tener un colchón para los imprevistos. Así no hay que vender en mal momento ni pedir prestado caro.' },
    b100: { quien: 'fermin', t: 'El cliente favorito de Fermín', x: 'Tanto dinero quieto en la cuenta que Fermín le llama un sábado por la mañana. Manolo sale de la oficina con el fondo más caro del banco y un paraguas de regalo.',
            real: 'Los precios suben cada año (eso es la inflación), así que el dinero parado compra cada vez menos. Y quien lo tiene parado es el cliente perfecto para los productos caros.' },
    c0:   { quien: 'paco', t: 'A vivir al bar', x: 'Paqui ha cambiado la cerradura. Manolo vive ahora en la barra de Paco, entre el servilletero y la tele.',
            real: 'El dinero está para vivir. Un plan que se come la vida en casa tampoco funciona.' },
    c100: { quien: 'paqui', t: 'Manolo, el de casa', x: 'Manolo ya no sale ni a por el pan. Paqui, desesperada, le paga la primera caña para que se vaya un rato al bar.',
            real: 'Cuidar de los tuyos es lo primero. Planificar el dinero sirve precisamente para poder hacerlo sin agobios.' },
    r0:   { quien: 'kevin', t: 'Nadie le escucha', x: 'En el bar cambian de tema cada vez que Manolo habla de dinero. Para recuperar su fama, se apunta a un curso para comprar y vender acciones cada día.',
            real: 'Las decisiones de dinero no se toman para quedar bien en la barra.' },
    r100: { quien: 'tele', t: 'El gurú del barrio', x: 'Medio barrio sigue sus consejos. Manolo abre su propio grupo VIP de consejos, hasta que una carta de la CNMV, que vigila a quien da consejos de inversión, le baja los humos.',
            real: 'Desconfía de los gurús y de las promesas fáciles. Para dar consejos de inversión hay que estar autorizado por la CNMV.' },
    playa: { quien: 'paqui', t: 'Benidorm a los 63', x: 'Manolo y Paqui se jubilan antes de tiempo y se van al bungalow.',
            real: 'Adelantar la jubilación depende de lo que hayas ido construyendo. Cuanto antes empieces, más margen tienes para elegir.' },
    bien: { quien: 'lucia', t: 'Este Manolo no fue como Manolo', x: 'Manolo se jubila con la cartera llena y, por primera vez, no lo cuenta en el bar. Lucía le choca la mano.',
            real: 'Lo que más pesa a la larga: lo que te cobran cada año, no vender cuando todo cae y empezar pronto.' },
    medio: { quien: 'julian', t: 'Un Manolo a medias', x: 'Se jubila, pero el bungalow de Benidorm tendrá que esperar. Julián, el conserje, ya está allí sin haber hecho casi nada.',
            real: 'Lo que más pesa a la larga: lo que te cobran cada año, no vender cuando todo cae y empezar pronto.' },
    mal:  { quien: 'paco', t: 'Manolo de manual', x: 'Se jubila con una cartera que da pena. Lo cuenta en el bar como si hubiera ganado.',
            real: 'Lo que más pesa a la larga: lo que te cobran cada año, no vender cuando todo cae y empezar pronto.' },
  };

  // «A vivir al bar» cuando Paco ya ha cerrado el bar: vive con Paco, y la carta va en el salón
  const C0_SIN_BAR = { t: 'A vivir con Paco', lugar: 'salon',
    x: 'Paqui ha cambiado la cerradura. Como Paco ya cerró el bar, Manolo duerme en su sofá. Se pasan el día viendo la tele que Paco se trajo del bar.' };

  // ---------- Progreso entre vidas (en el navegador; si falla, se juega igual con todo por descubrir) ----------
  const VACIO = { vidas: 0, finales: [], cumplidos: [], desbloq: [], terminado: false, terminos: [] };
  let P = { ...VACIO };
  try { P = Object.assign({ ...VACIO }, JSON.parse(localStorage.getItem('vidaManolo.progreso') || '{}')); } catch (e) {}
  // Lo guardado puede venir de una versión anterior o estropeado: si una lista no es lista,
  // acabar la vida rompería y la pantalla final no saldría nunca.
  ['finales', 'cumplidos', 'desbloq', 'terminos'].forEach(k => { P[k] = Array.isArray(P[k]) ? [...P[k]] : []; });
  P.vidas = Number(P.vidas) || 0; P.terminado = P.terminado === true;
  let probando = false;   // revisando un final desde «Ver los finales»: no se guarda nada
  const guardarP = () => { if (probando) return; try { localStorage.setItem('vidaManolo.progreso', JSON.stringify(P)); } catch (e) {} };
  const tiene = k => P.desbloq.includes(k);
  const BLOQUEABLES = ['lucia', 'kevin', 'pedro'];
  const bloqueado = quien => BLOQUEABLES.includes(quien) && !tiene(quien);
  // una carta tampoco sale si nombra («con») a alguien que aún no ha aparecido
  const fuera = k => bloqueado(k.quien) || (k.con && bloqueado(k.con));
  // Lo que se lleva visto entre vidas, en un ticket de caja como el del dorso de las cartas.
  // No sale hasta acabar la primera vida: se ve por primera vez en la pantalla final, y desde ahí
  // también en la portada. Sin ticket, «Empezar» ocupa toda la fila, con su texto.
  const pintarVistos = () => {
    const filas = [
      ['Finales', P.finales.length, Object.keys(FINALES).length],
      ['Conceptos aprendidos', P.terminos.length, TERMINOS.length],
    ];
    const h = `<div class="ticket"><div class="cab">Vidas de Manolo: ${P.vidas}</div>` +
      filas.map(([n, v, de]) => `<div class="fila"><span>${n}</span><i></i><b>${v}/${de}</b></div>`).join('') + '</div>';
    $('vistos').innerHTML = P.vidas ? h : ''; $('vistos-fin').innerHTML = h;
    $('vistos').parentNode.classList.toggle('sin-ticket', !P.vidas);
  };
  const DESBLOQUEOS = {
    lucia: 'Lucía, la sobrina, empieza a pasarse por casa',
    kevin: 'Kevin abre su academia en el barrio',
    pedro: 'Pedro entra a trabajar en la fábrica de Manolo',
  };

  // ---------- Utilidades ----------
  const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const randn = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  // ---------- Estado ----------
  let S, carta, ocupado = false;

  function nuevaVida(objetivo) {
    const mercado = {};
    for (let e = EDAD_INI; e < EDAD_FIN; e++) mercado[e] = clamp(.05 + .11 * randn(), -.18, .3);
    Object.assign(mercado, { 41: .03, 42: .22, 43: .15, 58: .02, 59: .2, 60: .14 });
    S = {
      edad: EDAD_INI, b: 45, c: 50, r: 50,
      val: 3000, prod: 'cuenta', aporta: false, f: {}, usadas: {}, recientes: [],
      mercado,
      julian: 3000, newsletter: 3000, newsProd: 'banco',
      indice: 1,   // cómo va la bolsa desde los 35, para que las cartas no digan lo que no ha pasado
      pendientes: [], llevado: {}, objetivo,
      vivio: {},   // lo que ha vivido esta vida, para «Conceptos vividos» del final
    };
  }

  // ---------- Elegir carta ----------
  function elegir() {
    const e = S.edad;
    const fija = CARTAS.find(k => k.en === e && !fuera(k) && (!k.si || k.si(S)));
    if (fija) return fija;
    // Consecuencias programadas: salen en cuanto les toca (si siguen teniendo sentido)
    S.pendientes.sort((a, b) => a.edad - b.edad);
    for (let i = 0; i < S.pendientes.length; i++) {
      const pd = S.pendientes[i];
      if (pd.edad > e) break;
      const k = CARTAS.find(c => c.id === pd.id);
      S.pendientes.splice(i, 1); i--;
      // una carta normal que ya salió por sorteo no vuelve por estar programada
      const gastada = k && !k.sigue && (S.usadas[k.id] || 0) >= (k.veces || 1);
      if (k && !gastada && !fuera(k) && (!k.si || k.si(S))) return k;
      if (k && k.reintenta && e < EDAD_FIN - 1) S.pendientes.push({ id: k.id, edad: e + 1 });
    }
    const vale = k => !k.en && !k.sigue && !fuera(k) && (!k.si || k.si(S));
    const ok = k => vale(k) && k.edad && e >= k.edad[0] && e <= k.edad[1] && (S.usadas[k.id] || 0) < (k.veces || 1);
    // Como en Reigns: si un marcador se va a un extremo, la vida responde con cartas de ese extremo
    const urgen = CARTAS.filter(k => k.urge && ok(k) && !S.recientes.includes(k.id));
    if (urgen.length && Math.random() < .5) return urgen[Math.floor(Math.random() * urgen.length)];
    // Si se acaban, nunca se repite una carta de historia (el nieto, el cierre del bar):
    // primero se permite repetir una reciente, y si no, solo las de relleno de la vida diaria.
    let pool = CARTAS.filter(k => ok(k) && !S.recientes.includes(k.id));
    if (!pool.length) pool = CARTAS.filter(ok);
    if (!pool.length) pool = CARTAS.filter(k => vale(k) && k.relleno && !S.recientes.includes(k.id));
    if (!pool.length) pool = CARTAS.filter(k => vale(k) && k.relleno);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ---------- Pintar ----------
  // La hucha de la cartera, dibujada mientras no llega el icono de verdad (ARTE_PROMPTS.md)
  const HUCHA = `<svg viewBox="0 0 64 52" aria-hidden="true">
    <ellipse cx="32" cy="8" rx="5.5" ry="5.5" fill="#E9C46A"/><ellipse cx="32" cy="8" rx="3.2" ry="3.2" fill="#D9AE4E"/>
    <path d="M9 27 C 4 25, 4 20, 8 20" stroke="#E39466" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <rect x="16" y="35" width="8" height="12" rx="3" fill="#E39466"/><rect x="39" y="35" width="8" height="12" rx="3" fill="#E39466"/>
    <ellipse cx="32" cy="29" rx="23" ry="16.5" fill="#F6B48A"/>
    <path d="M19 16 L 22 6 L 29 14 Z" fill="#E39466"/>
    <ellipse cx="54" cy="30" rx="5.5" ry="6.5" fill="#E39466"/><ellipse cx="52.6" cy="28.5" rx="1" ry="1.5" fill="#B8714A"/><ellipse cx="55.6" cy="28.5" rx="1" ry="1.5" fill="#B8714A"/>
    <circle cx="44" cy="23" r="2" fill="#213951"/>
    <rect x="26" y="13.5" width="12" height="2.6" rx="1.3" fill="#B8714A"/></svg>`;
  document.querySelector('.hucha-ico').innerHTML = HUCHA;
  // Color de la mesa según el sitio. Más oscuro que el papel para que la carta se despegue.
  const SITIO = { salon: '#A9937E', cocina: '#B7A385', bar: '#8A6A4F', banco: '#5E7486', fabrica: '#7D8B80',
    terraza: '#A99C66', portal: '#9C8E80', concesionario: '#6E7C8C', playa: '#CFAE7E' };
  // Marcadores: el icono entero y una barrita con el nivel. Se pierde por los dos extremos,
  // así que los dos extremos de la barra van marcados. Por debajo de 20, el icono se vacía.
  const FORMAS = {
    b: { t: 'Bolsillo', img: 'monedero' },
    c: { t: 'Casa',     img: 'casa' },
    r: { t: 'Barra',    img: 'cana' },
  };
  $('medidores').innerHTML = Object.entries(FORMAS).map(([k, f]) =>
    `<div class="medidor" id="m-${k}" title="${f.t}"><i class="punto"></i><div class="icono">
      <img class="lleno" src="assets/arte/iconos/${f.img}_lleno.png" alt="">
      <img class="vacio" src="assets/arte/iconos/${f.img}_vacio.png" alt="">
    </div><div class="barrita"><i></i></div></div>`).join('');

  function pintarBarras(cambios) {
    ['b', 'c', 'r'].forEach(k => {
      const el = $('m-' + k), v = clamp(S[k], 0, 100);
      el.querySelector('.barrita i').style.width = v + '%';
      el.classList.toggle('flojo', v < 20);
      el.classList.toggle('peligro', v < 15 || v > 85);
      if (cambios && cambios[k]) {
        el.classList.remove('sube', 'baja'); void el.offsetWidth;
        el.classList.add(cambios[k] > 0 ? 'sube' : 'baja');
      }
    });
  }
  function previa(op) {
    ['b', 'c', 'r'].forEach(k => {
      const p = $('m-' + k).querySelector('.punto');
      const v = op ? Math.abs(op[k] || 0) + (k === 'b' ? Math.abs(op.mete || 0) : 0) : 0;
      p.className = 'punto' + (v ? (v >= 15 ? ' grande' : ' peque') : '');
    });
  }
  let valMostrado = 0, animCartera = 0;
  function pintarCartera(animar) {
    const desde = valMostrado, hasta = S.val, t0 = performance.now();
    const el = $('cartera');
    if (!animar) { animCartera++; el.textContent = fmt(hasta); valMostrado = hasta; }
    else {
      el.classList.toggle('baja', hasta < desde);
      // si llega otra animación antes de acabar, esta se para: si no, la más vieja pisaba la cifra buena
      const yo = ++animCartera;
      (function paso(t) { if (yo !== animCartera) return; const k = Math.min(1, (t - t0) / 700); const v = desde + (hasta - desde) * k; el.textContent = fmt(v); valMostrado = v; if (k < 1) requestAnimationFrame(paso); else { valMostrado = hasta; el.classList.remove('baja'); } })(t0);
    }
    const O = OBJETIVOS[S.objetivo];
    const pasada = O.edad && S.edad > O.edad && !S.f.cumplido;
    $('meta').parentNode.style.visibility = O.meta && !S.f.cumplido && !pasada ? 'visible' : 'hidden';
    if (O.meta) $('meta').style.width = clamp(S.val / O.meta * 100, 0, 100) + '%';
    const fugas = Object.entries(S.llevado).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]);
    const total = fugas.reduce((t, [, v]) => t + v, 0);
    $('fuga').textContent = total >= 1 ? `−${fmt(total)} se han llevado` : '';
    // La hoja de la cartera, que se abre al pulsar la hucha
    const metaTxt = S.f.cumplido ? 'Cumplido' : pasada ? 'No llegó a tiempo'
      : O.meta ? `${fmt(O.meta)} cañas` + (O.edad ? ` a los ${O.edad}` : ' a los 67') : O.d;
    $('hoja-cuerpo').innerHTML =
      `<div class="hoja-fila"><small>Tiene</small><b>${fmt(S.val)} cañas</b></div>` +
      `<div class="hoja-fila"><small>Dónde está</small>${PROD[S.prod]}${S.aporta ? ', y mete un poco cada mes' : ''}</div>` +
      `<div class="hoja-fila"><small>Objetivo: ${O.t}</small>${metaTxt}` +
        (O.meta && !S.f.cumplido && !pasada ? `<div class="meta-larga"><i style="width:${clamp(S.val / O.meta * 100, 0, 100)}%"></i></div>` : '') + '</div>' +
      (fugas.length ? `<div class="hoja-fila fugas"><small>Se han llevado</small>${fugas.map(([q, v]) => `<b>${q} ${fmt(v)}</b>`).join('')}</div>` : '');
  }
  function pintarEdad() {
    $('edad').textContent = `${S.edad} años`;
  }
  // Qué ficheros existen (se aprende al cargarlos, para no pedir dos veces lo que falta)
  const existe = {};
  function cargar(src, ok, falla) {
    if (existe[src] === false) return falla();
    const im = new Image();
    im.onload = () => { existe[src] = true; ok(im); };
    im.onerror = () => { existe[src] = false; falla(); };
    im.src = src;
  }
  let turnoRetrato = 0;
  // imgCarta: una carta puede traer su propia ilustración (el telediario: bolsa que cae o que sube)
  function retrato(quien, lugar, imgCarta) {
    const p = PERSONAS[quien], e = $('retrato'), yo = ++turnoRetrato;
    lugar = lugar || p.lugar || 'salon';
    const L = LUGARES[lugar];
    $('quien').textContent = p.nombre;
    $('juego').style.setProperty('--sitio', SITIO[lugar] || SITIO.salon);
    e.innerHTML = `<div class="fondo" style="background-color:${L.color}"></div>`;
    e.classList.remove('con-lugar');
    const fondo = e.firstChild;
    const fsrc = `assets/arte/lugares/${lugar}.jpeg`;
    // con la imagen del lugar, el personaje dibujado deja de pintar su pared (ver .con-lugar)
    cargar(fsrc, () => { if (yo === turnoRetrato) { fondo.style.backgroundImage = `url(${fsrc})`; e.classList.add('con-lugar'); } }, () => {});
    const pon = (im, cls) => { if (yo !== turnoRetrato) return; im.alt = ''; im.className = cls; e.appendChild(im); };
    const dibujo = () => { if (yo === turnoRetrato) e.insertAdjacentHTML('beforeend', escenaSVG(quien)); };
    if (imgCarta) return cargar(imgCarta, im => pon(im, 'entera'), dibujo);
    cargar(`assets/arte/recorte/${quien}.png`, im => pon(im, 'persona'),
      () => p.img ? cargar(p.img, im => pon(im, 'entera'), dibujo) : dibujo());
  }
  // Modo de la carta: 'cara' (se elige) o 'dorso' (se lee lo que pasó y se gira)
  let alGirar = null;
  function ponerDorso(texto, accion) {
    alGirar = accion;
    $('girar-t').textContent = texto;
    document.querySelector('.opciones').classList.add('boca-abajo');
  }
  function girar() {
    if (!alGirar) return;
    const a = alGirar; alGirar = null;
    document.querySelector('.opciones').classList.remove('boca-abajo');
    a();
  }
  // Volteo sin animación (al llegar la carta) o con ella (al girar)
  function voltear(bocaAbajo, animar) {
    const g = document.querySelector('.giro'), k = $('carta');
    if (!animar) { g.style.transition = 'none'; k.classList.toggle('volteada', bocaAbajo); void g.offsetWidth; g.style.transition = ''; }
    else k.classList.toggle('volteada', bocaAbajo);
  }
  function entraCarta() {
    const k = $('carta');
    k.style.transition = 'none'; k.style.transform = 'translateY(30px) scale(.96)'; k.style.opacity = '0';
    void k.offsetWidth;
    k.style.transition = 'transform .3s ease-out, opacity .3s'; k.style.transform = ''; k.style.opacity = '1';
  }

  function mostrarCarta(conDorso) {
    carta = elegir();
    if (carta.sola) { carta.izq = carta.op; carta.der = carta.op; }
    document.querySelector('.opciones').classList.toggle('sola', !!carta.sola);
    S.usadas[carta.id] = (S.usadas[carta.id] || 0) + 1;
    S.recientes.push(carta.id); if (S.recientes.length > 4) S.recientes.shift();
    retrato(carta.quien, carta.lugar, carta.img);
    $('texto').textContent = carta.texto;
    $('op-izq-t').textContent = carta.izq.t;
    $('op-der-t').textContent = carta.der.t;
    $('et-izq').textContent = carta.izq.t;
    $('et-der').textContent = carta.der.t;
    voltear(!!conDorso, false);
    entraCarta();
    if (conDorso) ponerDorso('Girar la carta', () => { voltear(false, true); setTimeout(revelar, 300); });
    else revelar();
  }

  // La carta ya está de cara: si trae una caída, pasa ahora
  function revelar() {
    let espera = 0;   // con caída, no se puede elegir hasta que sale su aviso (si no, saldría encima de la carta siguiente)
    if (carta.golpe && S.prod !== 'cuenta') {
      espera = 380;
      S.vivio.caida = (S.vivio.caida || 0) + 1;
      const mult = (S.prod === 'apalancado' ? 3 : 1) * (S.f.prudente ? .5 : 1);
      const perdida = S.val * Math.min(.9, carta.golpe * mult);
      S.val -= perdida;
      const grande = carta.golpe >= .2;   // un susto pequeño no hace reír al bar ni agobia a Paqui
      const dr = !grande ? 0 : S.f.prudente ? -5 : -10, dc = !grande ? 0 : S.b < 20 ? -10 : -5;
      S.r += dr; S.c += dc;
      // Si la caída deja un marcador a cero, la vida acaba aquí, no una carta después
      const muere = S.c <= 0 ? 'c0' : S.r <= 0 ? 'r0' : null;
      // Si la caída acaba la vida, se dice qué marcador se ha roto y se pasa al final con el mismo
      // botón que cuando acaba por una decisión (antes saltaba sola al final, sin explicarlo).
      // El botón sale cuando la cifra ha llegado a la cartera: si no, volaba por encima del final.
      const finCaida = !muere ? null : () => {
        $('texto').insertAdjacentHTML('beforeend', `<span class="consecuencia rompe-caida">${ROMPE[muere]}</span>`);
        ponerDorso('Ver cómo acaba', () => despedir(muere));
      };
      setTimeout(() => { pintarBarras({ r: dr, c: dc }); contarCaida(perdida, grande, finCaida); }, 350);
      if (muere) { caenLosDemas(); return; }   // ocupado se queda en true: no se puede elegir
    }
    caenLosDemas();
    if (espera) setTimeout(() => { ocupado = false; }, espera); else ocupado = false;
  }
  // Los demás de la comparación también viven la caída (también si la caída acaba la vida de
  // Manolo: si no, en el final se comparaba su cartera caída con la de Julián sin caer)
  function caenLosDemas() {
    if (!carta.golpe) return;
    S.indice *= 1 - carta.golpe;
    S.julian *= 1 - carta.golpe;
    if (S.newsProd === 'banco') { S.newsletter *= 1 - carta.golpe; S.newsProd = 'cuenta'; S.newsVuelve = S.edad + 3; }
  }
  // La caída se cuenta en la carta: una línea bajo el texto, y la cifra sale de la esquina de
  // arriba a la derecha de la imagen (ahí no hay nada en ninguna ilustración) y vuela hasta la
  // cartera, que baja cuando llega.
  function contarCaida(perdida, grande, luego) {
    const cifra = '−' + fmt(perdida);
    $('texto').insertAdjacentHTML('beforeend', `<span class="consecuencia">${grande ? 'En el bar se ríen y Paqui se agobia.' : 'De momento, solo es una bajada.'}</span>`);
    const a = $('retrato').getBoundingClientRect(), h = $('cartera').getBoundingClientRect();
    const x0 = a.right - 52, y0 = a.top + 30, dx = h.left + h.width / 2 - x0, dy = h.top + h.height / 2 - y0;
    const el = document.createElement('div');
    el.className = 'vuela'; el.textContent = cifra;
    el.style.left = x0 + 'px'; el.style.top = y0 + 'px';
    document.body.appendChild(el);
    const c = 'translate(-50%, -50%)';
    const an = el.animate([
      { transform: `${c} scale(.5)`, opacity: 0 },
      { transform: `${c} scale(1.2)`, opacity: 1, offset: .16 },
      { transform: `${c} scale(1)`, opacity: 1, offset: .55 },
      { transform: `${c} translate(${dx}px, ${dy}px) scale(.55)`, opacity: .35 },
    ], { duration: 1500, easing: 'ease-in-out' });
    // «luego» (el botón para ir al final) no puede depender solo de que la animación acabe: con la
    // pestaña en segundo plano puede no llegar, y la vida se quedaría sin forma de seguir
    let hecho = false;
    const llega = () => { if (hecho) return; hecho = true; el.remove(); pintarCartera(true); if (luego) luego(); };
    an.onfinish = llega; setTimeout(llega, 1700);
  }

  // La banda de arriba: solo para lo que pasa en el momento (la instrucción, una caída)
  let bandaHasta = null;
  function banda(txt, tipo) {
    const t = $('ticker');
    clearTimeout(bandaHasta);
    t.className = 'ticker ' + (tipo || '');
    t.innerHTML = txt || '';   // los textos son del juego: llevan <b> para la cifra
    if (!txt) return;
    void t.offsetWidth;   // reinicia la animación de entrada
    // se lee en unos segundos; cuanto más largo, más tiempo
    bandaHasta = setTimeout(quitarBanda, 2500 + txt.length * 45);
  }
  function quitarBanda() {
    const t = $('ticker');
    if (!t.textContent) return;
    t.classList.add('fuera');
    bandaHasta = setTimeout(() => { if (t.classList.contains('fuera')) t.textContent = ''; }, 380);
  }
  $('ticker').addEventListener('click', quitarBanda);

  // Cómo le sienta a Manolo lo que ha elegido, en palabras: lo mismo que se ve en los marcadores
  function efectos(op) {
    const b = (op.b || 0) - (op.mete || 0), r = [];
    if (op.c > 0) r.push('En casa, contentos'); if (op.c < 0) r.push('En casa, mala cara');
    if (op.r > 0) r.push('En el bar, gana fama'); if (op.r < 0) r.push('En el bar, pierde fama');
    if (b > 0) r.push('El colchón crece'); if (b < 0) r.push('El colchón baja');
    return r.join(' · ');
  }

  // El dorso: qué eligió, qué pasó por eso y las cuentas del año en el ticket de la caja
  const cifra = v => (v >= 0 ? '+' : '−') + fmt(Math.abs(v));
  // Por qué se acaba la vida, en la última carta: el marcador que se ha vaciado o desbordado
  const ROMPE = {
    b0:   'El bolsillo se ha quedado a cero. Sin colchón, al primer imprevisto no llega.',
    b100: 'Demasiado dinero quieto en el bolsillo. En el banco ya se han dado cuenta.',
    c0:   'En casa se ha acabado la paciencia. Paqui no aguanta más.',
    c100: 'Manolo ya no sale de casa. Ni Paqui le aguanta tanto.',
    r0:   'En el bar ya nadie le hace caso cuando habla de dinero.',
    r100: 'En el bar le escuchan demasiado, y se lo ha creído.',
  };
  function pintarDorso(c) {
    const total = c.chips.reduce((t, x) => t + x.v, 0);
    $('dorso').innerHTML = `<div class="marco"><div class="relato"><p class="elegiste"><small>Elegiste</small>«${c.elegida}»</p>` +
      (c.efectos ? `<p class="efectos">${c.efectos}</p>` : '') +
      c.textos.map(a => `<p class="${a.tipo}">${a.txt}</p>`).join('') +
      c.extra.map(x => `<p class="extra">${x}</p>`).join('') +
      (c.rompe ? `<div class="rompe"><img src="assets/arte/iconos/${FORMAS[c.rompe[0]].img}_${c.rompe.endsWith('100') ? 'lleno' : 'vacio'}.png" alt=""><p>${ROMPE[c.rompe]}</p></div>` : '') +
      `</div><div class="caja-ticket"><div class="ticket"><div class="cab">Año ${c.edad}</div>` +
      c.chips.map(x => `<div class="fila"><span>${x.t}</span><b>${cifra(x.v)}</b></div>`).join('') +
      (c.chips.length > 1 ? `<div class="fila total"><span>Total</span><b>${cifra(total)}</b></div>` : '') +
      '</div></div></div>';
    // si no cabe, se aprieta (ver .dorso.apretado): la carta no se desplaza con el dedo
    const d = $('dorso'), m = d.querySelector('.marco');
    d.classList.remove('apretado');
    if (m.scrollHeight > m.clientHeight + 1) d.classList.add('apretado');
  }

  // ---------- Decidir ----------
  function decidir(lado) {
    if (ocupado) return; ocupado = true;
    const op = carta[lado];
    S.vivio[carta.id + '.' + lado] = true;
    const k = $('carta');
    k.style.transition = 'transform .28s ease-in, opacity .28s';
    k.style.transform = `translateX(${lado === 'izq' ? -140 : 140}%) rotate(${lado === 'izq' ? -18 : 18}deg)`;
    k.style.opacity = '0';
    previa(null);
    banda('');
    setTimeout(() => aplicar(op), 260);
  }

  function aplicar(op) {
    const antes = { b: S.b, c: S.c, r: S.r };
    // El fondo exclusivo no deja sacar el dinero hasta que pasan sus años: cualquier opción
    // que lo mueva se queda sin efecto sobre la cartera, y se dice.
    let atado = null;
    if (S.prod === 'exclusivo' && op.prod && op.prod !== 'exclusivo' && S.edad < S.atadoHasta) {
      atado = `El dinero sigue en el fondo exclusivo: no se puede sacar hasta los ${S.atadoHasta}.`;
      op = { ...op, prod: undefined, aporta: undefined, di: undefined,
             set: op.set === 'vendio' ? undefined : op.set,
             luego: op.luego && op.luego[0] === 'rebote' ? undefined : op.luego };
    }
    ['b', 'c', 'r'].forEach(k => { if (op[k]) S[k] += op[k]; });
    if (op.mete) { const m = Math.min(op.mete, S.b); S.b -= m; S.val += m * PUNTO; }
    if (op.paga) {   // el gasto lo paga la cartera; si no llega, el resto sale del Bolsillo
      const coste = op.paga * PUNTO, deCartera = Math.min(coste, S.val);
      S.val -= deCartera; S.b -= (coste - deCartera) / PUNTO;
    }
    if (op.gasta) S.val = Math.max(0, S.val - op.gasta);
    if (op.entra) S.val += op.entra;
    if (op.saca) { const x = Math.min(op.saca * PUNTO, S.val); S.val -= x; S.b += x / PUNTO; }
    if (op.pierde) {   // se apunta a quien lo cobra: lo dice la opción, o si no, quien trae la carta
      const x = S.val * op.pierde, q = op.lleva || (carta.quien === 'kevin' ? 'Kevin' : 'Fermín');
      S.val -= x; S.llevado[q] = (S.llevado[q] || 0) + x;
    }
    const prodAntes = S.prod;
    if (op.prod) S.prod = op.prod;
    if (S.prod === 'exclusivo' && prodAntes !== 'exclusivo') S.atadoHasta = S.edad + 10;
    if (op.set === 'vendio') S.indiceVenta = S.indice;
    // una consecuencia que ya está pendiente no se programa dos veces (vender dos veces = un solo rebote)
    if (op.luego) {
      // [id, años], [[varias], años] (una al azar) o [id, años, probabilidad]
      const [dest, anos, p] = op.luego, ids = Array.isArray(dest) ? dest : [dest];
      const id = ids[Math.floor(Math.random() * ids.length)];
      const yaEsta = S.pendientes.some(x => ids.includes(x.id));
      if (!yaEsta && (p === undefined || Math.random() < p)) S.pendientes.push({ id, edad: S.edad + anos });
    }
    const aportaba = S.aporta;
    if (op.aporta !== undefined) S.aporta = op.aporta;
    if (S.prod === 'cuenta') S.aporta = false;
    if (op.set) S.f[op.set] = true;
    if (op.set) S.vivio[op.set] = true;
    if (op.prod) S.vivio[op.prod] = true;
    if (S.aporta) S.vivio.aporta = true;
    if (op.unset) delete S.f[op.unset];

    // también este final (Benidorm) pasa por la despedida: si no, la pantalla final salía de golpe
    if (op.fin) return despedir(op.fin);

    // Pasa el año
    const linea = pasarAnio();
    const cambios = { b: S.b - antes.b, c: S.c - antes.c, r: S.r - antes.r };
    pintarBarras(cambios); pintarCartera(true);
    const textos = [];
    if (atado) textos.push({ txt: atado, tipo: 'mal' });
    if (op.di) textos.push({ txt: op.di, tipo: 'nota' });
    if (S.prod !== prodAntes && COBRA[S.prod]) textos.push({ txt: `Desde hoy, ${COBRA[S.prod][0]} se lleva unas ${fmt(S.val * COBRA[S.prod][1])} cañas al año, suba o baje.`, tipo: 'mal' });
    if (S.aporta && !aportaba) textos.push({ txt: `Desde hoy mete ${fmt(APORTE)} cañas al año de su sueldo en la cartera. El bolsillo crecerá más despacio.`, tipo: 'nota' });
    if (!S.aporta && aportaba) textos.push({ txt: 'Deja de meter dinero cada mes. Lo que ahorra se queda en el bolsillo.', tipo: 'nota' });
    // Si la vida acaba aquí, la última carta llega solo con su dorso y se pasa al final desde él
    const muerte = S.b <= 0 ? 'b0' : S.b >= 100 ? 'b100' : S.c <= 0 ? 'c0' : S.c >= 100 ? 'c100' : S.r <= 0 ? 'r0' : S.r >= 100 ? 'r100' : null;
    pintarDorso({ elegida: op.t, efectos: efectos(op), textos, chips: linea.chips, extra: linea.extra, edad: S.edad, rompe: muerte });
    const finVida = muerte || (S.edad + 1 >= EDAD_FIN ? 'jubila' : null);
    if (finVida) {
      if (!muerte) { S.edad++; pintarEdad(); }
      voltear(true, false); entraCarta();
      return ponerDorso(muerte ? 'Ver cómo acaba' : 'Ver la jubilación', () => despedir(finVida));
    }
    S.edad++;
    pintarEdad();
    mostrarCarta(true);
  }

  function pasarAnio() {
    const m = S.mercado[S.edad] ?? .05;
    S.indice *= 1 + m;
    // Julián y el Manolo de la newsletter, con los mismos mercados
    S.julian = S.julian * (1 + m - .002) + APORTE;
    if (S.newsProd === 'cuenta' && S.newsVuelve && S.edad >= S.newsVuelve) S.newsProd = 'banco';
    S.newsletter = S.newsProd === 'banco' ? S.newsletter * (1 + m - .02) + APORTE : S.newsletter * (1 - .025) + APORTE;

    // meter dinero cada mes frena el bolsillo, pero no lo vacía: si no, invertir llevaría a acabar «sin colchón»
    if (S.aporta) S.b += 2; else S.b += 4;
    if (S.f.coche) S.b -= 3;
    if (S.f.revolving) S.b -= 3;
    if (S.f.ahorraMas && !S.aporta) S.b += 2;

    const v = S.val;
    let bruto = 0, comision = 0;
    const chips = [], extra = [];
    S.visto = S.visto || {};
    const primeraVez = (k, x) => { if (!S.visto[k]) { S.visto[k] = true; extra.push(x); } };
    const mm = S.f.prudente ? .5 * m + .005 : m;
    const lleva = (q, x) => { S.llevado[q] = (S.llevado[q] || 0) + x; };
    if (S.prod === 'cuenta') {
      const inf = v * .025; S.val = v - inf; lleva('Inflación', inf);
      chips.push({ t: 'Inflación', v: -inf });
      primeraVez('cuenta', 'Los precios suben y el dinero quieto compra menos cada año: eso es la inflación.');
    } else {
      if (S.prod === 'indexado') { bruto = v * mm; comision = v * .002; }
      if (S.prod === 'banco') { bruto = v * mm; comision = v * .02; }
      if (S.prod === 'exclusivo') { bruto = v * mm * .7; comision = v * .038; }
      if (S.prod === 'apalancado') { bruto = Math.max(-.9 * v, v * (3 * mm - .06)); comision = v * .01; }
      const aport = S.aporta ? APORTE * (S.f.ahorraMas ? 1.5 : 1) : 0;
      S.val = v + bruto - comision + aport;
      if (S.prod === 'banco' || S.prod === 'exclusivo') lleva('Fermín', comision);
      if (S.prod === 'apalancado') lleva('El apalancado', comision + Math.max(0, v * 3 * mm - bruto));
      chips.push({ t: 'Bolsa', v: bruto });
      chips.push({ t: S.prod === 'indexado' ? 'Comisión' : S.prod === 'apalancado' ? 'Producto' : 'Fermín', v: -comision });
      if (aport) chips.push({ t: 'Su ahorro', v: aport });
      primeraVez('invertido', 'Cada año: lo que da o quita la bolsa, lo que cobra quien le lleva el dinero' + (aport ? ' y lo que mete él.' : '.'));
      if (S.prod === 'banco' || S.prod === 'exclusivo') primeraVez('fermin', 'Lo de Fermín se cobra todos los años, gane o pierda el fondo.');
    }
    if (S.f.trading) { const t = Math.min(S.val, 120 + S.val * .03); S.val -= t; chips.push({ t: 'Kevin', v: -t }); lleva('Kevin', t); }
    if (S.f.coche) extra.push('Las cuotas del coche se comen parte del bolsillo.');
    if (S.f.revolving) extra.push('Y la tarjeta de la tele, también.');
    S.val = Math.max(0, S.val);
    return { chips, extra };
  }

  // ---------- Final ----------
  function acabar(id, prueba) {
    const copiaP = prueba ? JSON.parse(JSON.stringify(P)) : null;
    probando = !!prueba;
    let fid = id;
    if (id === 'jubila') fid = S.val >= META ? 'bien' : S.val >= META * .6 ? 'medio' : 'mal';
    const llegaFinal = id === 'jubila' || id === 'playa';
    // peajes: lo que se ha llevado alguien (Fermín, Kevin, un chiringuito…). La inflación no cuenta.
    const peajes = Object.entries(S.llevado).filter(([q]) => q !== 'Inflación').reduce((t, [, v]) => t + v, 0);
    const O = OBJETIVOS[S.objetivo];
    let cumplido = false;
    if (S.objetivo === 'benidorm') cumplido = llegaFinal && S.val >= O.meta;
    if (S.objetivo === 'uni' || S.objetivo === 'piso') cumplido = !!S.f.cumplido;
    if (S.objetivo === 'aguantar') cumplido = llegaFinal && !S.f.vendio && !!S.f.aguanto1 && !!S.f.aguanto2;
    if (S.objetivo === 'sinPeajes') cumplido = llegaFinal && peajes < 1500;

    // ¿Fin del juego? Una vida en la que Manolo no fue Manolo
    const finJuego = !P.terminado && P.vidas >= 1 && llegaFinal && cumplido && !S.f.vendio && peajes < 1500;
    if (finJuego) fid = 'juego';
    if (prueba) fid = prueba.fid;

    // Progreso y desbloqueos
    const antes = [...P.desbloq];
    P.vidas++;
    if (!P.finales.includes(fid)) P.finales.push(fid);
    if (cumplido && !P.cumplidos.includes(S.objetivo)) P.cumplidos.push(S.objetivo);
    const abre = k => { if (!P.desbloq.includes(k)) P.desbloq.push(k); };
    abre('lucia');
    if (fid === 'r0' || fid === 'r100' || P.vidas >= 3) abre('kevin');
    if (P.cumplidos.length || P.vidas >= 3) abre('pedro');
    if (finJuego) P.terminado = true;
    guardarP();
    const nuevos = P.desbloq.filter(k => !antes.includes(k));

    // Paco cierra el bar entre los 60 y los 65: si ya lo ha cerrado, Manolo no puede irse a vivir a la barra
    const F = fid === 'c0' && S.f.barCerrado ? { ...FINALES.c0, ...C0_SIN_BAR } : FINALES[fid];
    const aEdad = llegaFinal ? `Se jubila a los ${S.edad} con` : `Se queda, a los ${S.edad}, con`;
    $('fin-saldo').innerHTML = `<span>${aEdad}</span><b>${fmt(S.val)} cañas</b>`;
    $('fin-titulo').textContent = F.t;
    // en la primera vida Lucía aún no ha salido: «Lucía le choca la mano» sería una desconocida
    $('fin-texto').textContent = fid === 'bien' && !antes.includes('lucia') ? F.x.replace(' Lucía le choca la mano.', '') : F.x;
    $('fin-cifras').innerHTML =
      `<div class="fila"><span>${aEdad}</span><b>${fmt(S.val)} cañas</b></div>` +
      `<div class="fila"><span>Meta para jubilarse a gusto</span><b>${fmt(META)}</b></div>` +
      `<div class="fila"><span>Julián, que metió un poco cada mes en un indexado</span><b>${fmt(S.julian)}</b></div>` +
      `<div class="fila"><span>Un Manolo que paga al banco y vende en las caídas</span><b>${fmt(S.newsletter)}</b></div>`;
    $('fin-real').textContent = F.real;
    const vividos = TERMINOS.filter(x => x.si(S, S.vivio, S.llevado, id)).slice(0, 5);
    vividos.forEach(x => { if (!P.terminos.includes(x.k)) P.terminos.push(x.k); });
    guardarP();
    $('fin-terminos').innerHTML = vividos.length ? '<h3>Conceptos vividos</h3>' + vividos.map(x =>
      `<div class="termino"><b>${x.t}</b><p class="suya">${x.vida(S, S.vivio, S.llevado, fmt)}</p><p>${x.x}</p></div>`).join('') : '';
    $('fin-pestanas').querySelector('[data-p="vivido"]').hidden = !vividos.length;
    finPestana('cuentas');
    $('fin-objetivo').innerHTML = `<span>${O.t}</span>` + (cumplido ? '<span class="si">Cumplido</span>' : '<span class="no">No cumplido</span>');
    $('fin-nuevo').innerHTML = nuevos.length ? '<b>En la próxima vida</b>' + nuevos.map(k => `<div>${DESBLOQUEOS[k]}</div>`).join('') : '';
    // con el objetivo cumplido y Manolo jubilado, la carta enseña el objetivo (la playa, la universidad…)
    // En «Manolo de manual» no: la foto de la celebración contradice «una cartera que da pena».
    const conObjetivo = cumplido && llegaFinal && fid !== 'mal';
    retratoFin(F.quien || 'paqui', conObjetivo ? `assets/arte/objetivos/${S.objetivo}.jpeg` : null, F.lugar);
    // al revisar un final, el progreso vuelve a ser el de verdad ANTES de pintar el ticket:
    // si no, el ticket (también el de la portada) enseñaba una vida y un final de más
    if (prueba) { P = copiaP; probando = false; }
    pintarVistos();
    $('otra').setAttribute('aria-label', fid === 'juego' ? 'Seguir viviendo vidas de Manolo' : 'Volver a vivir');
    // Entrada del final: el contenido llega en cascada después de que suba la pantalla
    const fin = $('fin');
    fin.classList.remove('entra'); void fin.offsetWidth;
    fin.scrollTop = 0;
    [...fin.querySelectorAll('.fin-mesa > :not(.fin-carta), .cuerpo > *')].forEach((el, i) => { el.style.animationDelay = (0.5 + Math.min(i, 8) * 0.08) + 's'; });
    fin.classList.add('visible', 'entra');
  }

  // La carta del final: el personaje del final delante de su sitio, como en las cartas del juego.
  // La mesa del final toma el color de ese sitio.
  let turnoFin = 0;
  function retratoFin(quien, imgObjetivo, otroLugar) {
    const p = PERSONAS[quien] || PERSONAS.paqui, lugar = otroLugar || p.lugar || 'salon', L = LUGARES[lugar];
    const e = $('fin-retrato'), yo = ++turnoFin;
    $('fin').style.setProperty('--sitio', SITIO[lugar] || SITIO.salon);
    e.innerHTML = `<div class="fondo" style="background-color:${L.color}"></div>`;
    e.classList.remove('con-lugar');
    const fondo = e.firstChild, fsrc = `assets/arte/lugares/${lugar}.jpeg`;
    cargar(fsrc, () => { if (yo === turnoFin) { fondo.style.backgroundImage = `url(${fsrc})`; e.classList.add('con-lugar'); } }, () => {});
    const pon = (im, cls) => { if (yo !== turnoFin) return; im.alt = ''; im.className = cls; e.appendChild(im); };
    const dibujo = () => { if (yo === turnoFin) e.insertAdjacentHTML('beforeend', escenaSVG(quien)); };
    if (imgObjetivo) return cargar(imgObjetivo, im => pon(im, 'entera objetivo-img'), dibujo);
    // la tele del final (el gurú del barrio): la de la bolsa subiendo, con Manolo en el bar en el recuadro
    if (quien === 'tele') return cargar('assets/arte/tele_guru.jpeg', im => pon(im, 'entera'), dibujo);
    cargar(`assets/arte/recorte/${quien}.png`, im => pon(im, 'persona'), dibujo);
  }
  function finPestana(p) {
    $('fin-pestanas').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === p)));
    $('fin').querySelectorAll('.fin-panel').forEach(d => d.classList.toggle('activa', d.dataset.p === p));
  }
  $('fin-pestanas').querySelectorAll('button').forEach(b => b.addEventListener('click', () => finPestana(b.dataset.p)));

  // ---------- Ver los finales sin jugar (para revisarlos; quitar antes de lanzar) ----------
  // Cada final con una vida de ejemplo: edad, cartera, Julián, el Manolo de la newsletter,
  // lo que se han llevado y lo que ha vivido (de eso salen los términos de «Conceptos vividos»).
  const VER_FINALES = true;
  const PRUEBAS = {
    juego: { id: 'jubila', edad: 67, val: 24300, julian: 19800, news: 9100, llevado: { 'Fermín': 300, 'Inflación': 400 }, vivio: { indexado: true, aporta: true, caida: 2 }, c: 'Segunda vida o más: objetivo cumplido, sin vender y casi sin comisiones' },
    b0:    { id: 'b0', edad: 41, val: 1850, julian: 4600, news: 3500, llevado: { 'Inflación': 140 }, vivio: { coche: true }, c: 'El bolsillo se vacía' },
    b100:  { id: 'b100', edad: 48, val: 9800, julian: 8100, news: 5600, llevado: { 'Inflación': 1100 }, vivio: {}, c: 'El bolsillo se llena del todo' },
    c0:    { id: 'c0', edad: 52, val: 6100, julian: 9900, news: 6200, llevado: { 'Fermín': 900 }, vivio: { caida: 1, banco: true }, c: 'La casa se vacía' },
    c0bar: { id: 'c0', fid: 'c0', barCerrado: true, edad: 63, val: 9400, julian: 15200, news: 7600, llevado: { 'Fermín': 1200 }, vivio: { caida: 1, banco: true }, c: 'La casa se vacía con el bar de Paco ya cerrado' },
    c100:  { id: 'c100', edad: 46, val: 3900, julian: 7300, news: 4900, llevado: { 'Inflación': 300 }, vivio: { revolving: true }, c: 'La casa se llena del todo' },
    r0:    { id: 'r0', edad: 50, val: 5200, julian: 9100, news: 5800, llevado: { Kevin: 1300 }, vivio: { trading: true }, c: 'La barra se vacía' },
    r100:  { id: 'r100', edad: 44, val: 2459, julian: 7051, news: 4507, llevado: { Kevin: 600 }, vivio: { trading: true, chiringuito: true }, c: 'La barra se llena del todo' },
    playa: { id: 'playa', edad: 63, val: 21500, julian: 17600, news: 8300, llevado: { 'Fermín': 400 }, vivio: { indexado: true, aporta: true, caida: 2 }, c: 'Llega a la meta antes de los 67' },
    bien:  { id: 'jubila', edad: 67, val: 22800, julian: 19800, news: 9100, llevado: { 'Fermín': 500 }, vivio: { indexado: true, aporta: true, caida: 2, 'loteria.der': true }, c: 'Se jubila con la meta' },
    medio: { id: 'jubila', edad: 67, val: 14100, julian: 19800, news: 9100, llevado: { 'Fermín': 2600 }, vivio: { vendio: true, caida: 1, banco: true }, c: 'Se jubila con más de la mitad de la meta' },
    mal:   { id: 'jubila', edad: 67, val: 6900, julian: 19800, news: 9100, llevado: { 'Fermín': 3100, 'El apalancado': 2400 }, vivio: { vendio: true, apalancado: true, exclusivo: true }, c: 'Se jubila con menos de la mitad' },
  };
  function verFinales() {
    $('portada').classList.remove('visible'); $('fin').classList.remove('visible');
    $('ver-finales').classList.add('visible');
  }
  $('lista-finales').innerHTML = Object.keys(PRUEBAS).map(k =>
    `<button data-f="${k}"><b>${PRUEBAS[k].fid ? C0_SIN_BAR.t : FINALES[k].t}</b>${PRUEBAS[k].c}</button>`).join('');
  $('lista-finales').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const d = PRUEBAS[b.dataset.f];
    nuevaVida('benidorm');
    Object.assign(S, { edad: d.edad, val: d.val, julian: d.julian, newsletter: d.news, llevado: { ...d.llevado }, vivio: { ...d.vivio } });
    if (d.vivio.vendio) S.f.vendio = true;
    if (d.barCerrado) S.f.barCerrado = true;
    $('ver-finales').classList.remove('visible');
    acabar(d.id, { fid: d.fid || b.dataset.f });
  }));
  $('ver-volver').addEventListener('click', () => { $('ver-finales').classList.remove('visible'); $('portada').classList.add('visible'); });
  if (VER_FINALES) { $('ver-finales-btn').hidden = false; $('ver-finales-btn').addEventListener('click', verFinales); }
  // acceso directo para revisar uno: index.html#final=r100
  const directo = VER_FINALES && /^#final=(\w+)$/.exec(location.hash);
  if (directo && PRUEBAS[directo[1]]) {
    verFinales(); $('lista-finales').querySelector(`[data-f="${directo[1]}"]`).click();
  }

  // ---------- Arrastrar ----------
  const k = $('carta');
  let x0 = null, dx = 0;
  k.addEventListener('click', () => { if (alGirar) girar(); });
  $('girar').addEventListener('click', girar);
  k.addEventListener('pointerdown', ev => { if (ocupado || alGirar) return; x0 = ev.clientX; dx = 0; k.setPointerCapture(ev.pointerId); k.style.transition = 'none'; });
  k.addEventListener('pointermove', ev => {
    if (x0 === null) return;
    dx = ev.clientX - x0;
    // con el juego agrandado (zoom), el desplazamiento de dentro se multiplica: se divide para que la carta siga al dedo
    const z = parseFloat($('juego').style.getPropertyValue('--z')) || 1;
    k.style.transform = `translateX(${dx / z}px) rotate(${dx / z / 18}deg)`;
    const lado = dx < -25 ? 'izq' : dx > 25 ? 'der' : null;
    $('et-izq').style.opacity = lado === 'izq' ? Math.min(1, (-dx - 25) / 50) : 0;
    $('et-der').style.opacity = lado === 'der' ? Math.min(1, (dx - 25) / 50) : 0;
    previa(lado ? carta[lado] : null);
  });
  const soltar = () => {
    if (x0 === null) return; x0 = null;
    $('et-izq').style.opacity = 0; $('et-der').style.opacity = 0;
    if (dx < -90) decidir('izq');
    else if (dx > 90) decidir('der');
    else { k.style.transition = 'transform .25s'; k.style.transform = ''; previa(null); }
  };
  k.addEventListener('pointerup', soltar); k.addEventListener('pointercancel', soltar);
  ['izq', 'der'].forEach(l => {
    const b = $('op-' + l);
    b.addEventListener('click', () => decidir(l));
    b.addEventListener('pointerenter', () => { if (!ocupado && carta) previa(carta[l]); });
    b.addEventListener('pointerleave', () => previa(null));
  });

  // ---------- Arranque ----------
  function elegirObjetivo() {
    $('portada').classList.remove('visible'); $('fin').classList.remove('visible');
    const libres = Object.entries(OBJETIVOS).filter(([k, o]) => !o.pide || tiene(k));
    $('objetivos').innerHTML = libres.map(([k, o]) =>
      `<button class="objetivo" data-k="${k}" style="--img:url(assets/arte/objetivos/${k}.jpeg)"><b>${o.t}</b><span>${o.d}</span>${P.cumplidos.includes(k) ? '<i>Cumplido</i>' : ''}</button>`).join('') +
      // el hueco de los que vendrán (PROXIMOS, en cartas.js)
      '<div class="proximos"><b>¿Qué otros objetivos tendrá Manolo en el futuro?</b><span>Nuevos objetivos, próximamente.</span></div>';
    $('objetivos').querySelectorAll('.objetivo').forEach(b => b.addEventListener('click', () => empezar(b.dataset.k)));
    $('elige').classList.add('visible');
  }
  // La última carta se retira de la mesa y se apaga la luz antes de pasar al final
  function despedir(id) {
    const k = $('carta');
    $('juego').classList.add('cierra');
    k.style.transition = 'transform .6s cubic-bezier(.5,0,.75,0), opacity .6s ease-in';
    k.style.transform = 'translateY(55%) rotate(-7deg) scale(.92)';
    k.style.opacity = '0';
    setTimeout(() => acabar(id), 650);
  }

  function empezar(objetivo) {
    $('juego').classList.remove('cierra');
    nuevaVida(objetivo);
    $('elige').classList.remove('visible');
    pintarBarras(); valMostrado = S.val; pintarCartera(false); pintarEdad();
    banda('Desliza la carta o pulsa una opción. Los puntos sobre los iconos avisan de qué va a cambiar.');
    mostrarCarta(false);
  }
  $('empezar').addEventListener('click', elegirObjetivo);
  $('hucha').addEventListener('click', () => { if (S) $('hoja').classList.add('visible'); });
  $('hoja-cerrar').addEventListener('click', () => $('hoja').classList.remove('visible'));
  $('hoja').addEventListener('click', ev => { if (ev.target === $('hoja')) $('hoja').classList.remove('visible'); });

  // Portada: un icono por marcador; al pulsarlo se lee qué es (ocupa menos que una lista)
  const PESTANAS = {
    b: { ico: '<img src="assets/arte/iconos/monedero_lleno.png" alt="">', t: 'Bolsillo', x: 'El colchón: el dinero a mano para los imprevistos.' },
    c: { ico: '<img src="assets/arte/iconos/casa_lleno.png" alt="">', t: 'Casa', x: 'Cómo van las cosas con Paqui y la familia.' },
    r: { ico: '<img src="assets/arte/iconos/cana_lleno.png" alt="">', t: 'Barra', x: 'Su fama de entendido en el bar de Paco.' },
    v: { ico: HUCHA, t: 'La cartera', x: 'Sus ahorros, contados en cañas. No tiene tope. En el juego, púlsala para ver dónde está.' },
  };
  function pestana(k) {
    $('pestanas').querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k));
    $('pestana-txt').querySelectorAll('div').forEach(d => d.classList.toggle('activa', d.dataset.k === k));
  }
  $('pestana-txt').innerHTML = Object.entries(PESTANAS).map(([k, p]) => `<div data-k="${k}"><b>${p.t}</b>${p.x}</div>`).join('');
  $('pestanas').innerHTML = Object.entries(PESTANAS).map(([k, p]) => `<button role="tab" data-k="${k}" aria-label="${p.t}">${p.ico}</button>`).join('');
  $('pestanas').querySelectorAll('button').forEach(b => b.addEventListener('click', () => pestana(b.dataset.k)));
  pestana('b');



  // «Volver a vivir» siempre lleva a elegir objetivo, también al llegar al final desde «Ver los finales»
  $('otra').addEventListener('click', elegirObjetivo);
  pintarVistos();

  // Tamaño: el juego está pensado para un móvil de unos 430 × 780. Si la ventana tiene sitio de sobra
  // en alto y en ancho, se agranda entero (hasta 1,5 veces); nunca se encoge ni se sale por los lados.
  function escalar() {
    const z = Math.min(1.5, Math.max(1, Math.min(innerHeight / 780, innerWidth / 430)));
    $('juego').style.setProperty('--z', z.toFixed(3));
  }
  addEventListener('resize', escalar);
  escalar();
})();
