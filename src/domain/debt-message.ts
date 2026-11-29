import { parseMinor } from "./math";

export type DebtMessageIntent =
  | {
      kind: "create";
      personName: string;
      direction: "i_owe" | "owed_to_me";
      amountMinor: number;
      openedAs: "transfer" | "opening_balance";
      dueOn: string | null;
      note: string | null;
    }
  | {
      kind: "repayment";
      personName: string;
      direction: "i_owe" | "owed_to_me" | null;
      amountMinor: number;
    };

const groupedInteger = String.raw`(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d{1,10})`;
const amountToken = String.raw`${groupedInteger}(?:[.,]\d{1,2})?(?:\s*(?:р\.?|руб(?:ль|ля|лей)?\.?|₽))?`;
const amountAtEnd = new RegExp(
  String.raw`(?:^|\s)(?<amount>${amountToken})\s*[.!?…]*$`,
  "iu",
);
const openingMarker = /^(?:(?:старый\s+долг|остаток\s+долга|добавь\s+(?:старый\s+)?долг)\s*[:,—–-]?\s*)+/iu;
const amountBeforeLender = new RegExp(
  String.raw`^(?:я\s+)?(?:занял(?:а|и|о)?|одолжил(?:а|и|о)?)\s+(?<amount>${amountToken})\s+у\s+(?<person>.+?)\s*[.!?…]*$`,
  "iu",
);

const MAX_AMOUNT_MINOR = 1_000_000_000_000;
const MAX_PERSON_NAME_LENGTH = 120;

const MONTHS: Record<string, number> = {
  января: 1, февраля: 2, марта: 3, апреля: 4, мая: 5, июня: 6,
  июля: 7, августа: 8, сентября: 9, октября: 10, ноября: 11, декабря: 12,
};
/** «до 10 декабря», «до 10 декабря 2026», «до 10.12», «до 10.12.26» at the very end of a creation message. */
const dueClause = new RegExp(
  String.raw`\s+до\s+(?<due>\d{1,2}\s+(?:января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?:\s+\d{4})?|\d{1,2}[./]\d{1,2}(?:[./]\d{2,4})?)\s*[.!?…]*$`,
  "iu",
);

/** The date of the clause as YYYY-MM-DD; without a year it is the next such day on or after today. Null for an impossible date. */
function resolveDueDate(raw: string, today: string): string | null {
  const named = /^(\d{1,2})\s+([а-яё]+)(?:\s+(\d{4}))?$/iu.exec(raw.trim());
  const numeric = /^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?$/u.exec(raw.trim());
  let day: number;
  let month: number;
  let yearText: string | undefined;
  if (named) {
    day = Number(named[1]);
    month = MONTHS[named[2].toLowerCase()] ?? 0;
    yearText = named[3];
  } else if (numeric) {
    day = Number(numeric[1]);
    month = Number(numeric[2]);
    yearText = numeric[3];
  } else {
    return null;
  }
  const valid = (y: number) => {
    const date = new Date(Date.UTC(y, month - 1, day));
    return date.getUTCFullYear() === y && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  };
  const format = (y: number) => `${y}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  if (month < 1 || month > 12 || day < 1) return null;
  if (yearText) {
    const year = yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText);
    return valid(year) ? format(year) : null;
  }
  const thisYear = Number(today.slice(0, 4));
  for (const year of [thisYear, thisYear + 1]) {
    if (valid(year) && format(year) >= today) return format(year);
  }
  return null;
}

function parsePositiveAmount(value: string): number | null {
  const numeric = value
    .replace(/\s*(?:р\.?|руб(?:ль|ля|лей)?\.?|₽)$/iu, "")
    .replace(/[ \u00a0\u202f]/gu, "");

  try {
    const amountMinor = parseMinor(numeric);
    return Number.isSafeInteger(amountMinor) && amountMinor > 0 && amountMinor <= MAX_AMOUNT_MINOR
      ? amountMinor
      : null;
  } catch {
    return null;
  }
}

function extractEndingAmount(text: string): { before: string; amountMinor: number } | null {
  const match = amountAtEnd.exec(text);
  const amount = match?.groups?.amount;
  if (match?.index === undefined || !amount) return null;

  const amountMinor = parsePositiveAmount(amount);
  if (amountMinor === null) return null;

  return { before: text.slice(0, match.index).trim(), amountMinor };
}

function cleanPersonName(value: string): string | null {
  const name = value.trim().replace(/^[\s,:;—–-]+|[\s,:;—–.!?]+$/gu, "").trim();
  if (
    name.length < 2 ||
    name.length > MAX_PERSON_NAME_LENGTH ||
    !/\p{L}/u.test(name) ||
    /^(?:за|на|в|из|для|по|от|с|до)\b/iu.test(name)
  ) {
    return null;
  }
  return name;
}

function createIntent(
  personName: string,
  direction: "i_owe" | "owed_to_me",
  amountMinor: number,
  openedAs: "transfer" | "opening_balance",
): DebtMessageIntent | null {
  const cleanedName = cleanPersonName(personName);
  if (!cleanedName) return null;
  return {
    kind: "create",
    personName: cleanedName,
    direction,
    amountMinor,
    openedAs,
    dueOn: null,
    note: null,
  };
}

function parseRepayment(text: string): DebtMessageIntent | null {
  const extracted = extractEndingAmount(text);
  if (!extracted) return null;

  const outgoing = /^(?:я\s+)?вернул(?:а|и|о)?\s+(.+)$/iu.exec(extracted.before);
  if (outgoing) {
    const personName = cleanPersonName(outgoing[1]);
    return personName
      ? { kind: "repayment", personName, direction: "i_owe", amountMinor: extracted.amountMinor }
      : null;
  }

  const incoming = /^(.+?)\s+вернул(?:а|и|о)?(?:\s+мне)?$/iu.exec(extracted.before);
  if (incoming) {
    const personName = cleanPersonName(incoming[1]);
    return personName
      ? { kind: "repayment", personName, direction: "owed_to_me", amountMinor: extracted.amountMinor }
      : null;
  }

  return null;
}

function parseCreate(createText: string, openedAs: "transfer" | "opening_balance"): DebtMessageIntent | null {
  const borrowed = amountBeforeLender.exec(createText);
  if (borrowed?.groups?.amount && borrowed.groups.person) {
    const amountMinor = parsePositiveAmount(borrowed.groups.amount);
    if (amountMinor === null) return null;
    return createIntent(borrowed.groups.person, "i_owe", amountMinor, openedAs);
  }

  const extracted = extractEndingAmount(createText);
  if (!extracted) return null;

  const owesMe = /^(.+?)\s+долж(?:ен|на|но|ны)?\s+мне$/iu.exec(extracted.before);
  if (owesMe) return createIntent(owesMe[1], "owed_to_me", extracted.amountMinor, openedAs);

  const iOwe = /^(?:я\s+)?долж(?:ен|на|ны)?\s+(.+)$/iu.exec(extracted.before);
  if (iOwe) return createIntent(iOwe[1], "i_owe", extracted.amountMinor, openedAs);

  const lent = /^(?:я\s+)?одолжил(?:а|и|о)?\s+(?!у\s)(.+)$/iu.exec(extracted.before);
  if (lent) return createIntent(lent[1], "owed_to_me", extracted.amountMinor, openedAs);

  // «занял у Юры 100», «одолжил у Юры 100», «взял в долг у Юры 100»: the money came to the sender
  const borrowedFrom = /^(?:я\s+)?(?:занял(?:а|и|о)?|одолжил(?:а|и|о)?|взял(?:а|и|о)?(?:\s+в\s+долг)?)\s+у\s+(.+)$/iu.exec(extracted.before);
  if (borrowedFrom) return createIntent(borrowedFrom[1], "i_owe", extracted.amountMinor, openedAs);

  // «занял Юре 100» (colloquially: lent to Yura), «дал в долг Юре 100»: the money went to the person
  const lentTo = /^(?:я\s+)?(?:занял(?:а|и|о)?|дал(?:а|и|о)?\s+в\s+долг)\s+(.+)$/iu.exec(extracted.before);
  if (lentTo) return createIntent(lentTo[1], "owed_to_me", extracted.amountMinor, openedAs);

  return null;
}

/**
 * Parse explicit Russian debt creation or repayment messages with amounts in the owner's currency.
 * `today` (YYYY-MM-DD in the owner's time zone) resolves a due date given without a year; it defaults to the UTC date.
 */
export function parseDebtMessage(text: string, today: string = new Date().toISOString().slice(0, 10)): DebtMessageIntent | null {
  const normalized = text.trim().replace(/\s+/gu, " ");
  if (!normalized) return null;

  const repayment = parseRepayment(normalized);
  if (repayment) return repayment;

  const openingMatch = openingMarker.exec(normalized);
  const openedAs = openingMatch ? "opening_balance" : "transfer";
  let createText = openingMatch ? normalized.slice(openingMatch[0].length).trim() : normalized;
  if (!createText) return null;

  let dueOn: string | null = null;
  const dueMatch = dueClause.exec(createText);
  if (dueMatch?.groups?.due) {
    dueOn = resolveDueDate(dueMatch.groups.due, today);
    // An impossible date («до 31 февраля») is not guessed: the message is left for the usual flow with a question
    if (!dueOn) return null;
    createText = createText.slice(0, dueMatch.index).trim();
  }

  const intent = parseCreate(createText, openedAs);
  return intent && intent.kind === "create" ? { ...intent, dueOn } : intent;
}
