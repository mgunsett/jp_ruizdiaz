// Ayudas de estilo compartidas por las secciones (se usan en props de Chakra)
export const FONT = "Nippo, 'Barlow', system-ui, sans-serif"
export const EASE = 'cubic-bezier(0.23,1,0.32,1)'

// Color del tema como variable CSS (sigue a PALETTE de theme.js)
export const c = (t) => `var(--chakra-colors-brand-${t})`

// Estilos que solo corren con mouse (nunca en táctil): se pasan dentro de `sx`
export const fine = (styles) => ({ '@media (hover: hover) and (pointer: fine)': styles })

// Medida que escala con el alto del viewport, entre un mínimo y un máximo en px.
// --sv = 1svh (1vh si no hay soporte), definida en :root desde theme.js.
export const vh = (min, k, max) => `clamp(${min}px, calc(${k} * var(--sv, 1vh)), ${max}px)`

// Corte de tablet: "tab" (theme.js) = más de 820 px
export const tab = (mobile, desktop) => ({ base: mobile, tab: desktop })
