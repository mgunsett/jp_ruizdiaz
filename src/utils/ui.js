// Ayudas de estilo compartidas por las secciones (se usan en props de Chakra)
export const FONT = "Nippo, 'Barlow', system-ui, sans-serif"
export const EASE = 'cubic-bezier(0.23,1,0.32,1)'

// Color del tema como variable CSS (sigue a PALETTE de theme.js)
export const c = (t) => `var(--chakra-colors-brand-${t})`

// Estilos que solo corren con mouse (nunca en táctil): se pasan dentro de `sx`
export const fine = (styles) => ({ '@media (hover: hover) and (pointer: fine)': styles })

// Corte de tablet: "tab" (theme.js) = más de 820 px
export const tab = (mobile, desktop) => ({ base: mobile, tab: desktop })
