import type { Register, ThemeSetArgs } from 'claude-code'

import { escenaNeo } from './escena'
import { makeColors } from './make-colors.js'

const ESCENA = 'red-neo'

/**
 * El navy de los paneles en modo oscuro: barra lateral, barra superior, menús (modelo, ajustes), caja del mensaje y
 * mensajes enviados. Es el mismo navy del fondo de la escena, así todo sale parejo y el velo que la app pone sobre el
 * chat (sin GPU, 70 % como mínimo) no se nota.
 */
const PANEL = '#0B1528'
/** Lo mismo en modo claro: el papel azul muy pálido de la escena de día. */
const PANEL_CLARO = '#EEF3FC'

// Colores de neotecnologias.com: azul #0750FC, navy #162234 y azules pálidos.
// El tema trae los dos modos y sigue el tema global de Claude: la escena cambia de colores con
// `prefers-color-scheme` y la paleta con el modo de la app.
const { theme, problems } = makeColors({
  label: 'Neotecnologías',
  // El panel de archivos y el resaltado del código toman el fondo del tema de código, no de la paleta:
  // solo se elige por nombre entre los de la app. Night Owl (#011627) es el de fondo más cercano al navy de los paneles.
  codeTheme: { light: 'github-light', dark: 'night-owl' },
  // pro (literales en el código) no tiene color en la web: violeta para no confundirlo con el azul.
  roles: { accent: '#0750FC', danger: '#E5484D', success: '#00B870', warning: '#F4B400', pro: '#7A4DFF' },
  light: {
    gray: {
      anchors: {
        'surface-0': PANEL_CLARO,
        'surface-1': PANEL_CLARO,
        'surface-2': PANEL_CLARO,
        'surface-3': PANEL_CLARO,
        'text-primary': '#162234',
        'text-secondary': '#34445F',
        'text-muted': '#4F5F7C',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        // Sin vidrio la barra lateral toma la superficie 0: va del mismo navy para que quede igual a la caja y la barra superior.
        'surface-0': PANEL,
        'surface-1': PANEL,
        'surface-2': PANEL,
        'surface-3': PANEL,
        'text-primary': '#FFFFFF',
        'text-secondary': '#C9D5F0',
        'text-muted': '#A9B8D8',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  // Paneles de vidrio sobre la escena. Sin `tint` el velo toma el color de los paneles del modo que se ve (navy en
  // oscuro, papel pálido en claro): un tinte fijo dejaría un velo navy sobre el chat en modo claro.
  // Opacidad mínima: sin GPU la app usa 70 % igual; con GPU deja ver casi toda la escena.
  backdrop: { scene: ESCENA, glass: { blur: 24, opacity: 0.15 } },
}

// Escena fija: se arma una sola vez, sin redibujar por cuadros.
let svg: string | undefined

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    // El tema queda puesto para la sesión aunque al recargar no haya ventana conectada todavía:
    // la app lo dibuja al conectarse, así que no se avisa nada en la línea de estado.
    await $.theme.set(LOOK)
    $.ui.status(undefined)

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== ESCENA) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    svg ??= escenaNeo(0)

    return <Svg source={svg} alt="Aurora de puntos braille en los azules de la marca y el isotipo de Neotecnologías" isInteractive />
  })
}
