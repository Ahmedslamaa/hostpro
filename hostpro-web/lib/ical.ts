/**
 * Générateur/parseur iCal minimal (RFC 5545, sous-ensemble VEVENT) — pas de
 * dépendance externe. Suffisant pour l'export Host Pro → plateformes externes
 * et l'import des flux Airbnb/Booking/Abritel (qui n'exposent que des blocs de
 * disponibilité simples : DTSTART/DTEND/SUMMARY/UID).
 */

export interface IcsEvent {
  uid: string;
  start: string; // YYYY-MM-DD
  end: string;   // YYYY-MM-DD (exclusif, convention iCal standard)
  summary: string;
}

function fmtDate(d: string): string {
  return d.replace(/-/g, "");
}

export function generateICS(events: IcsEvent[], calendarName: string): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Host Pro//Calendar Export//FR",
    `X-WR-CALNAME:${calendarName.replace(/[\r\n]/g, " ")}`,
    "CALSCALE:GREGORIAN",
  ];
  for (const ev of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.uid}`,
      `DTSTART;VALUE=DATE:${fmtDate(ev.start)}`,
      `DTEND;VALUE=DATE:${fmtDate(ev.end)}`,
      `SUMMARY:${ev.summary.replace(/[\r\n]/g, " ")}`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

/** Parse les blocs VEVENT d'un flux iCal externe. Ignore tout bloc incomplet plutôt que d'échouer. */
export function parseICS(raw: string): IcsEvent[] {
  const events: IcsEvent[] = [];
  const blocks = raw.split("BEGIN:VEVENT").slice(1);

  for (const block of blocks) {
    const body = block.split("END:VEVENT")[0];
    const get = (key: string): string | null => {
      // Gère les paramètres de ligne (ex: DTSTART;VALUE=DATE:20260301) et le unfolding RFC5545 basique
      const re = new RegExp(`^${key}[^:\\r\\n]*:(.*)$`, "m");
      const m = body.match(re);
      return m ? m[1].trim() : null;
    };
    const uid = get("UID");
    const dtstart = get("DTSTART");
    const dtend = get("DTEND");
    const summary = get("SUMMARY") ?? "Réservation";
    if (!uid || !dtstart) continue;

    const toIsoDate = (v: string) => {
      const digits = v.replace(/[^0-9]/g, "").slice(0, 8);
      if (digits.length !== 8) return null;
      return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
    };
    const start = toIsoDate(dtstart);
    const end = dtend ? toIsoDate(dtend) : start;
    if (!start || !end) continue;

    events.push({ uid, start, end, summary });
  }
  return events;
}
