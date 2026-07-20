export type FontFamilies = {
  FONT_REGULAR: string;
  FONT_MEDIUM: string;
  FONT_SEMIBOLD: string;
  FONT_BOLD: string;
};

//Familias de InstrumentSans cargadas globalmente en app/_layout.tsx;
//los pesos se seleccionan por archivo, no con fontWeight.
export const fontFamilies: FontFamilies = {
  FONT_REGULAR: "InstrumentSans-Regular",
  FONT_MEDIUM: "InstrumentSans-Medium",
  FONT_SEMIBOLD: "InstrumentSans-SemiBold",
  FONT_BOLD: "InstrumentSans-Bold",
};
