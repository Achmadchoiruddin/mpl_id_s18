declare module 'qrcode' {
  export function toDataURL(
    text: string,
    options?: {
      width?: number;
      margin?: number;
      color?: { dark: string; light: string };
    },
    cb?: (err: Error | null, dataUrl: string) => void
  ): Promise<string>;
}