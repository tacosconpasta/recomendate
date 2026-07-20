//Declarar información de tipado de variables
type ColorVariables = {
  //Superficies
  BACKGROUND: string;
  FOREGROUND: string;
  CARD: string;
  CARD_FOREGROUND: string;
  //Acciones principales
  PRIMARY: string;
  PRIMARY_FOREGROUND: string;
  SECONDARY: string;
  SECONDARY_FOREGROUND: string;
  //Elementos de apoyo
  MUTED: string;
  MUTED_FOREGROUND: string;
  ACCENT: string;
  ACCENT_FOREGROUND: string;
  //Estados
  DESTRUCTIVE: string;
  DESTRUCTIVE_FOREGROUND: string;
  SUCCESS: string;
  SUCCESS_FOREGROUND: string;
  //Bordes y focus
  BORDER: string;
  INPUT: string;
  RING: string;
  PLACEHOLDER: string;
  //Overlays
  OVERLAY: string;
};

//Paleta cinematográfica oscura inspirada en Letterboxd: fondo casi negro,
//superficies elevadas en gris-azulado oscuro, acento ámbar como spotlight.
export const COLORS: ColorVariables = {
  //Superficies
  BACKGROUND: "#0E1117",
  FOREGROUND: "#F0EDE8",
  CARD: "#1A1E28",
  CARD_FOREGROUND: "#F0EDE8",

  //Acciones principales
  PRIMARY: "#D4831E",
  PRIMARY_FOREGROUND: "#FFFFFF",
  SECONDARY: "#222834",
  SECONDARY_FOREGROUND: "#A0AAB8",

  //Elementos de apoyo
  MUTED: "#1A1E28",
  MUTED_FOREGROUND: "#7A8AA0",
  ACCENT: "#D4831E",
  ACCENT_FOREGROUND: "#FFFFFF",

  //Estados
  DESTRUCTIVE: "#E85454",
  DESTRUCTIVE_FOREGROUND: "#FFFFFF",
  SUCCESS: "#4CAF7D",
  SUCCESS_FOREGROUND: "#FFFFFF",

  //Bordes y focus
  BORDER: "#2A3245",
  INPUT: "#222834",
  RING: "#D4831E",
  PLACEHOLDER: "#556070",

  //Overlays
  OVERLAY: "rgba(0, 0, 0, 0.80)",
};
