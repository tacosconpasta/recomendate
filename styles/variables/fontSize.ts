export type FontSizes = {
  FONT_SIZE_10: number;
  FONT_SIZE_12: number;
  FONT_SIZE_14: number;
  FONT_SIZE_16: number;
  FONT_SIZE_18: number;
  FONT_SIZE_20: number;
  FONT_SIZE_24: number;
  FONT_SIZE_28: number;
};

//Tamaños estáticos: el escalado de fuente se delega al sistema operativo
//a través de la implementación nativa de React Native.
export const fontSizes: FontSizes = {
  FONT_SIZE_10: 10,
  FONT_SIZE_12: 12,
  FONT_SIZE_14: 14,
  FONT_SIZE_16: 16,
  FONT_SIZE_18: 18,
  FONT_SIZE_20: 20,
  FONT_SIZE_24: 24,
  FONT_SIZE_28: 28,
};
