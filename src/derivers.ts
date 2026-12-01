import type { PivotRecord, Value } from "./types";

// dateFormat deriver l10n requires month and day names to be passed in directly
const mthNamesEn = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const dayNamesEn = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const zeroPad = (n: number) => ("0" + n).slice(-2);

type DatePart = "FullYear" | "Month" | "Date" | "Day" | "Hours" | "Minutes" | "Seconds";

/** Functions that create derived attributes, to be used as values of the derivedAttributes option */
export const derivers = {
  /** Bins a numeric attribute into bins of the given width */
  bin(col: string, binWidth: number) {
    return (record: PivotRecord) => record[col] - (record[col] % binWidth);
  },

  /**
   * Formats a date attribute: %y year, %m month number, %n month name, %d day of month,
   * %w day name, %x day of week number, %H hours, %M minutes, %S seconds
   */
  dateFormat(
    col: string,
    formatString: string,
    utcOutput = false,
    mthNames: string[] = mthNamesEn,
    dayNames: string[] = dayNamesEn,
  ) {
    return (record: PivotRecord): string => {
      // thanks http://stackoverflow.com/a/12213072/112871
      const date = new Date(Date.parse(record[col]));
      if (isNaN(date.getTime())) return "";
      const get = (part: DatePart): number =>
        utcOutput ? date[`getUTC${part}` as const]() : date[`get${part}` as const]();
      return formatString.replace(/%(.)/g, (_m: string, p: string): Value => {
        switch (p) {
          case "y":
            return get("FullYear");
          case "m":
            return zeroPad(get("Month") + 1);
          case "n":
            return mthNames[get("Month")];
          case "d":
            return zeroPad(get("Date"));
          case "w":
            return dayNames[get("Day")];
          case "x":
            return get("Day");
          case "H":
            return zeroPad(get("Hours"));
          case "M":
            return zeroPad(get("Minutes"));
          case "S":
            return zeroPad(get("Seconds"));
          default:
            return "%" + p;
        }
      });
    };
  },
};
