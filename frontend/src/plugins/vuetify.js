// Vuetify 3 - setup
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";
import { aliases, mdi } from "vuetify/iconsets/mdi";

const customTheme = {
  dark: false,
  colors: {
    background: "#FBF7F2",
    surface: "#FFFFFF",
    "surface-variant": "#F3EAE1",
    "on-surface-variant": "#1A1512",
    primary: "#B31217",
    "primary-darken-1": "#8C0D12",
    "primary-lighten-1": "#D62828",
    secondary: "#1A1512",
    "secondary-darken-1": "#000000",
    accent: "#D62828",
    error: "#B3261E",
    info: "#8C0D12",
    success: "#2E6B45",
    warning: "#A15C00",
    "on-primary": "#FFFFFF",
    "on-secondary": "#FFFFFF",
    "on-background": "#1A1512",
    "on-surface": "#1A1512",
  },
};

export default createVuetify({
  components,
  directives,
  icons: {
    defaultSet: "mdi",
    aliases,
    sets: {
      mdi,
    },
  },
  theme: {
    defaultTheme: "customTheme",
    themes: {
      customTheme,
    },
  },
});
