import { defineTheme } from "@astryxdesign/core/theme";

/** The site's white, charcoal and copper, mapped onto Astryx's tokens. */
export const contactTheme = defineTheme({
  name: "svp-contact",
  typography: {
    scale: { base: 16, ratio: 1.2 },
    body: { family: "var(--font-body-family)", fallbacks: "system-ui, sans-serif" },
    heading: { family: "var(--font-hero-family)", fallbacks: "system-ui, sans-serif" },
  },
  tokens: {
    "--color-accent": "#A5632A",
    "--color-accent-muted": "rgba(165, 99, 42, 0.12)",
    "--color-on-accent": "#FFFFFF",
    "--color-text-accent": "#8B5A2B",
    "--color-icon-accent": "#A5632A",
    "--color-text-primary": "#171717",
    "--color-text-secondary": "#525252",
    "--color-icon-primary": "#171717",
    "--color-icon-secondary": "#525252",
    "--color-background-body": "#FFFFFF",
    "--color-background-surface": "#FFFFFF",
    "--color-background-card": "#FFFFFF",
    "--color-background-muted": "#ECE7DF",
    "--color-neutral": "#ECE7DF",
    "--color-track": "#DDD5CA",
    "--color-border": "rgba(23, 23, 23, 0.1)",
    "--color-border-emphasized": "rgba(23, 23, 23, 0.2)",
    "--color-border-control": "#8C857E",
    "--radius-element": "10px",
    "--size-element-lg": "50px",
  },
});
