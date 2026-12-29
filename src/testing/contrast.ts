const OKLCH = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/;

/** How light an `oklch(l c h)` colour is, from 0 to 1, as WCAG measures it. */
export function luminance(color: string): number {
  const [, l, c, h] = OKLCH.exec(color.trim())?.map(Number) ?? [];
  if (l === undefined || c === undefined || h === undefined) throw new Error(`Not an opaque oklch() colour: ${color}`);
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  // What sRGB can't show, it shows as its nearest edge.
  const channel = (value: number) => Math.min(1, Math.max(0, value));
  const red = channel(4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short);
  const green = channel(-1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short);
  const blue = channel(-0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** The contrast ratio of two colours: 1 (the same) to 21 (black on white). */
export function contrast(first: string, second: string): number {
  const [one, other] = [luminance(first), luminance(second)];
  return (Math.max(one, other) + 0.05) / (Math.min(one, other) + 0.05);
}
