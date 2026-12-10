// Cartas de la maqueta. Inspiradas en la newsletter, sin copiarla.
//
// REGLA DE EFECTOS (para que se entiendan solos):
//   gastar dinero ............................ baja Bolsillo (b)
//   dedicar tiempo o dinero a la familia ...... sube Casa (c)
//   escaquearse de casa ....................... baja Casa
//   presumir, ir al bar, seguir al gurú ....... sube Barra (r)
//   hacer lo sensato delante de los demás ..... baja Barra (es aburrido)
//
// Los marcadores no miden si Manolo acierta, sino cómo le ven en el bar y en casa. Por eso,
// si una opción mueve Casa o Barra y no es evidente por qué, su «di» empieza con una frase
// que lo cuenta («En el bar le ríen la gracia.») y luego va la lección. Si no, parece que
// el juego premia equivocarse. Lo evidente (una ronda, el bungalow) no necesita frase.
//
// Efectos de cada opción:
//   b, c, r   suman a Bolsillo, Casa y Barra (0-100)
//   prod      dónde pasa a estar la cartera: cuenta | indexado | banco | exclusivo | apalancado
//   aporta    true/false: meter algo cada mes
//   mete      puntos de Bolsillo que pasan a la cartera
//   paga      gasto (en puntos de Bolsillo) que se paga vendiendo cartera
//   entra     cañas que entran en la cartera (una herencia)
//   saca      puntos de Bolsillo que salen de la cartera para gastos (vendiendo)
//   luego     [id, años] consecuencia programada. [[id1, id2…], años] elige una al azar;
//             [id, años, p] solo pasa con probabilidad p
//   urge      carta de un extremo de marcador: si se cumple su condición, sale antes que las demás
//   gasta     cañas que salen de la cartera sin que las cobre nadie (un gasto, una mala inversión)
//   lleva     a quién se apunta lo que se pierde con «pierde» (si no, a quien trae la carta)
//   relleno   carta de la vida diaria (ya no se repite: ver elegir() en juego.js)
//   reintenta consecuencia que, si aún no tiene sentido, se vuelve a probar al año siguiente
//   pierde    fracción de la cartera que se pierde
//   set/unset marcas que recuerdan lo que pasó
//   luego     ['idCarta', años]: programa la consecuencia
//   di        lo que pasa después (texto)
//   fin       termina la vida con ese final
// Cartas fijas: en (edad). Sueltas: edad [min, max], si (condición). Cada carta sale una vez por vida;
// si no queda ninguna nueva para esa edad, el año pasa sin carta (ver elegir() en juego.js).
// con: alguien que la carta nombra sin ser suya; no sale mientras esa persona no haya aparecido.
// Cartas de consecuencia: solo salen programadas (sigue: true).
// golpe: caída que se aplica a la cartera invertida al aparecer la carta.

// Lugares donde pasan las cartas. El fondo se busca en assets/arte/lugares/<id>.jpeg;
// mientras no exista, se ve el color.
const LUGARES = {
  salon:         { t: 'En el salón',          color: '#F1EDE7' },
  cocina:        { t: 'En la cocina',         color: '#EAE4D6' },
  bar:           { t: 'En el bar de Paco',    color: '#EBDCC8' },
  banco:         { t: 'En el banco',          color: '#E1E6EA' },
  fabrica:       { t: 'En la fábrica',        color: '#DFE3DE' },
  terraza:       { t: 'En una terraza',       color: '#E9E6D5' },
  portal:        { t: 'En el portal',         color: '#E6E1DA' },
  concesionario: { t: 'En el concesionario',  color: '#E4E7EB' },
  playa:         { t: 'En Benidorm',          color: '#F2E6CF' },
};

// Cada personaje tiene su sitio; una carta puede llevarle a otro con «lugar».
// Retrato: primero assets/arte/recorte/<id>.png (sin fondo, va sobre el lugar);
// si no está, «img» (una imagen entera, si se le pone); si tampoco, el dibujo de figuras.js.
// Las imágenes enteras de antes de los recortes están en assets/arte/antiguos/ y ya no se usan.
const PERSONAS = {
  manolo:   { nombre: 'Manolo', lugar: 'salon' },
  paqui:    { nombre: 'Paqui, su mujer', lugar: 'cocina' },
  lucia:    { nombre: 'Lucía, la sobrina', lugar: 'terraza' },
  fermin:   { nombre: 'Fermín, el del banco', lugar: 'banco' },
  paco:     { nombre: 'Paco, el de la barra', lugar: 'bar' },
  pedro:    { nombre: 'Pedro, de la fábrica', lugar: 'fabrica' },
  julian:   { nombre: 'Julián, el conserje', lugar: 'portal' },
  abuela:   { nombre: 'La abuela', lugar: 'salon' },
  kevin:    { nombre: 'Kevin, de la academia', lugar: 'terraza' },
  comercial:{ nombre: 'El del concesionario', lugar: 'concesionario' },
  vane:     { nombre: 'Vane, la hija', lugar: 'salon' },
  ivan:     { nombre: 'Iván, el hijo', lugar: 'salon' },
  suegra:   { nombre: 'La suegra', lugar: 'salon' },
  tele:     { nombre: 'El telediario', lugar: 'salon' },
};

const invertido = s => s.prod !== 'cuenta';

// Meta de cañas para jubilarse a gusto. Decide el final y es la meta del objetivo de Benidorm:
// un solo número para que no puedan decir cosas distintas.
const META = 20000;

// Objetivos: se elige uno al empezar cada vida. De momento solo hay uno, jubilarse: los finales,
// la meta y la carta de Benidorm están pensados para él (ver TODO, «Objetivos y finales»).
const OBJETIVOS = {
  benidorm:  { t: 'Jubilarse en Benidorm', d: 'Llegar a los 67 con 20.000 cañas.', meta: META, quien: 'paqui' },
};
// Aparcados para más adelante, con sus imágenes ya hechas. Les faltan finales propios: con los de
// jubilación, pagar la universidad o el piso acababa en «Manolo de manual» con el objetivo cumplido.
// Sus cartas (uniSi, uniNo, pisoSi, pisoNo) siguen abajo, pero no salen mientras no se puedan elegir.
const PROXIMOS = {
  uni:       { t: 'La universidad de Iván', d: 'Tener 8.000 cañas cuando Manolo cumpla 50 para pagarle la carrera.', meta: 8000, edad: 50, quien: 'ivan', pide: true },
  piso:      { t: 'La entrada del piso de Vane', d: 'Tener 12.000 cañas a los 55 para ayudarla con la entrada.', meta: 12000, edad: 55, quien: 'vane', pide: true },
  aguantar:  { t: 'No vender nunca', d: 'Pasar las dos caídas grandes con el dinero invertido y llegar a los 67.', quien: 'tele', pide: true },
  sinPeajes: { t: 'Que nadie viva de Manolo', d: 'Llegar a los 67 pagando menos de 1.500 cañas en comisiones y cuotas (la inflación no cuenta).', quien: 'fermin', pide: true },
};

const CARTAS = [
  // ================= Fermín, el del banco =================
  { id: 'fermin1', en: 35, quien: 'fermin',
    texto: '«Manolo, tus ahorros están muertos de risa en la cuenta. Ponlos en un fondo: juntamos tu dinero con el de otros clientes y lo invertimos en empresas. El mío se llama Premium Leaders.»',
    izq: { t: 'Prefiero verlo en la cuenta', luego: ['fermin1b', 2], di: 'El dinero sigue quieto. Con los precios subiendo, cada año compra un poco menos.' },
    der: { t: '¡Si lleva «Premium»!', prod: 'banco', r: 10, luego: ['fermin2', 3], di: 'En el bar presume de fondo «Premium». Lo que cobra cada año no viene en el nombre.' } },
  { id: 'fermin1b', sigue: true, quien: 'fermin', si: s => s.prod === 'cuenta',
    texto: '«¿Sigues con el dinero dormido? Las cañas suben cada año, Manolo, y tu dinero no.»',
    izq: { t: 'Ya lo moveré', di: 'Fermín tiene razón en eso. En lo que vende, ya se verá.' },
    der: { t: 'Venga, el Premium', prod: 'banco', r: 5, luego: ['fermin2', 3], di: 'En el bar ya presume de fondo «Premium». La comisión viene en letra pequeña.' } },
  { id: 'fermin2', sigue: true, quien: 'fermin', si: s => s.prod === 'banco',
    texto: '«¡Manolo! Pásate a un café, que te enseño lo bien que va tu fondo. Bueno, y el banco también.»',
    izq: { t: 'Enséñame los números', r: -10, luego: ['luciaBanco', 1], di: 'En el bar ya le llaman «el contable». Fermín señala una cifra pequeñita: un 2 % al año. Parece poco, pero se cobra todos los años, gane o pierda el fondo.' },
    der: { t: 'Pon otro café', r: 5, luego: ['fermin3', 3], di: 'Manolo sale encantado. El café es lo único que no le han cobrado.' } },
  { id: 'fermin3', sigue: true, quien: 'fermin', si: s => s.prod === 'banco',
    texto: '«Para clientes como tú: empresas que no están en bolsa, como invierten los ricos. Te puede dar un 16 % al año.»',
    izq: { t: 'Déjame el folleto', r: -10, c: -5, di: 'Paqui ya se veía rica, y en el bar le llaman miedica. Fermín se lía. «Puede» es el mejor caso del folleto, no una promesa.' },
    der: { t: 'Si lo hacen los ricos…', prod: 'exclusivo', pierde: .03, r: 15, c: 5, luego: ['fermin4', 3], di: 'Paqui ya se ve rica, y en el bar no se habla de otra cosa. Le cobran un 3 % solo por entrar, y el dinero se queda atado diez años. Lo del 16 % era el mejor caso del folleto, no una promesa.' } },
  { id: 'fermin4', sigue: true, quien: 'fermin', si: s => s.prod === 'exclusivo',
    texto: '«Tu fondo exclusivo va madurando, Manolo. Eso sí, sacar el dinero ahora no se puede.»',
    izq: { t: '¿Cómo que no se puede?', r: -5, di: 'Lo ponía en el folleto: el dinero se queda atado muchos años y no se puede sacar cuando quieras.' },
    der: { t: 'Eso es que va bien', r: 5, di: 'En el bar cuenta que lo suyo «va madurando». Suena bien, aunque no lo pueda tocar.' } },
  { id: 'colocar', edad: [38, 64], quien: 'fermin', si: s => s.b >= 70,
    texto: '«Manolo, tanto dinero parado en la cuenta no puede ser. Déjame que te lo coloque.»',
    izq: { t: 'Lo quiero tener a mano', di: 'Las cañas siguen subiendo de precio. El colchón, mientras, compra menos.' },
    der: { t: 'Coloca, coloca', mete: 30, prod: 'banco', r: 5, di: 'En el bar cuenta que el banco le «coloca» el dinero. Más cartera, pero en el fondo del banco y con su comisión.' } },
  { id: 'solidario', edad: [40, 60], quien: 'fermin', si: s => s.prod === 'indexado',
    texto: '«Fondo Solidario: una parte va a una ONG. Invertir y hacer el bien, todo en uno.»',
    izq: { t: 'Ya dono yo directamente', c: 5, b: -5 },
    der: { t: '¡Dos por uno!', prod: 'banco', r: 10, di: 'En el bar queda como un señor. A quien más ayuda es al banco: le cobra lo mismo de siempre, cada año.' } },

  // ================= Lucía, la sobrina =================
  { id: 'lucia1', edad: [36, 46], quien: 'lucia', si: s => s.prod !== 'indexado',
    texto: '«Tito, ¿por qué no metes un poco cada mes en un fondo indexado? Compra un poquito de todas las empresas grandes y cobra casi nada.»',
    izq: { t: 'Eso es de borregos', r: 5, di: 'En el bar le ríen la gracia. Lucía no insiste.' },
    der: { t: 'Venga, enséñame', prod: 'indexado', aporta: true, r: -10, luego: ['lucia2', 3], di: 'En el bar dicen que meter un poco cada mes es de aburridos. Lucía se lo deja preparado en una tarde.' } },
  { id: 'luciaBanco', sigue: true, quien: 'lucia', si: s => s.prod === 'banco' || s.prod === 'exclusivo',
    texto: '«Tito, lo he mirado: tu fondo gana menos que la bolsa en general y te cobra diez veces más que uno indexado.»',
    izq: { t: 'Ahí hay expertos eligiendo', r: 10, di: 'En el bar le dan la razón: para eso están los expertos. Expertos hay, y cobran. La mayoría de esos fondos acaba ganando menos que la bolsa en general.' },
    der: { t: 'Vale, pásame', prod: 'indexado', aporta: true, r: -10, luego: ['lucia2', 3], di: 'En el bar dicen que se ha dejado liar por la sobrina. En España, pasar el dinero de un fondo a otro no paga impuestos.' } },
  { id: 'lucia2', sigue: true, quien: 'lucia', si: s => s.prod === 'indexado',
    texto: '«¿Ves qué tranquilo, tito? Ni lo miras y va creciendo.»',
    izq: { t: 'Me aburro, quiero chispa', r: 10, luego: ['pedro1', 1], di: 'En el bar se habla de chispa, no de esperar. Pero lo aburrido es lo que suele funcionar.' },
    der: { t: 'Ni lo miro', c: 5, r: -5, di: 'En casa, ni una discusión por la bolsa. En el bar ya no tiene nada que contar.' } },
  { id: 'cagr', edad: [45, 64], quien: 'lucia', si: invertido,
    texto: '«Tito, ganar un 48 % en diez años no es un 4,8 al año. Es un 4, porque lo que ganas también va ganando.»',
    izq: { t: 'Las cuentas, para los de corbata', r: 10, c: -5, di: 'En el bar le aplauden la frase. Lucía y Paqui se miran.' },
    der: { t: 'Explícamelo despacio', r: -5, di: 'Se pierde el partido escuchando a Lucía. Lo que ganas un año también gana al siguiente. Se llama interés compuesto, y por eso empezar pronto pesa tanto.' } },

  // ================= Julián, el conserje =================
  { id: 'julian1', en: 37, quien: 'julian', si: s => s.prod === 'cuenta',
    texto: '«Yo meto un poco el día uno de cada mes en un fondo indexado, de esos que compran un poco de todas las empresas grandes. Y me olvido. Llevo así veinte años.»',
    izq: { t: 'Yo espero a que baje', r: 5, set: 'suelo', luego: ['julian2', 3], di: 'En el bar le dan la razón: todos esperan a que baje. Acertar el mejor momento casi nunca sale: nadie avisa de cuándo ha bajado del todo. Mientras, el dinero espera quieto.' },
    der: { t: 'Me apunto, como tú', aporta: true, prod: 'indexado', r: -10, di: 'En el bar le dicen que eso no tiene gracia: meter lo mismo cada mes y no mirar. Justo por eso funciona.' } },
  { id: 'julian2', sigue: true, quien: 'julian', si: s => s.prod === 'cuenta',
    texto: '«¿Qué, Manolo? ¿Sigues esperando a que baje para meter el dinero?»',
    izq: { t: 'Falta poco, lo huelo', r: 5, luego: ['julian2', 4], di: 'En el bar presume de olfato. Lleva esperándolo desde que todo estaba bastante más barato.' },
    der: { t: 'Vale, cada mes, como tú', aporta: true, prod: 'indexado', r: -10, unset: 'suelo', di: 'En el bar ya no tiene nada que contar. Lo que mete cada mes trabaja solo.' } },

  { id: 'julianBanco', edad: [38, 56], quien: 'julian', si: s => s.prod === 'banco',
    texto: '«Manolo, yo por mi fondo pago casi nada. ¿Tú sabes cuánto te cobra el banco por el tuyo?»',
    izq: { t: 'Fermín me trata bien', r: 5, c: 5, di: 'Fermín le invita a café y le pregunta por Paqui y los niños. Pero son un 2 % cada año. Sobre toda una vida, es mucho dinero.' },
    der: { t: 'Pásame el nombre', prod: 'indexado', aporta: true, r: -10, di: 'En el bar dicen que se ha vuelto un soso, como Julián. Un indexado cobra unas diez veces menos que el fondo del banco. Y pasar el dinero de uno a otro no paga impuestos.' } },

  // ================= Pedro, el apalancado =================
  { id: 'pedro1', edad: [37, 50], quien: 'pedro', si: s => s.prod !== 'apalancado',
    texto: '«Lo de la inteligencia artificial va a ser bestial. Yo tengo un producto que multiplica por cinco lo que se mueva.»',
    izq: { t: 'Yo me quedo como estoy', r: -10, di: 'Pedro le llama cobarde delante de todo el bar.' },
    der: { t: 'Yo por tres, que soy prudente', prod: 'apalancado', r: 15, luego: ['pedro2', 2], di: 'En el bar no se habla de otra cosa. Eso es ir apalancado: el día que sube, gana el triple; el día que baja, pierde el triple.' } },
  { id: 'pedro2', sigue: true, quien: 'pedro', si: s => s.prod === 'apalancado',
    texto: '«Manolo, la bolsa está igual que hace un año y lo mío vale bastante menos. ¿Tú lo entiendes?»',
    izq: { t: 'Esto es a largo plazo', r: 5, luego: ['pedro3', 3], di: 'En el bar queda como uno que aguanta. Pero el folleto dice que es para tenerlo un día. Con tanto sube y baja, a la larga se va comiendo solo.' },
    der: { t: 'Me salgo, que no lo entiendo', prod: 'indexado', r: -10, di: 'Pedro dice en el bar que Manolo se ha rajado. El dinero pasa a un indexado, que sube y baja con la bolsa y nada más.' } },
  { id: 'pedro3', sigue: true, quien: 'pedro',
    texto: '«Me he quedado con lo justo para el bocadillo. ¿Tú qué tal, Manolo?»',
    izq: { t: 'Yo aguanto, campeón', r: 5, di: 'Pedro y Manolo se animan el uno al otro en la barra. El producto se sigue comiendo solo.' },
    der: { t: 'Lo dejo, que esto no es para mí', prod: 'indexado', r: -10, di: 'Pedro se queda solo en la barra, y mosqueado. El dinero pasa a un indexado.' } },

  // ================= Kevin, el de la academia =================
  { id: 'kevin1', edad: [38, 52], quien: 'kevin',
    texto: '«Curso Elite Trader Pro: 1.800, y por 49 al mes, el grupo VIP donde te digo qué comprar cada día. Libertad financiera, hermano.»',
    izq: { t: 'Ya me lo pensaré', r: -10, di: 'Kevin va diciendo por el bar que Manolo no quiere ser libre.' },
    der: { t: 'Es una inversión en mí mismo', set: 'trading', b: -15, r: 10, luego: ['kevin2', 2], di: 'En el bar ya le llaman «el trader». El curso sale del bolsillo, y el grupo VIP también, cada mes.' } },
  { id: 'kevin2', sigue: true, quien: 'kevin', si: s => s.f.trading,
    texto: '«Aviso VIP: compra ya. Esto se va a la luna.»',
    izq: { t: 'Me borro del grupo', unset: 'trading', r: -10, di: 'Se queda sin chivatazos que contar en el bar.' },
    der: { t: '¡Dentro con todo!', pierde: .08, r: 10, luego: ['kevin3', 2], di: 'En el bar cuenta el chivatazo a todos. En el grupo solo se enseñan las veces que se gana. Las que se pierde, no. Manolo, en total, va perdiendo.' } },
  { id: 'kevin3', sigue: true, quien: 'kevin', si: s => s.f.trading,
    texto: '«Ya estás listo para el nivel 2: Trader Élite Plus. Solo 3.000.»',
    izq: { t: 'Llevo tres años perdiendo', unset: 'trading', r: -10, di: 'Decirlo en voz alta en el bar escuece. Pero es lo primero para dejar de perder.' },
    der: { t: 'Si ya casi lo tengo', b: -20, r: 5, luego: ['kevin4', 2], di: 'Otros 3.000 del bolsillo. En el bar, eso sí, es «el de las inversiones».' } },
  { id: 'kevin4', sigue: true, quien: 'paco', lugar: 'bar',
    texto: '«Manolo, que tu amigo Kevin ha cerrado la academia y se ha ido a vivir a Dubái.»',
    izq: { t: '¿Y ahora quién me avisa?', unset: 'trading', r: -15, di: 'Medio bar se ríe de él.' },
    der: { t: 'Ya me olía yo algo', unset: 'trading', r: -5, di: 'En el bar no se lo cree nadie. Esas academias suelen ganar con los cursos, no con la bolsa.' } },

  // ================= El coche =================
  { id: 'coche1', edad: [36, 46], quien: 'comercial',
    texto: '«Este coche se te queda en 359 al mes, Manolo. Con un interés del 6,99. Regalado.»',
    izq: { t: 'Lo consulto con la almohada', r: -5, c: -10, di: 'Paqui quería el coche, y en el bar ya lo daban por hecho. Con comisiones y seguro, lo que cuesta de verdad el préstamo (la TAE) es casi el doble.' },
    der: { t: '¡Trae, que firmo!', c: 10, r: 10, set: 'coche', luego: ['coche2', 1], di: 'Paqui, encantada, y todo el bar ha visto el coche. Desde ahora, cuotas todos los meses.' } },
  { id: 'coche2', sigue: true, quien: 'comercial',
    texto: '«¿Y el seguro de protección de pagos? No es obligatorio, pero te lo recomiendo mucho.»',
    izq: { t: 'Sin seguro, gracias' },
    der: { t: 'Si me lo recomiendas…', b: -10, luego: ['coche3', 3], di: 'Otra cuota más cada mes, y del bolsillo.' } },
  { id: 'coche3', sigue: true, quien: 'paqui', si: s => s.f.coche,
    texto: '«Manolo, sumando las cuotas, la comisión de apertura y el seguro, el coche nos sale por vez y media lo que valía.»',
    izq: { t: 'Pero la cuota es baja', b: -10, c: -10, di: 'Paqui no está para excusas. Baja o no, la cuota sigue saliendo del bolsillo.' },
    der: { t: 'Lo pagamos con la cartera', paga: 25, unset: 'coche', c: 5, di: 'Paqui respira. Devolver el préstamo antes de tiempo también se cobra. La letra pequeña, otra vez.' } },

  // ================= La casa =================
  { id: 'lavadora', edad: [35, 66], quien: 'paqui',
    texto: '«Manolo, la lavadora hace un ruido rarísimo.»',
    izq: { t: 'Ya la miro yo el sábado', c: -10, luego: ['lavadora2', 2] },
    der: { t: 'Compramos una nueva', b: -10, c: 5 } },
  { id: 'lavadora2', sigue: true, quien: 'paqui',
    texto: '«La lavadora ha inundado la cocina. El sábado, decías.»',
    izq: { t: 'Lo pago del colchón', b: -20, c: -5 },
    der: { t: 'Lo pago con la cartera', paga: 20, c: -5, di: 'El bolsillo se salva, pero la cartera vende un trozo, sea buen o mal momento.' } },
  { id: 'caldera', edad: [44, 63], quien: 'paqui',
    texto: '«Se ha roto la caldera. En pleno enero.»',
    izq: { t: 'La pago del colchón', b: -20, c: 5 },
    der: { t: 'La pago con la cartera', paga: 20, c: 5, di: 'Se vende un trozo de cartera. Para no tener que hacerlo está el colchón del bolsillo.' } },
  { id: 'benidorm', edad: [36, 66], quien: 'paqui', relleno: true,
    texto: '«¿Este verano nos vamos al bungalow de Benidorm?»',
    izq: { t: 'Este año no toca', c: -15 },
    der: { t: '¡Al bungalow!', b: -15, c: 15 } },
  { id: 'grifo', edad: [35, 66], quien: 'suegra', relleno: true,
    texto: '«Manolo, ¿tú no ibas a arreglar el grifo?»',
    izq: { t: 'Mañana sin falta', c: -10 },
    der: { t: 'Ahora mismo', c: 10, r: -5, di: 'Se pierde el vermú del domingo en el bar.' } },
  { id: 'fianza', edad: [46, 58], quien: 'vane', si: s => !s.usadas.boda,
    texto: '«Papá, me voy a vivir con Rober. ¿Nos ayudáis con la fianza?»',
    izq: { t: 'Lo siento, hija', c: -20 },
    der: { t: 'Claro que sí', b: -15, c: 15 } },
  { id: 'movil', edad: [40, 50], quien: 'ivan',
    texto: '«Papá, todos tienen el móvil nuevo menos yo.»',
    izq: { t: 'Cuando yo tenía tu edad…', c: -10 },
    der: { t: 'Venga, toma', b: -10, c: 10 } },
  { id: 'medico', edad: [42, 66], quien: 'paqui', relleno: true,
    texto: '«Dice el médico que menos cañas y más andar.»',
    izq: { t: 'El médico no sabe nada', c: -10, r: 10 },
    der: { t: 'Mañana empiezo', c: 10, r: -10 } },
  { id: 'abuela', edad: [38, 62], quien: 'abuela',
    texto: '«Hijo, con lo que sube todo, la pensión ya no me llega para nada.»',
    izq: { t: 'Haber invertido, abuela', c: -15, r: 5 },
    der: { t: 'Ya te echo yo una mano', b: -10, c: 15 } },
  { id: 'bonos', edad: [45, 66], quien: 'abuela', con: 'lucia',
    texto: '«Manolo, ¿eso de los bonos del Estado es seguro?»',
    izq: { t: 'Te lo explico con las croquetas', r: 10, c: -5, di: 'Luego lo cuenta en el bar como un experto. Le dice a la abuela que con el Estado no se puede perder nunca. Si los vende antes de tiempo y han bajado, sí. Lucía cierra los ojos.' },
    der: { t: 'Pregúntale a Lucía', r: -5, c: 5, di: 'Lucía se lo explica: es prestarle dinero al Estado a cambio de unos intereses. Muy seguro si se espera hasta el final.' } },

  // ================= El bar =================
  { id: 'partido', edad: [35, 66], quien: 'paco', relleno: true, si: s => !s.f.barCerrado,
    texto: '«¿Te vienes a la peña a ver el partido?»',
    izq: { t: 'Hoy me quedo con Paqui', c: 10, r: -10 },
    der: { t: '¡Dame diez minutos!', c: -10, r: 10 } },
  { id: 'clasico', edad: [35, 66], quien: 'paco', relleno: true, si: s => !s.f.barCerrado,
    texto: '«El domingo hay clásico, Manolo. ¿Te guardo sitio en la peña?»',
    izq: { t: 'Lo veo en casa con Paqui', c: 10, r: -10 },
    der: { t: '¡Ese no me lo pierdo!', c: -10, r: 10 } },
  { id: 'pacoConsejo', edad: [36, 64], quien: 'paco', si: s => !s.f.barCerrado,
    texto: '«Manolo, tú que sabes de esto, ¿dónde meto lo mío?»',
    izq: { t: 'En un indexado, y a esperar', r: -10, di: 'Paco bosteza. Comprar un poco de todo y esperar no tiene ninguna emoción, y por eso cuesta menos dejarlo quieto.' },
    der: { t: 'En lo de mi banco, que es muy serio', r: 10, di: 'Paco se queda tan contento y en el bar le toman por un entendido. Lo que cobra ese fondo, ni lo pregunta.' } },
  { id: 'ronda', edad: [35, 66], quien: 'paco', relleno: true, si: s => !s.f.barCerrado,
    texto: '«Hoy es tu santo, Manolo. La ronda la pagas tú, ¿no?»',
    izq: { t: 'Una, y me voy a casa', b: -5, c: 5, r: -5 },
    der: { t: '¡Ronda para todo el bar!', b: -15, r: 15 } },
  { id: 'maximos', edad: [44, 60], quien: 'tele', img: 'assets/arte/tele_sube.jpeg', si: invertido,
    texto: 'La bolsa está más alta que nunca. En la cola del pan solo se habla de inteligencia artificial.',
    izq: { t: 'Yo sigo con lo mío', r: -10, di: 'En el bar todos han metido y Manolo no tiene nada que contar.' },
    der: { t: '¡Meto casi todo el colchón!', mete: 30, r: 10, di: 'En el bar brinda con todos. Más cartera, menos colchón. El próximo imprevisto lo dirá.' } },

  // ================= Caídas y momentos fijos =================
  { id: 'caida1', en: 41, quien: 'tele', img: 'assets/arte/tele_cae.jpeg', golpe: .34, si: invertido,
    texto: 'La bolsa se hunde. En todas las cadenas, tertulianos con cara de funeral. Paco ya se está riendo.',
    izq: { t: '¡Paqui, saca lo mío!', prod: 'cuenta', aporta: false, c: 10, set: 'vendio', luego: ['rebote', 2], di: 'Paqui respira. Vende en el peor día. Hasta ahora era una bajada; al vender, se convierte en pérdida de verdad.' },
    der: { t: 'Apago la tele y aguanto', r: -5, set: 'aguanto1', di: 'Paco se ríe de él en la barra. Duele mirar la cartera. Manolo decide no mirarla y esperar a que se recupere, aunque tarde.' } },
  { id: 'caida1b', en: 41, quien: 'tele', img: 'assets/arte/tele_cae.jpeg', si: s => !invertido(s),
    texto: 'La bolsa se hunde y la tele no habla de otra cosa. Manolo, con todo en la cuenta, lo ve desde el sofá.',
    izq: { t: 'Ya decía yo que era un casino', r: 10, di: 'En el bar le dan la razón. Y el dinero sigue en la cuenta, perdiendo un poco cada año con la subida de precios.' },
    der: { t: 'Ahora está todo más barato', prod: 'indexado', aporta: true, r: -10, di: 'En el bar le toman por loco. Entra en plena caída, sin saber si bajará más. Nadie lo sabe.' } },
  { id: 'elecciones', en: 48, quien: 'paco', si: invertido,
    texto: '«¡Elecciones anticipadas! Yo lo saco todo hasta que pase, Manolo. Esto se va al garete.»',
    izq: { t: 'Yo también me salgo', prod: 'cuenta', aporta: false, r: 10, set: 'vendio', luego: ['rebote', 3], di: 'Paco brinda con él. Las elecciones pasan. La bolsa ni se entera, y Manolo se lo pierde desde fuera.' },
    der: { t: 'Mis empresas ni votan', r: -10, di: 'Paco le llama inconsciente. Las empresas siguieron vendiendo lo mismo. La cartera, a lo suyo.' } },
  { id: 'rebote', sigue: true, reintenta: true, quien: 'tele', img: 'assets/arte/tele_sube.jpeg',
    // una vez por vida: si Manolo vende dos veces, el mismo aviso otra vez sonaba a carta repetida
    si: s => !s.usadas.rebote && s.prod === 'cuenta' && s.indiceVenta && s.indice > s.indiceVenta * 1.08,
    texto: 'La bolsa ha seguido a lo suyo y ya está bastante más alta que el día en que Manolo vendió.',
    izq: { t: 'Ahora sí, vuelvo a entrar', prod: 'indexado', aporta: true, r: -5, di: 'En el bar le recuerdan que salió corriendo. Vuelve a entrar más caro de lo que salió. Lo que subió mientras estaba fuera, perdido.' },
    der: { t: 'Ya no me fío de nada', r: 5, di: 'En el bar le dan la razón: «es un casino». El dinero se queda en la cuenta, perdiendo un poco cada año con la subida de precios.' } },
  { id: 'plazo', en: 54, quien: 'lucia', si: invertido,
    texto: '«Tito, te quedan unos diez años para jubilarte. ¿Pasamos una parte a algo más tranquilo, que suba menos pero baje menos?»',
    izq: { t: 'Yo, a tope hasta el final', r: 10, di: 'En el bar le aplauden. Si ahora llega un susto, le pillará con todo dentro.' },
    der: { t: 'Venga, una parte', set: 'prudente', r: -5, c: 5, di: 'Paqui, más tranquila; en el bar dicen que se ha hecho mayor. Si ahora llega un susto, le pillará con la mitad.' } },
  { id: 'caida2', en: 58, quien: 'paqui', golpe: .30, si: invertido,
    texto: '«Manolo, en la tele dicen que es la peor caída en diez años. ¿Y lo nuestro?»',
    izq: { t: '¡Lo saco todo!', prod: 'cuenta', aporta: false, c: 10, set: 'vendio', luego: ['rebote', 2], di: 'Paqui se queda tranquila. Lo saca en el peor momento. Lo que había bajado ya no podrá recuperarse.' },
    der: { t: 'Tranquila, esto ya lo vivimos', c: -10, r: 5, set: 'aguanto2', di: 'Paqui no lo tiene tan claro. En el bar presume de no haber vendido.' } },
  { id: 'caida2b', en: 58, quien: 'paqui', si: s => !invertido(s),
    texto: '«Dicen en la tele que la bolsa se hunde otra vez. Menos mal que lo tienes en la cuenta, ¿no?»',
    izq: { t: 'Es que soy muy listo', r: 10, c: 5, di: 'Paqui le da la razón y en el bar presume. Pero en la cuenta también se pierde, poco a poco: los precios suben y el dinero quieto compra menos.' },
    der: { t: 'Me da que me lo he perdido todo', r: -10, c: 5, di: 'Eso no lo cuenta en el bar. En la cuenta no se pierde de golpe. Se pierde poco a poco: los precios suben y el dinero quieto compra menos.' } },
  { id: 'jubila', en: 63, quien: 'paqui', si: s => s.val >= META,
    texto: '«Manolo, con lo que tenemos, ¿y si nos jubilamos ya y nos vamos al bungalow?»',
    izq: { t: 'Hasta los 67, como Dios manda', c: -15 },
    der: { t: '¡Benidorm, allá vamos!', fin: 'playa' } },
  { id: 'jubilaNo', en: 63, quien: 'paqui', si: s => s.val < META,
    texto: '«Manolo, la vecina se jubila ya. ¿Nosotros cuándo?»',
    izq: { t: 'Cuando toque, mujer', c: -10 },
    der: { t: 'Echamos cuentas mañana', c: 5, r: -5, di: 'Una noche con Paqui y la calculadora en vez de en el bar. Las cuentas no salen. Toca seguir hasta los 67.' } },

  // ================= Fermín, más ofertas =================
  { id: 'ferminPasado', edad: [37, 55], quien: 'fermin', si: s => s.prod !== 'banco' && s.prod !== 'exclusivo',
    texto: '«Mira este fondo, Manolo: el año pasado ganó un 30 %. ¡Un 30!»',
    izq: { t: 'Me llevo el folleto', r: -10, di: 'En el bar todos se apuntan al «del 30 %» y Manolo no. Lo que ganó un fondo el año pasado no dice nada del que viene. Por eso lo avisan en letra pequeña en todos los folletos.' },
    der: { t: 'Apúntame a ese', prod: 'banco', r: 10, c: 5, di: 'Paqui ya lo ve hecho, y en el bar presume del 30 %. Llega tarde: ese 30 % ya lo ganó otro. Él entra ahora, y con la comisión de siempre.' } },
  { id: 'ferminDoble', edad: [40, 58], quien: 'fermin', si: s => s.prod === 'banco',
    texto: '«Te paso a un fondo que invierte en los mejores fondos del mundo. Lo más de lo más.»',
    izq: { t: 'Cámbiamelo, Fermín', pierde: .02, r: 5, c: 5, di: '«Lo más de lo más» suena bien en casa y en el bar. Un fondo que compra otros fondos cobra él y cobran los de dentro. Este año ya se nota.' },
    der: { t: 'Me quedo como estoy', r: -10, di: 'En el bar no entienden que diga que no a «lo mejor del mundo». Las comisiones habrían sido dos: la del fondo de Fermín y la de cada fondo que lleva dentro.' } },
  { id: 'ferminVuelve', edad: [42, 62], quien: 'fermin', si: s => s.prod === 'indexado',
    texto: '«Manolo, te echamos de menos. Si vuelves al fondo del banco, te regalo una tele.»',
    izq: { t: 'Sin tele, gracias', r: -5, c: -10, di: 'Una tele se paga una vez. La comisión de Fermín se paga todos los años.' },
    der: { t: 'Vuelvo, y la tele a casa', prod: 'banco', c: 10, r: 5, di: 'La tele sale cara: la paga con la comisión de cada año, todos los años que se quede.' } },
  { id: 'ferminGarantizado', edad: [50, 62], quien: 'fermin', si: s => s.prod === 'cuenta',
    texto: '«A tu edad, lo mejor es algo garantizado: dentro de ocho años recuperas lo que metas, pase lo que pase.»',
    izq: { t: 'Eso me deja dormir', prod: 'banco', c: 10, di: 'Paqui duerme tranquila. «Garantizado» quiere decir que te devuelven lo que metiste, no que ganes. Y mientras, Fermín cobra.' },
    der: { t: 'Me lo pienso', r: -5, c: -5, di: 'Paqui prefería algo garantizado. Recuperar lo mismo dentro de ocho años es recuperar menos, porque para entonces todo costará más.' } },

  // ================= Estafas y apuestas =================
  { id: 'chiringuito', edad: [40, 60], quien: 'pedro', si: s => s.val > 3000,
    texto: '«Manolo, mira este enlace: un 2 % a la semana, garantizado. Mi cuñado ya ha doblado lo suyo.»',
    izq: { t: 'De enlaces no me fío', r: -10, di: 'Pedro le llama desconfiado delante de todos. En la web de la CNMV, el organismo que vigila a quien vende inversiones, se puede mirar si una empresa tiene permiso para pedirte dinero.' },
    der: { t: 'Mando un poco, a ver', pierde: .15, lleva: 'Un chiringuito', r: 10, set: 'chiringuito', luego: ['chiringuito2', 1], di: 'En el bar presume de lo que gana. Manda el dinero. Los primeros días, la web dice que va ganando.' } },
  { id: 'chiringuito2', sigue: true, quien: 'pedro', si: s => s.f.chiringuito,
    texto: '«Manolo, la web ha desaparecido. Y el teléfono no lo coge nadie.»',
    izq: { t: 'Lo denuncio', r: -10, unset: 'chiringuito', di: 'En el bar se entera todo el mundo de que le han timado. Se denuncia, pero el dinero no vuelve. Era un chiringuito: una empresa sin permiso que desaparece con lo que le mandan.' },
    der: { t: 'Ya aparecerá', r: 5, unset: 'chiringuito', di: 'Como no lo cuenta, en el bar nadie sabe nada. No aparece. Ganar mucho, rápido y seguro a la vez es la seña de una estafa.' } },
  { id: 'ivanCripto', edad: [47, 54], quien: 'ivan',
    texto: '«Papá, mete algo en criptomonedas, que en clase todos se están forrando.»',
    izq: { t: 'Eso, para los jóvenes', r: -5, c: -5, di: 'Invertir solo en lo que entiendes, y sabiendo cuánto puedes perder. Iván pone los ojos en blanco.' },
    der: { t: 'Un poquito, para probar', mete: 10, r: 5, c: 5, set: 'cripto', luego: [['ivanCripto2', 'ivanCripto2', 'ivanCriptoSube'], 2], di: 'Iván, encantado, y en el bar presume de cripto. Al día siguiente vale el doble. Al otro, la mitad.' } },
  { id: 'ivanCripto2', sigue: true, quien: 'ivan', si: s => s.f.cripto,
    texto: '«Papá, la moneda esa… ha caído un 80 %.»',
    izq: { t: 'Pues meto más, que está barata', mete: 5, gasta: 520, r: 5, unset: 'cripto', di: 'En el bar le llaman valiente. Sigue cayendo. Que algo haya bajado mucho no quiere decir que vaya a volver a subir.' },
    der: { t: 'Lección aprendida', gasta: 320, unset: 'cripto', di: 'Por suerte era poco. Lo que sube muy deprisa también baja muy deprisa.' } },
  { id: 'loteria', edad: [35, 66], quien: 'paco', relleno: true, si: s => !s.f.barCerrado,
    texto: '«Ya tengo los décimos de Navidad, Manolo. ¿Cuántos te guardo?»',
    izq: { t: 'Uno, por no quedarme fuera', b: -2, r: 5 },
    der: { t: 'Diez, que este año toca', b: -12, r: 10, luego: ['loteriaPedrea', 1, .25], di: 'De cada 100 que se juegan en la lotería de Navidad, vuelven unos 70 en premios. El resto se lo queda la casa.' } },
  { id: 'sustoBolsa', edad: [36, 66], quien: 'tele', img: 'assets/arte/tele_cae.jpeg', golpe: .05, si: invertido,
    texto: 'La bolsa baja un 5 % en una semana. En el telediario ponen música de miedo.',
    izq: { t: 'Lo saco por si acaso', prod: 'cuenta', aporta: false, c: 5, set: 'vendio', luego: ['rebote', 2], di: 'Paqui, más tranquila. Vende con un 5 % menos. Si la bolsa se recupera, ya no estará dentro para verlo.' },
    der: { t: 'Ni caso', r: -5, di: 'En el bar todos venden y le miran raro. Bajadas así hay casi todos los años. Quien invierte en bolsa para muchos años cuenta con ellas.' } },

  // ================= Repartir el riesgo =================
  { id: 'fabrica1', edad: [38, 50], quien: 'pedro',
    texto: '«La fábrica vende acciones a los empleados con descuento. Yo voy a meter todos mis ahorros.»',
    izq: { t: 'Con el sueldo ya tengo', r: -10, di: 'Media barra mete en la fábrica y Manolo se queda fuera. Si tu sueldo y tus ahorros dependen de la misma empresa, un mal año te pilla por los dos lados.' },
    der: { t: '¡Todo a la fábrica!', mete: 20, r: 10, set: 'fabrica', luego: [['fabrica2', 'fabricaBien'], 4], di: 'En el bar brindan por la fábrica. Ahora el sueldo y buena parte del ahorro dependen de la misma empresa.' } },
  { id: 'fabrica2', sigue: true, quien: 'pedro', si: s => s.f.fabrica,
    texto: '«Malas noticias: la fábrica recorta, se acaban las horas extra y sus acciones se han hundido.»',
    izq: { t: 'Vendo y lo reparto en un indexado', gasta: 400, b: -10, prod: 'indexado', r: -5, unset: 'fabrica', di: 'En el bar dicen que ha abandonado a la fábrica. Pierde lo que ha caído, pero desde hoy su dinero está repartido entre miles de empresas.' },
    der: { t: 'Aguanto, que es mi casa', gasta: 600, b: -10, r: 5, unset: 'fabrica', di: 'En el bar le aplauden la lealtad. La acción sigue bajando. Repartir el dinero entre muchas empresas evita depender de una sola.' } },
  { id: 'suegraPiso', edad: [38, 55], quien: 'suegra',
    texto: '«Manolo, lo que hay que hacer es comprar pisos. Los pisos nunca bajan.»',
    izq: { t: 'Pues alguna vez han bajado', r: -5, c: -5, di: 'La suegra se ofende, y en el bar tampoco quieren oírlo. En España los pisos bajaron mucho después de 2008. Todo lo que puede subir puede bajar.' },
    der: { t: 'Tiene usted razón', c: 10, r: 5, di: 'La suegra se queda contenta, y en el bar opinan igual. Que algo «nunca baja» se ha dicho de casi todo, y casi todo ha bajado alguna vez.' } },

  // ================= Ahorrar =================
  { id: 'sueldo', edad: [38, 55], quien: 'paqui',
    texto: '«Manolo, ¿es verdad que os suben el sueldo? ¡Un 10 %!»',
    izq: { t: 'Ahorro la mitad de la subida', set: 'ahorraMas', r: -5, c: -5, di: 'Paqui quería celebrarlo, y en el bar le llaman agarrado. El sueldo sube y el ahorro también. Lo normal es lo contrario: que los gastos suban detrás.' },
    der: { t: '¡Coche mejor y cenas fuera!', b: -5, c: 5, r: 10, di: 'Paqui, encantada, y en el bar le ven con coche nuevo. El sueldo sube y los gastos detrás. A fin de año, el ahorro es el mismo de antes.' } },
  { id: 'presupuesto', edad: [36, 66], quien: 'paqui',
    texto: '«Manolo, este mes no sé dónde se ha ido el dinero. ¿Apuntamos los gastos?»',
    izq: { t: 'Eso es de agarrados', c: -10, r: 5, di: 'Paqui se queda sin saber adónde va el dinero. En el bar le ríen la frase.' },
    der: { t: 'Venga, a apuntar', b: 10, r: -10, di: 'En la lista también salen las cañas, y alguna cae. Aparecen cuatro suscripciones que no usa nadie. Ahorrar empieza por saber en qué se va el dinero.' } },
  { id: 'paro', edad: [44, 60], quien: 'paqui',
    texto: '«Manolo, ¿qué es eso de que en la fábrica os mandan seis meses a casa con medio sueldo?»',
    izq: { t: 'Tiramos del colchón', b: -25, c: -5, di: 'Para esto está el colchón: seis meses tirando de él sin tocar la cartera.' },
    der: { t: 'Vendo cartera para ir tirando', paga: 25, c: -5, di: 'Toca vender cartera, sea buen o mal momento. Con un colchón en el bolsillo no habría hecho falta.' } },
  { id: 'numeros', edad: [44, 54], quien: 'paqui', si: s => s.objetivo === 'benidorm',
    texto: '«Manolo, ¿cuánto necesitaremos para jubilarnos tranquilos?»',
    izq: { t: 'Ya veremos', c: -5 },
    der: { t: 'Hacemos números', c: 5, r: -5, di: 'Una tarde con Paqui y la calculadora en vez de en el bar. Con lo que gastan al mes y los años que les quedan, salen unas 20.000 cañas. Es la meta que tienen arriba.' } },
  { id: 'herencia', edad: [45, 60], quien: 'paqui',
    texto: '«La tía Pilar nos ha dejado 5.000 cañas. ¿Qué hacemos con ellas?»',
    izq: { t: 'Reformamos la cocina', c: 15, di: 'Cocina nueva. Gastarlo también es una opción, si se decide pensándolo.' },
    der: { t: 'A la cartera', entra: 5000, c: -5, di: 'Paqui se queda sin cocina nueva. Las 5.000 cañas pasan a la cartera, donde está el resto del ahorro.' } },
  { id: 'mirarApp', edad: [40, 66], quien: 'paqui', si: invertido,
    texto: '«Manolo, llevas toda la cena mirando la cartera en el móvil.»',
    izq: { t: 'Es que hoy baja', c: -10, r: 5, di: 'En el bar cuenta cómo va al minuto. Mirarla cada día no la hace crecer. Solo da ganas de tocarla en el peor momento.' },
    der: { t: 'Tienes razón, la borro', c: 10, di: 'Lo que es para dentro de veinte años no hace falta mirarlo cada día.' } },
  { id: 'abuelaDeposito', edad: [36, 58], quien: 'abuela',
    texto: '«Hijo, en el banco me dan un 3 % por dejarles el dinero un año. ¿Lo hago?»',
    izq: { t: 'Hazlo, abuela', c: 5, di: 'Un depósito no arriesga y aguanta mejor la subida de precios que la cuenta. Para dinero que vas a necesitar pronto, va bien.' },
    der: { t: 'Eso no da para nada', r: 5, c: -5, di: 'La abuela se queda preocupada, y en el bar le ríen la frase. Para la abuela, que puede necesitar el dinero cualquier mes, el depósito era buena idea.' } },

  // ================= Deudas y préstamos =================
  { id: 'revolving', edad: [36, 56], quien: 'tele',
    texto: 'Anuncio en la tele: «¿Un capricho? Dinero al momento y sin papeles. Paga solo 30 al mes.»',
    izq: { t: 'Ya ahorraré para ella', r: -5, c: -5, di: 'Paqui quería la tele grande, y el fútbol lo seguirán viendo en la pequeña. Ahorrar antes de comprar es más lento, pero sin intereses.' },
    der: { t: 'Pues la tele grande', c: 5, r: 5, set: 'revolving', luego: ['revolving2', 3], di: 'Paqui, encantada, y los amigos vienen a ver el fútbol. La cuota es pequeña, pero casi toda se va en intereses.' } },
  { id: 'revolving2', sigue: true, quien: 'paqui', si: s => s.f.revolving,
    texto: '«Manolo, llevamos tres años pagando la tele y debemos casi lo mismo que al principio.»',
    izq: { t: 'Lo pagamos todo del colchón', b: -15, unset: 'revolving', di: 'Era una tarjeta revolving: cuota baja e intereses altísimos. Pagando el mínimo, no se acaba nunca.' },
    der: { t: 'Seguimos con la cuota', c: -10, luego: ['revolving3', 3], di: 'La cuota sigue saliendo cada mes, y casi toda son intereses.' } },
  { id: 'revolving3', sigue: true, quien: 'paqui', si: s => s.f.revolving,
    texto: '«Manolo, la tele ya ni se enciende bien y la seguimos pagando.»',
    izq: { t: 'Lo liquidamos del colchón', b: -15, unset: 'revolving', di: 'Seis años pagando una tele. Con una revolving, la cuota mínima casi no baja la deuda.' },
    der: { t: 'Que siga la cuota', c: -10, di: 'La cuota seguirá ahí mientras quede deuda, y con estos intereses queda para rato.' } },
  { id: 'prestamoPaco', edad: [40, 58], quien: 'paco', si: s => !s.f.barCerrado,
    texto: '«Manolo, tengo que cambiar la cafetera del bar. ¿Me dejas 1.000 cañas? Te las devuelvo en un año.»',
    izq: { t: 'Entre amigos, mejor no', r: -10, di: 'Paco pone mala cara un par de semanas. Se le acaba pasando.' },
    der: { t: 'Claro, hombre', b: -15, r: 10, luego: ['prestamoPaco2', 2] } },
  { id: 'prestamoPaco2', sigue: true, quien: 'paco', si: s => !s.f.barCerrado,
    texto: '«Lo de la cafetera… ¿te importa si te lo devuelvo poco a poco?»',
    izq: { t: 'Me hace falta ya', b: 8, r: -10, di: 'Paco devuelve la mitad, a disgusto.' },
    der: { t: 'Sin prisa', r: 5, di: 'No vuelve nunca del todo. A un amigo se le presta lo que se pueda perder sin enfadarse.' } },

  // ================= No siempre acierta el mismo =================
  { id: 'ferminIndexado', edad: [38, 60], quien: 'fermin', si: s => s.prod === 'banco' || s.prod === 'cuenta',
    texto: '«Manolo, el banco ha sacado un fondo que copia la bolsa entera y cobra poquísimo. A mí no me da comisión, pero es bueno.»',
    izq: { t: 'De ti no me fío, Fermín', r: 5, di: 'En el bar le ríen la frase. Pero esta vez Fermín decía la verdad. En un indexado lo que hay que mirar es lo que cobra, no quién lo trae.' },
    der: { t: 'Si cobra poco, adelante', prod: 'indexado', aporta: true, r: -5, di: 'En el bar dicen que se ha ablandado con Fermín. Un indexado del banco hace lo mismo que cualquier otro indexado. Lo que importa es lo que cobra.' } },
  { id: 'pacoAcierta', edad: [40, 60], quien: 'paco', si: s => !s.f.barCerrado,
    texto: '«Yo lo que voy a necesitar este año lo tengo en la cuenta. Lo que no voy a tocar en diez años, en la bolsa. Lo leí en un sobre de azúcar.»',
    izq: { t: 'Paco, tú de esto no sabes', r: 10, di: 'En la barra se ríen todos con Manolo. Pero el sobre tenía razón: lo que vas a necesitar pronto, a mano; lo de muchos años, invertido.' },
    der: { t: 'Oye, pues tiene sentido', r: -5, c: 5, di: 'En la barra se ríen de Manolo por hacer caso a un sobre de azúcar. Pero es así: lo que vas a necesitar pronto, a mano; lo de muchos años, invertido.' } },
  { id: 'luciaColchon', edad: [40, 60], quien: 'lucia', si: s => s.aporta && s.b < 25,
    texto: '«Tito, ¿y si subes lo que metes cada mes? Cuanto antes, mejor.»',
    izq: { t: 'Antes quiero un colchón', di: 'Con el bolsillo tan justo, el primer imprevisto le obligaría a vender cartera. Primero el colchón.' },
    der: { t: 'Si lo dice Lucía…', set: 'ahorraMas', b: -10, c: -5, di: 'Mete más cada mes y el bolsillo se queda en nada. Hasta un buen consejo necesita un colchón debajo.' } },
  { id: 'suegraColchon', edad: [36, 50], quien: 'suegra',
    texto: '«Manolo, antes de meter el dinero en nada, ten guardado para seis meses de gastos. Lo decía mi padre.»',
    izq: { t: 'Ya estamos con su padre', c: -10, r: 5, di: 'La suegra se ofende; en el bar le ríen el chiste. El padre de la suegra tenía razón: unos meses de gastos a mano antes de invertir.' },
    der: { t: 'En eso tiene razón', c: 10, r: -5, di: 'Unos meses de gastos a mano antes de invertir. La suegra lo apunta en el calendario.' } },

  // ================= Cuando un marcador se va a un extremo =================
  { id: 'barraAlta', edad: [36, 66], quien: 'paco', urge: true, si: s => s.r >= 78 && !s.f.barCerrado,
    texto: '«Manolo, en la peña quieren que seas el tesorero. Y todos preguntan qué tienen que comprar.»',
    izq: { t: 'Yo solo hablo de fútbol', r: -15, c: 5, di: 'La peña busca otro tesorero. Paqui, más tranquila.' },
    der: { t: 'Que vengan, que les cuento', r: 10, di: 'Medio bar compra lo que dice Manolo. Si sale mal, también será culpa suya.' } },
  { id: 'barraBaja', edad: [36, 66], quien: 'paco', urge: true, si: s => s.r <= 22 && !s.f.barCerrado,
    texto: '«Manolo, en el bar dicen que te has vuelto un aburrido. Ya nadie te pregunta nada.»',
    izq: { t: 'Pues que digan', r: -5, c: 5 },
    der: { t: '¡Ronda para todos!', b: -10, r: 15 } },
  { id: 'casaBaja', edad: [36, 66], quien: 'paqui', urge: true, si: s => s.c <= 22,
    texto: '«Manolo, o cambias algo o me voy una temporada a casa de mi hermana.»',
    izq: { t: 'Ya se le pasará', c: -10, r: 5, di: 'Se va al bar a esperar a que se le pase.' },
    der: { t: 'Un fin de semana tú y yo', b: -12, c: 20 } },
  { id: 'casaAlta', edad: [36, 66], quien: 'paqui', urge: true, si: s => s.c >= 80,
    texto: '«Manolo, sal un poco, que me tienes agobiada todo el día en casa.»',
    izq: { t: 'Me voy con Paco', c: -10, r: 10 },
    der: { t: 'Me quedo, que se está bien', c: 5 } },
  { id: 'bolsilloAlto', edad: [36, 66], quien: 'paqui', urge: true, si: s => s.b >= 80,
    texto: '«Manolo, en la cuenta tenemos más de lo que hace falta para cualquier susto. ¿Qué hacemos con lo que sobra?»',
    izq: { t: 'Un capricho, que toca', b: -20, c: 10 },
    der: { t: 'A la cartera, que trabaje', mete: 30, di: 'En el bolsillo se queda lo que hace falta para los sustos. El resto, a la cartera.' } },
  { id: 'bolsilloBajo', edad: [36, 66], quien: 'paqui', urge: true, si: s => s.b <= 20 && s.aporta,
    texto: '«Llegamos a fin de mes con lo justo, Manolo. Y lo de meter cada mes en el fondo…»',
    izq: { t: 'Recorto en el bar', b: 10, r: -10 },
    der: { t: 'Dejo de meter un tiempo', aporta: false, b: 8, di: 'Deja de invertir cada mes para rehacer el colchón. Lo que ya tiene sigue invertido.' } },
  { id: 'bolsilloBajo2', edad: [36, 66], quien: 'paqui', urge: true, si: s => s.b <= 20 && !s.aporta && s.val > 1000,
    texto: '«Llegamos a fin de mes con lo justo, Manolo.»',
    izq: { t: 'Recorto en el bar', b: 10, r: -10 },
    der: { t: 'Saco algo de la cartera', saca: 12, di: 'Sacar ahorros para el día a día obliga a vender, sea buen o mal momento.' } },

  // ================= Lo que no siempre sale igual =================
  { id: 'ivanCriptoSube', sigue: true, quien: 'ivan', si: s => s.f.cripto,
    texto: '«¡Papá, la moneda se ha multiplicado por tres!»',
    izq: { t: 'Vendo, y a lo de siempre', entra: 800, r: 5, unset: 'cripto', di: 'En el bar le aplauden que se haya retirado a tiempo. Esta vez salió bien. Recoger lo ganado y volver a lo aburrido evita que la suerte se lo vuelva a llevar.' },
    der: { t: '¡Esto se va a la luna!', r: 10, luego: ['ivanCripto3', 1], di: 'En el bar le llaman el rey de las cripto. Se queda dentro, con todo lo ganado en juego.' } },
  { id: 'ivanCripto3', sigue: true, quien: 'ivan', sola: true, si: s => s.f.cripto,
    texto: '«Papá… la moneda ha vuelto a caer. Ya vale menos que cuando la compraste.»',
    op: { t: 'De vuelta a la casilla de salida', gasta: 300, r: -5, unset: 'cripto', di: 'Lo que subió tan deprisa se fue igual de deprisa, y un poco más.' } },
  { id: 'fabricaBien', sigue: true, quien: 'pedro', si: s => s.f.fabrica,
    texto: '«¡La fábrica ha tenido un año buenísimo! Las acciones han subido un 40 %.»',
    izq: { t: 'Vendo y lo reparto', entra: 320, prod: 'indexado', r: -5, unset: 'fabrica', di: 'En el bar dicen que vender ahora es de cobardes. Recoge lo ganado y deja de depender de una sola empresa.' },
    der: { t: 'Ni las toco, que suben', r: 10, luego: ['fabrica2', 3], di: 'En el bar brindan por la fábrica. El sueldo y buena parte del ahorro siguen en la misma empresa.' } },
  { id: 'loteriaPedrea', sigue: true, quien: 'paco', sola: true, si: s => !s.f.barCerrado,
    texto: '«¡Manolo, la pedrea! Nos han devuelto lo de los décimos.»',
    op: { t: '¡Ronda!', b: 6, r: 5, di: 'Le devuelven casi lo que costó. Es lo que toca la mayoría de los años que toca algo.' } },

  // ================= Familia =================
  { id: 'boda', edad: [52, 62], quien: 'vane',
    texto: '«¡Papá, nos casamos! ¿Nos ayudáis con el banquete?»',
    izq: { t: 'Algo sencillo, hija', b: -5, c: -5 },
    der: { t: '¡Boda por todo lo alto!', b: -25, c: 15, r: 10 } },

  // ================= Sin elección =================
  { id: 'julianNada', edad: [50, 66], quien: 'julian', sola: true, si: s => s.aporta,
    texto: '«¿Ves, Manolo? Yo ya ni me acuerdo de que lo tengo. Y ahí sigue, creciendo.»',
    op: { t: 'Como el mío', c: 5 } },
  { id: 'vaneTrabajo', edad: [44, 52], quien: 'vane', sola: true,
    texto: '«¡Papá, me han cogido en el hospital! Con contrato fijo.»',
    op: { t: '¡Esa es mi Vane!', c: 5 } },
  { id: 'abuela90', edad: [50, 60], quien: 'abuela', sola: true,
    texto: '«Noventa años, hijo. Y la pensión, cada año me llega para menos.»',
    op: { t: 'Por muchos más, abuela', c: 5 } },

  // ================= Cartas de los objetivos =================
  { id: 'uniSi', en: 50, quien: 'ivan', si: s => s.objetivo === 'uni' && s.val >= PROXIMOS.uni.meta,
    texto: '«¡Papá, me han cogido en la universidad! ¿Podemos pagarla?»',
    izq: { t: 'Que pida una beca', c: -15, di: 'Iván se queda mirando la cartera de su padre.' },
    der: { t: 'La pagamos con la cartera', gasta: PROXIMOS.uni.meta, c: 15, set: 'cumplido', di: 'Para esto se ahorraba. Objetivo cumplido.' } },
  { id: 'uniNo', en: 50, quien: 'ivan', si: s => s.objetivo === 'uni' && s.val < PROXIMOS.uni.meta,
    texto: '«¡Papá, me han cogido en la universidad! ¿Podemos pagarla?»',
    izq: { t: 'Que pida un préstamo', c: -15, di: 'La cartera no llegaba. Iván empezará la carrera debiendo dinero.' },
    der: { t: 'Del colchón, como sea', b: -35, c: 10, di: 'La cartera no llegaba y el colchón se queda temblando.' } },
  { id: 'pisoSi', en: 55, quien: 'vane', si: s => s.objetivo === 'piso' && s.val >= PROXIMOS.piso.meta,
    texto: '«Papá, hemos encontrado piso. Nos falta la entrada.»',
    izq: { t: 'Que esperéis un poco', c: -15 },
    der: { t: 'Os la damos de la cartera', gasta: PROXIMOS.piso.meta, c: 15, set: 'cumplido', di: 'Vane tiene llaves nuevas. Objetivo cumplido.' } },
  { id: 'pisoNo', en: 55, quien: 'vane', si: s => s.objetivo === 'piso' && s.val < PROXIMOS.piso.meta,
    texto: '«Papá, hemos encontrado piso. Nos falta la entrada.»',
    izq: { t: 'No nos llega, hija', c: -15, di: 'La cartera no llegaba a tiempo. El piso se lo queda otra pareja.' },
    der: { t: 'Del colchón, como sea', b: -35, c: 10 } },

  // ================= Cartas sin elección =================
  { id: 'nieto', edad: [57, 64], quien: 'vane', lugar: 'cocina', sola: true,
    texto: '«Papá, siéntate. Vas a ser abuelo.»',
    op: { t: '¡El abuelo Manolo!', c: 5 } },
  { id: 'cierraBar', edad: [60, 65], quien: 'paco', sola: true,
    texto: '«Cierro el bar, Manolo. Me jubilo. Esta ronda va por la casa.»',
    op: { t: 'Por Paco', r: -10, c: 5, set: 'barCerrado' } },
  { id: 'luciaGestora', edad: [44, 54], quien: 'lucia', sola: true,
    texto: '«¡Tito, me han cogido en una empresa que lleva fondos de inversión! A ver si ahora me haces más caso.»',
    op: { t: 'Eso ya lo veremos', c: 5, r: -5 } },
];

// ---------- Conceptos vividos: los términos de esta vida, para la pantalla final ----------
// Cada término sale solo si Manolo lo ha vivido en esa vida. «vida» dice lo que le pasó a él,
// con sus cifras; «x» explica el término en llano. En el orden de esta lista, y como mucho 5.
// V: lo que ha vivido (productos, decisiones, caídas); L: lo que se ha llevado cada uno; F: el final.
// Legal revisa estos textos.
const TERMINOS = [
  // va primero: solo sale si la vida acaba sin colchón, y entonces es el que explica ese final
  { k: 'colchon', t: 'Colchón para imprevistos', si: (S, V, L, F) => F === 'b0',
    vida: () => 'Manolo se quedó sin dinero a mano justo cuando más lo necesitaba.',
    x: 'Dinero en la cuenta para unos meses de gastos. Con él, una avería no obliga a vender en mal momento ni a pedir prestado caro.' },
  { k: 'comision', t: 'Comisión', si: (S, V, L) => (L['Fermín'] || 0) >= 1,
    vida: (S, V, L, n) => `Fermín se llevó ${n(L['Fermín'])} cañas en comisiones, ganara o perdiera el fondo.`,
    x: 'Lo que cobra cada año quien te lleva el dinero, vaya bien o mal. Un 2 % suena a poco, pero se cobra sobre todo lo que tienes y año tras año, así que a la larga pesa mucho.' },
  // «vendio» lo ponen las caídas y también las elecciones, donde la bolsa no cae: por eso habla del miedo
  { k: 'vender', t: 'Vender con miedo', si: (S, V) => V.vendio,
    vida: () => 'Manolo sacó su dinero de la bolsa por miedo.',
    x: 'Cuando la bolsa cae o las noticias asustan, apetece salirse. Mientras no vendes, una bajada es solo eso. Al vender, la pérdida se vuelve de verdad y además te pierdes la recuperación, si llega.' },
  { k: 'aguantar', t: 'Aguantar una caída', si: (S, V) => !V.vendio && V.caida,
    vida: (S, V) => V.caida > 1 ? `Manolo vivió ${V.caida} caídas de la bolsa y no vendió.` : 'Manolo vivió una caída de la bolsa y no vendió.',
    x: 'La bolsa tiene años malos y quien invierte a largo plazo cuenta con ellos. Hasta ahora se ha recuperado de sus grandes caídas, a veces tardando años, aunque eso no asegura lo que pasará.' },
  { k: 'inflacion', t: 'Inflación', si: (S, V, L) => (L['Inflación'] || 0) >= 50,
    vida: (S, V, L, n) => `Con el dinero quieto en la cuenta, la inflación le quitó ${n(L['Inflación'])} cañas de lo que podía comprar.`,
    x: 'Los precios suben con los años. El dinero que se queda quieto compra un poco menos cada año, aunque el número de la cuenta no cambie.' },
  { k: 'apalancado', t: 'Producto apalancado', si: (S, V) => V.apalancado,
    vida: (S, V, L, n) => (L['El apalancado'] || 0) >= 1 ? `El producto apalancado le costó ${n(L['El apalancado'])} cañas.` : 'Manolo metió su dinero en un producto apalancado.',
    x: 'Multiplica lo que pasa en la bolsa: si sube un 10 %, ganas un 30 %, y si baja un 10 %, pierdes un 30 %. En una caída fuerte se puede perder casi todo.' },
  { k: 'trading', t: 'Comprar y vender cada día', si: (S, V, L) => V.trading || (L.Kevin || 0) >= 1,
    vida: (S, V, L, n) => (L.Kevin || 0) >= 1 ? `Kevin y su grupo VIP se llevaron ${n(L.Kevin)} cañas.` : 'Manolo se apuntó al curso de Kevin.',
    x: 'Intentar ganar con las subidas y bajadas de cada día. La mayoría de quienes lo hacen acaba perdiendo dinero. Quien gana seguro es quien cobra el curso y las comisiones.' },
  { k: 'chiringuito', t: 'Chiringuito financiero', si: (S, V, L) => V.chiringuito || (L['Un chiringuito'] || 0) >= 1,
    vida: (S, V, L, n) => (L['Un chiringuito'] || 0) >= 1 ? `Un chiringuito se quedó con ${n(L['Un chiringuito'])} cañas.` : 'A Manolo le ofrecieron una inversión que prometía demasiado.',
    x: 'Una empresa que ofrece inversiones sin estar autorizada. Prometen mucho y rápido. La CNMV publica en su web la lista de los que conoce.' },
  { k: 'indexado', t: 'Fondo indexado', si: (S, V) => V.indexado,
    vida: () => 'Manolo tuvo su dinero en un fondo indexado.',
    x: 'Un fondo que compra un poco de todas las empresas de un índice, por ejemplo las grandes del mundo, sin intentar adivinar cuáles irán mejor. Como nadie elige, cobra muy poco.' },
  { k: 'compuesto', t: 'Interés compuesto', si: (S, V, L, F) => V.aporta || F === 'jubila',
    vida: (S, V, L, n) => V.aporta ? 'Manolo metió dinero en su cartera cada año y lo dejó trabajar.' : `Con los mismos años de bolsa que Manolo, Julián metió un poco cada mes, no lo tocó y llegó a la jubilación con ${n(S.julian)} cañas.`,
    x: 'Lo que gana tu dinero un año se suma a lo que tienes, y al año siguiente también gana. Con muchos años por delante, ese efecto pesa más que cualquier acierto.' },
  { k: 'atado', t: 'Dinero atado', si: (S, V) => V.exclusivo,
    vida: () => 'Manolo firmó un fondo que no le dejaba sacar el dinero en diez años.',
    x: 'Hay productos que no te dejan recuperar el dinero durante años, o te cobran por hacerlo. Antes de firmar, conviene preguntar cuándo y cómo puedes sacarlo.' },
  { k: 'cripto', t: 'Criptomonedas', si: (S, V) => V.cripto,
    vida: () => 'Manolo metió algo en criptomonedas por consejo de Iván.',
    x: 'Su precio sube y baja muchísimo, a veces en días. Quien entra debería meter solo lo que pueda permitirse perder.' },
  { k: 'revolving', t: 'Tarjeta revolving', si: (S, V) => V.revolving,
    vida: () => 'Manolo pagó la tele con una tarjeta revolving.',
    x: 'Te deja pagar en cuotas pequeñas, pero con intereses muy altos. La deuda tarda años en bajar porque casi todo lo que pagas son intereses.' },
  { k: 'plazos', t: 'Comprar a plazos', si: (S, V) => V.coche,
    vida: () => 'Manolo se compró el coche a plazos.',
    x: 'Una cuota pequeña al mes parece poco, pero sumada a lo largo de los años cuesta bastante más que el precio del coche, y cada mes se come parte del colchón.' },
  { k: 'momento', t: 'Esperar el mejor momento', si: (S, V) => V.suelo,
    vida: () => 'Manolo esperó a que la bolsa bajara para entrar.',
    x: 'Nadie sabe de antemano cuándo la bolsa ha tocado fondo. Mientras se espera, el dinero no trabaja y los precios siguen subiendo.' },
  { k: 'loteria', t: 'Lotería', si: (S, V) => V['loteria.der'],
    vida: () => 'Manolo compró diez décimos de Navidad.',
    x: 'De cada 100 que se juegan en la lotería de Navidad, vuelven unos 70 en premios. De media, se pierde casi un tercio de lo jugado.' },
];
