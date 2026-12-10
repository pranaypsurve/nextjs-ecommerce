/** Admin INR fields use rupees (major); DB stores paise (minor). */

function minorToMajorInputString(minor: number): string {
  if (!Number.isFinite(minor) || minor < 0) {
    return "";
  }
  const major = minor / 100;
  return major.toLocaleString("en-US", {
    useGrouping: false,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function parseInrMajorToMinor(
  raw: string | undefined | null,
): number | null {
  if (raw === undefined || raw === null || raw.trim() === "") {
    return null;
  }
  const value = Number.parseFloat(raw.trim());
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return Math.round(value * 100);
}

export function inrMinorToMajorInput(minor: number): string {
  if (!Number.isFinite(minor) || minor <= 0) {
    return minor === 0 ? "0" : "";
  }
  return minorToMajorInputString(minor);
}

/** USD admin fields use dollars; DB stores cents. */
export function parseUsdMajorToMinor(
  raw: string | undefined | null,
): number | null {
  return parseInrMajorToMinor(raw);
}

export function usdMinorToMajorInput(minor: number | null | undefined): string {
  if (minor == null || !Number.isFinite(minor) || minor <= 0) {
    return "";
  }
  return minorToMajorInputString(minor);
}