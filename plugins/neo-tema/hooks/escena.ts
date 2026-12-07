// Escena "Aurora braille": sobre papel navy, una veta diagonal de puntos braille baja por el borde derecho en
// degradado cian → azul → violeta. Los puntos titilan y el tono de toda la veta se mece despacio entre cian y
// violeta. Al pie, el isotipo de Neotecnologías en puntos. El centro, donde va el texto, queda limpio.
// Solo arma texto: sin DOM ni importaciones, la misma salida en cada carga.
// Los colores van en clases del <style> de la escena: los del modo oscuro por defecto y los del claro en
// `@media (prefers-color-scheme: light)`, así la escena cambia sola cuando cambia el tema de la app.

const W = 1600
const H = 1000
/** Distancia entre puntos: un carácter braille son 2x4 puntos, con una columna y una fila de aire. */
const PASO = 8

/** Un color de parada de degradado y su opacidad. */
type Parada = readonly [color: string, opacidad: number]

/** Los colores de la escena en un modo. */
type Tonos = {
  papel: string
  /** La veta, de arriba abajo. */
  veta: readonly string[]
  /** El isotipo, de arriba a la izquierda abajo a la derecha. */
  logo: readonly string[]
  aura: Parada
  /** Luz violeta abajo a la izquierda: centro y mitad. */
  lado: readonly [Parada, Parada]
  /** Luz celeste arriba a la izquierda. */
  lado2: Parada
  /** Franja azul bajo la barra superior. */
  techo: Parada
  /** Luz azul detrás de la caja del mensaje: centro y mitad. */
  pie: readonly [Parada, Parada]
}

// Los azules de neotecnologias.com sobre navy: celeste pálido arriba → #0750FC → azul hondo abajo.
export const OSCURO: Tonos = {
  papel: '#0B1528',
  veta: ['#CDDCFE', '#8FAEFF', '#4D7CFF', '#0750FC', '#0E3A9F'],
  logo: ['#EEF3FF', '#AEC6FF'],
  aura: ['#14307A', 0.9],
  lado: [['#6A45E0', 0.6], ['#2A3FA8', 0.3]],
  lado2: ['#1F8FD8', 0.45],
  techo: ['#2F7BFF', 0.32],
  pie: [['#0750FC', 0.55], ['#3B2FA0', 0.18]],
}

// La misma escena de día: papel azul muy pálido, la veta de celeste a azul hondo y el isotipo en el azul de la marca.
// Las luces bajan de opacidad para que el fondo siga claro detrás del texto.
export const CLARO: Tonos = {
  papel: '#EEF3FC',
  veta: ['#B4C8F8', '#7C9DF7', '#3D6EF8', '#0750FC', '#0B2E86'],
  logo: ['#0750FC', '#162234'],
  aura: ['#C9D8FF', 0.9],
  lado: [['#B9A6F2', 0.45], ['#AFC0F5', 0.25]],
  lado2: ['#9ED2F5', 0.45],
  techo: ['#2F7BFF', 0.12],
  pie: [['#0750FC', 0.2], ['#8E84E0', 0.08]],
}

/** Cuántos tonos de la paleta toma cada grupo de puntos. */
const TONOS = 12

/** Dónde corre la veta y dónde va el isotipo (unidades del viewBox). */
const VETA_X = 1260
/** Hasta dónde puede llegar una columna de la veta: cada una termina antes, a su propia altura. */
const VETA_FIN = 830
// A la derecha de la caja del mensaje, que termina cerca de x=1375.
const ISO_X = 1385
const ISO_Y = 840
const ISO_ANCHO = 200

/** El isotipo muestreado a 76x38 desde el logo oficial: el tono de cada celda de 0 a 9. */
const ISOTIPO = [
  '0000000000000000000000000146888630000000000000000000000000013678999876410000',
  '0000000000000000000000004888899997200000000000000000000003799999999999997410',
  '0000000000000000000000068888899999930000000000000000000179999999999999999983',
  '0000000000000000000000688888889999994000000000000000004999999999999999999994',
  '0000000000000000000016788885223799999400000000000000179999999642212347999970',
  '0000000000000000000057778610000049999940000000000001799999730000000018999810',
  '0000000000000000000377776000000004999994000000000007999983000000000079999200',
  '0000000000000000001677761000000000499999500000000058899810000000000499995000',
  '0000000000000000005777720000000000039999950000000378888100000000001999980000',
  '0000000000000000026777500000000000004999994000000677871000000000006999930000',
  '0000000000000000166676100000000000000399999400000567710000000000049999600000',
  '0000000000000000566661000000000000000039999950000145200000000000199998000000',
  '0000000000000003666630000000000000000003999996000000000000000001899992000000',
  '0000000000000016678853100000000000000000399999600000000000000005999950000000',
  '0000000000000058999998851000000000000000039999950000000000000029999700000000',
  '0000000000000378999999888400000000000000003999995000000000000079999200000000',
  '0000000000001678899999988872000000000000000299999600000000000489994000000000',
  '0000000000006777774458998888200000000000000028999971000000002788870000000000',
  '0000000000057777400000389888820000000000000001899998200000016778810000000000',
  '0000000000388774000000017988882000000000000000189999940000166677300000000000',
  '0000000001888871000000000799888200000000000000028999998656887665000000000000',
  '0000000006988830000000000069988830000000000000001799999999988760000000000000',
  '0000000039998500000000000005998883000000000000000049999999999720000000000000',
  '0000000189998100000000000000599888300000000000000001589999997300000000000000',
  '0000000799993000000000000000059988830000000000000000002587765000000000000000',
  '0000004999960000000000000000005998883000000000000000000466662000000000000000',
  '0000029999700000000000036510000499888300000000000000003766640000000000000000',
  '0000079999200000000000377750000049998830000000000000017776500000000000000000',
  '0000599994000000000002777750000004999884000000000000067776100000000000000000',
  '0001999980000000000028887720000000599988400000000000477773000000000000000000',
  '0007999920000000000388888400000000049998840000000001777760000000000000000000',
  '0059999400000000015999885000000000004999884000000017777710000000000000000000',
  '0399996000000001589999950000000000000499988500000278777300000000000000000000',
  '1899997543334579999999500000000000000039999874346888874000000000000000000000',
  '6999999999999999999972000000000000000003999988888888840000000000000000000000',
  '3899999999999999999500000000000000000000289998888888400000000000000000000000',
  '0036999999999999852000000000000000000000017999888873000000000000000000000000',
  '0000024677887642000000000000000000000000000256765300000000000000000000000000',
] as const

const ISO_C = ISOTIPO[0]?.length ?? 0
const ISO_F = ISOTIPO.length

function suave(a: number, b: number, v: number): number {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Pseudoazar determinista. */
function hash(semilla: number): number {
  const v = Math.sin(semilla * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

function r1(v: number): number {
  return Math.round(v * 10) / 10
}

/** Tono del isotipo (0..1) en coordenadas normalizadas, con interpolación bilineal. */
function tonoIso(u: number, v: number): number {
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return 0
  const x = u * (ISO_C - 1)
  const y = v * (ISO_F - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const fx = x - x0
  const fy = y - y0
  const t = (c: number, f: number) => Number(ISOTIPO[Math.min(ISO_F - 1, f)]?.[Math.min(ISO_C - 1, c)] ?? 0) / 9
  return (t(x0, y0) * (1 - fx) + t(x0 + 1, y0) * fx) * (1 - fy) + (t(x0, y0 + 1) * (1 - fx) + t(x0 + 1, y0 + 1) * fx) * fy
}

/** Mezcla en una paleta según t de 0 a 1. */
function paleta(colores: readonly string[], t: number): string {
  const n = colores.length - 1
  const c = Math.min(1, Math.max(0, t)) * n
  const i = Math.min(n - 1, Math.floor(c))
  const f = c - i
  const a = parseInt((colores[i] ?? '#000000').slice(1), 16)
  const b = parseInt((colores[i + 1] ?? '#000000').slice(1), 16)
  const canal = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f)
  return `#${((canal(16) << 16) | (canal(8) << 8) | canal(0)).toString(16).padStart(6, '0')}`
}

type Punto = { x: number; y: number; r: number; color: number; semilla: number }

/** Los brillos posibles de un punto que titila. */
const BRILLOS = [0.4, 0.65, 1] as const

/**
 * Agrupa los puntos por tono (12 de la paleta) y brillo. Cada grupo es un solo trazo: un segmento de largo cero por
 * punto con punta redonda, que se ve como un círculo. Así la escena tiene unas decenas de elementos en vez de cientos
 * de círculos, y la app la dibuja más rápido al cambiar de chat.
 * El color sale de la clase (`clase` y el tono); `respaldo` lo pone también como atributo, el del modo oscuro.
 * `desvio` corre todos los tonos por la paleta; `titila` da a cada punto un brillo propio del cuadro.
 */
function dibujar(puntos: readonly Punto[], clase: string, respaldo: readonly string[], cuadro: number, desvio: number, titila: boolean, brilloFijo = 1): string {
  const grupos = new Map<string, string>()
  let r = 2
  for (const p of puntos) {
    r = p.r
    const k = Math.round(Math.min(1, Math.max(0, p.color + desvio)) * (TONOS - 1))
    const b = titila ? BRILLOS[Math.floor(hash(p.semilla * 3.1 + cuadro * 7.3) * BRILLOS.length)] ?? 1 : brilloFijo
    const clave = `${k}|${b}`
    grupos.set(clave, `${grupos.get(clave) ?? ''}M${p.x} ${p.y}h0`)
  }
  return [...grupos]
    .map(([clave, d]) => {
      const [k, b] = clave.split('|').map(Number)
      return `<path class="${clase}${k ?? 0}" d="${d}" fill="none" stroke="${paleta(respaldo, (k ?? 0) / (TONOS - 1))}" stroke-width="${r * 2}" stroke-linecap="round" opacity="${b}"/>`
    })
    .join('')
}

/** La veta: baja en diagonal por el borde derecho, ondulando apenas. Cada punto titila a su ritmo. */
function veta(): Punto[] {
  const puntos: Punto[] = []
  let n = 0
  for (let y = 0; y < VETA_FIN; y += PASO) {
    for (let x = VETA_X; x < W; x += PASO) {
      // El aire entre caracteres braille.
      if (Math.floor((x - VETA_X) / PASO) % 3 === 2 || Math.floor(y / PASO) % 5 === 4) continue
      const centro = 1400 + y * 0.13 + 30 * Math.sin(y / 120)
      // Cada columna empieza y termina a su propia altura y se desvanece: así la veta no deja una línea horizontal.
      const col = Math.floor(x / PASO)
      const fin = 640 + hash(col * 5.7) * 150
      const ini = -20 + hash(col * 2.9) * 90
      const borde = suave(ini, ini + 90, y) * (1 - suave(fin - 160, fin, y))
      const t = borde * (1 - suave(20, 170, Math.abs(x - centro)))
      n++
      if (hash(n * 1.7) < t * 0.8) {
        puntos.push({ x, y, r: 2, color: y / VETA_FIN, semilla: n })
      }
    }
  }
  return puntos
}

/** El isotipo en puntos densos, sin el aire braille, para que se lea. */
function isotipo(): Punto[] {
  const alto = (ISO_ANCHO * ISO_F) / ISO_C
  const paso = PASO / 1.4
  const puntos: Punto[] = []
  for (let y = ISO_Y; y < ISO_Y + alto; y += paso) {
    for (let x = ISO_X; x < ISO_X + ISO_ANCHO; x += paso) {
      if (tonoIso((x - ISO_X) / ISO_ANCHO, (y - ISO_Y) / alto) > 0.35) {
        const u = (x - ISO_X) / ISO_ANCHO
        const v = (y - ISO_Y) / alto
        puntos.push({ x: r1(x), y: r1(y), r: 2.1, color: u * 0.6 + v * 0.4, semilla: 0 })
      }
    }
  }
  return puntos
}

/**
 * Cuántos cuadros tiene la animación. La app apaga las animaciones CSS en máquinas sin GPU, así que el mod
 * redibuja la escena con otro cuadro cada tanto: cada punto cambia de brillo y los tonos de la veta se mecen
 * entre cian y violeta a lo largo del ciclo.
 */
export const CUADROS = 12

const VETA_PUNTOS = veta()
const ISO_PUNTOS = isotipo()

/** Una parada de degradado que toma su color de la clase: el atributo queda de respaldo con el del modo oscuro. */
function parada(offset: string, clase: string, [color, opacidad]: Parada): string {
  return `<stop offset="${offset}" class="${clase}" stop-color="${color}" stop-opacity="${opacidad}"/>`
}

/** Las reglas de color de un modo: el papel, las paradas de las luces y un tono por clase de punto. */
function reglas(t: Tonos): string {
  const stop = (clase: string, [color, opacidad]: Parada) => `.${clase}{stop-color:${color};stop-opacity:${opacidad}}`
  const tonos = (clase: string, colores: readonly string[]) =>
    Array.from({ length: TONOS }, (_, k) => `.${clase}${k}{stroke:${paleta(colores, k / (TONOS - 1))}}`).join('')
  return [
    `.p{fill:${t.papel}}`,
    stop('z', [t.papel, 0]),
    stop('a', t.aura),
    stop('d0', t.lado[0]),
    stop('d1', t.lado[1]),
    stop('c', t.lado2),
    stop('t0', t.techo),
    stop('t1', [t.techo[0], 0]),
    stop('e0', t.pie[0]),
    stop('e1', t.pie[1]),
    tonos('v', t.veta),
    tonos('l', t.logo),
  ].join('')
}

/** Los colores de la escena: los del modo oscuro y, si la app está en claro, los del claro. */
const ESTILO = `<style>${reglas(OSCURO)}@media (prefers-color-scheme: light){${reglas(CLARO)}}</style>`

export function escenaNeo(cuadro = 0): string {
  const fase = (2 * Math.PI * (cuadro % CUADROS)) / CUADROS
  const desvio = 0.18 * Math.sin(fase)
  const luz = r1(0.85 + 0.15 * Math.sin(fase + 1))
  const brilloLogo = r1(0.85 + 0.15 * Math.sin(fase * 2))
  const o = OSCURO
  const fin = parada('1', 'z', [o.papel, 0])

  // Luces de color detrás de los paneles de la app (barra lateral, barra superior y caja del mensaje):
  // el vidrio esmerilado las difumina, y así el panel se lee como vidrio y no como un bloque liso.
  const defs = `<radialGradient id="aura" cx=".88" cy=".35" r=".55">${parada('0', 'a', o.aura)}${fin}</radialGradient>
<radialGradient id="lado" cx=".02" cy=".9" r=".45">${parada('0', 'd0', o.lado[0])}${parada('.5', 'd1', o.lado[1])}${fin}</radialGradient>
<radialGradient id="lado2" cx=".04" cy=".12" r=".35">${parada('0', 'c', o.lado2)}${fin}</radialGradient>
<linearGradient id="techo" x1="0" y1="0" x2="0" y2="1">${parada('0', 't0', o.techo)}${parada('.09', 't1', [o.techo[0], 0])}</linearGradient>
<radialGradient id="pie" cx=".52" cy="1.04" r=".32">${parada('0', 'e0', o.pie[0])}${parada('.6', 'e1', o.pie[1])}${fin}</radialGradient>`

  const luces = `<g opacity="${luz}"><rect width="${W}" height="${H}" fill="url(#lado)"/><rect width="${W}" height="${H}" fill="url(#lado2)"/></g><rect width="${W}" height="${H}" fill="url(#techo)"/><rect width="${W}" height="${H}" fill="url(#pie)" opacity="${luz}"/>`

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">${ESTILO}<defs>${defs}</defs>
<rect class="p" width="${W}" height="${H}" fill="${o.papel}"/><rect width="${W}" height="${H}" fill="url(#aura)"/>${luces}
${dibujar(VETA_PUNTOS, 'v', o.veta, cuadro, desvio, true)}${dibujar(ISO_PUNTOS, 'l', o.logo, cuadro, 0, false, brilloLogo)}
</svg>`
}
