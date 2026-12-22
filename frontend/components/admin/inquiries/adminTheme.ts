import { defineTheme } from "@astryxdesign/core/theme";

/** Dark kraft palette of the admin portal, mapped onto Astryx's tokens. */
export const adminTheme = defineTheme({
  name: "svp-admin",
  typography: {
    scale: { base: 14, ratio: 1.2 },
    body: { family: "var(--font-body-family)", fallbacks: "system-ui, sans-serif" },
    heading: { family: "var(--font-body-family)", fallbacks: "system-ui, sans-serif" },
  },
  tokens: {
    "--color-accent": "#D4A574",
    "--color-accent-muted": "rgba(212, 165, 116, 0.2)",
    "--color-on-accent": "#171717",
    "--color-text-accent": "#D4A574",
    "--color-icon-accent": "#D4A574",
    "--color-text-primary": "#FAFAF9",
    "--color-text-secondary": "#C4BEB9",
    "--color-icon-primary": "#FAFAF9",
    "--color-icon-secondary": "#C4BEB9",
    "--color-background-body": "#171717",
    "--color-background-surface": "#1F1E1D",
    "--color-background-card": "#1F1E1D",
    "--color-background-popover": "#292524",
    "--color-border": "rgba(255, 255, 255, 0.1)",
    "--color-border-emphasized": "rgba(255, 255, 255, 0.2)",
    "--color-border-control": "#78716C",
  },
});
