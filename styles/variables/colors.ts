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

//Esquema neutro de alto contraste (estilo shadcn); los valores se
//reemplazarán manualmente cuando exista una identidad visual definida.
export const COLORS: ColorVariables = {
  //Superficies
  BACKGROUND: "#FFFFFF",
  FOREGROUND: "#0A0A0A",
  CARD: "#FFFFFF",
  CARD_FOREGROUND: "#0A0A0A",

  //Acciones principales
  PRIMARY: "#171717",
  PRIMARY_FOREGROUND: "#FAFAFA",
  SECONDARY: "#F5F5F5",
  SECONDARY_FOREGROUND: "#171717",

  //Elementos de apoyo
  MUTED: "#F5F5F5",
  MUTED_FOREGROUND: "#737373",
  ACCENT: "#F5F5F5",
  ACCENT_FOREGROUND: "#171717",

  //Estados
  DESTRUCTIVE: "#DC2626",
  DESTRUCTIVE_FOREGROUND: "#FAFAFA",
  SUCCESS: "#16A34A",
  SUCCESS_FOREGROUND: "#FAFAFA",

  //Bordes y focus
  BORDER: "#E5E5E5",
  INPUT: "#E5E5E5",
  RING: "#0A0A0A",
  PLACEHOLDER: "#A3A3A3",

  //Overlays
  OVERLAY: "rgba(10, 10, 10, 0.5)",
};
