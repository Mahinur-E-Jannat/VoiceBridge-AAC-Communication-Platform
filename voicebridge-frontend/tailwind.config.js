/** @type {import('tailwindcss').Config} */
/*
 * VoiceBridge — "Sanctuary" theme.
 *
 * Every token KEY here matches the names the existing pages already use
 * (bg-primary, text-on-surface, bg-primary-fixed, …). By remapping the
 * VALUES to the Sanctuary palette, all 8 pages adopt the new look without
 * editing each page.
 *
 * Palette (from the Stitch "Peaceful Sanctuary" export):
 *   sage   #52625D   cream  #F9F9F6   ink   #1A1C1B
 *   blush  #EFDFD8   tint   #D5E6E0   clay  #B08968
 */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // ---- Primary = sage green ----
        "primary":                   "#52625D",
        "on-primary":                "#FFFFFF",
        "primary-container":         "#3E4C48",
        "on-primary-container":      "#D5E6E0",
        "primary-fixed":             "#D5E6E0",
        "primary-fixed-dim":         "#B9CAC4",
        "on-primary-fixed":          "#101E1B",
        "on-primary-fixed-variant":  "#3E4C48",
        "inverse-primary":           "#B9CAC4",

        // ---- Secondary = warm taupe ----
        "secondary":                 "#675C56",
        "on-secondary":              "#FFFFFF",
        "secondary-container":       "#D5E6E0",
        "on-secondary-container":    "#101E1B",
        "secondary-fixed":           "#D5E6E0",
        "secondary-fixed-dim":       "#B9CAC4",
        "on-secondary-fixed":        "#101E1B",
        "on-secondary-fixed-variant":"#3E4C48",

        // ---- Tertiary = warm clay / blush (CTAs, accents) ----
        "tertiary":                  "#B08968",
        "on-tertiary":               "#FFFFFF",
        "tertiary-container":        "#EFDFD8",
        "on-tertiary-container":     "#5D4037",
        "tertiary-fixed":            "#EFDFD8",
        "tertiary-fixed-dim":        "#E0C6B8",
        "on-tertiary-fixed":         "#3E2723",
        "on-tertiary-fixed-variant": "#7A5C48",

        // ---- Neutrals / surfaces ----
        "background":                "#F9F9F6",
        "on-background":             "#1A1C1B",
        "surface":                   "#F9F9F6",
        "on-surface":                "#1A1C1B",
        "on-surface-variant":        "#52625D",
        "surface-variant":           "#E2E3E0",
        "surface-dim":               "#E8E8E5",
        "surface-bright":            "#FFFFFF",
        "surface-tint":              "#52625D",
        "surface-container-lowest":  "#FFFFFF",
        "surface-container-low":     "#F9F9F6",
        "surface-container":         "#F1F1EE",
        "surface-container-high":    "#EEEEEB",
        "surface-container-highest": "#E8E8E5",
        "inverse-surface":           "#2F312F",
        "inverse-on-surface":        "#F1F1EE",

        // ---- Lines ----
        "outline":                   "#A8ACA6",
        "outline-variant":           "#E2E3E0",

        // ---- Error ----
        "error":                     "#BA1A1A",
        "on-error":                  "#FFFFFF",
        "error-container":           "#FFDAD6",
        "on-error-container":        "#410002",

        // ---- Sanctuary pastel accents (new, for atmospheric touches) ----
        "sanctuary-sky":             "#DEE2EE",
        "sanctuary-blush":           "#EFDFD8",
        "sanctuary-sage":            "#D5E6E0",
      },
      fontFamily: {
        // keep the existing key so any `font-public-sans` refs keep working
        "public-sans":  ["Manrope", "sans-serif"],
        "sans":         ["Manrope", "sans-serif"],
        "serif-display":["'Noto Serif'", "Georgia", "serif"],
        "button":       ["Manrope"],
        "headline-md":  ["'Noto Serif'", "serif"],
        "headline-lg":  ["'Noto Serif'", "serif"],
        "body-md":      ["Manrope"],
        "body-lg":      ["Manrope"],
        "label-bold":   ["Manrope"],
      },
      borderRadius: {
        // Sanctuary uses generous, soft corners
        "xl":  "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        // very soft, diffuse shadows
        "sanctuary":    "0 8px 30px rgba(82, 98, 93, 0.08)",
        "sanctuary-lg": "0 16px 50px rgba(82, 98, 93, 0.12)",
      },
      spacing: {
        "gutter": "24px", "unit": "8px", "container-max": "1280px", "margin": "32px",
      },
    },
  },
  plugins: [],
};
