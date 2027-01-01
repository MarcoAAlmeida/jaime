export default defineAppConfig({
  ui: {
    // mane / bark are registered in app/assets/css/main.css's @theme
    // block, from the design system (design/tokens/tokens.json). Nav
    // menus pass color="neutral" at the call site so plain links don't
    // shout in the brand red — mane is for buttons and real accents.
    colors: {
      primary: 'mane',
      neutral: 'bark'
    },
    button: {
      // White on jah's mane red passes contrast in both themes; Nuxt UI's
      // default (the inverted page color) would put near-black on red in
      // dark mode.
      compoundVariants: [
        { color: 'primary', variant: 'solid', class: 'text-white' }
      ]
    },
    // A long file name in a note's text wraps instead of widening a phone's page.
    prose: {
      code: { base: 'wrap-anywhere' }
    }
  }
})
