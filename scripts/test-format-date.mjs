import {
  formatStoreDate,
  formatStoreDateTime,
  toUtcDate,
} from "../src/lib/format-date.ts";

const dbStyle = "2026-12-06 17:01:24.9";
const iso = "2026-12-06T17:01:24.900Z";

const fromDb = toUtcDate(dbStyle);
const fromIso = toUtcDate(iso);

if (fromDb.toISOString() !== fromIso.toISOString()) {
  console.error("FAIL: db string and ISO should match instant", {
    db: fromDb.toISOString(),
    iso: fromIso.toISOString(),
  });
  process.exit(1);
}

const ist = formatStoreDateTime(dbStyle);
if (!/pm/i.test(ist) && !/am/i.test(ist)) {
  console.error("FAIL: expected 12-hour IST format, got", ist);
  process.exit(1);
}

if (!ist.includes("2026") && !ist.includes("Dec")) {
  console.error("FAIL: expected date in IST string", ist);
  process.exit(1);
}

console.log("OK format-date", {
  utc: fromIso.toISOString(),
  istDateTime: ist,
  istDate: formatStoreDate(dbStyle),
});