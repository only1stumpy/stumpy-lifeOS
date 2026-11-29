import assert from "node:assert/strict";
import test from "node:test";

import { parseDebtMessage } from "../src/domain/debt-message";

test("разбирает явные долги в обе стороны", () => {
  assert.deepEqual(parseDebtMessage("я должен Ивану 500"), {
    kind: "create",
    personName: "Ивану",
    direction: "i_owe",
    amountMinor: 50_000,
    openedAs: "transfer",
    dueOn: null,
    note: null,
  });
  assert.deepEqual(parseDebtMessage("Иван должен мне 500 руб."), {
    kind: "create",
    personName: "Иван",
    direction: "owed_to_me",
    amountMinor: 50_000,
    openedAs: "transfer",
    dueOn: null,
    note: null,
  });
});

test("разбирает заём у человека и выданные ему деньги", () => {
  assert.deepEqual(parseDebtMessage("занял 500 у Ивана"), {
    kind: "create",
    personName: "Ивана",
    direction: "i_owe",
    amountMinor: 50_000,
    openedAs: "transfer",
    dueOn: null,
    note: null,
  });
  assert.deepEqual(parseDebtMessage("одолжил Ивану 500"), {
    kind: "create",
    personName: "Ивану",
    direction: "owed_to_me",
    amountMinor: 50_000,
    openedAs: "transfer",
    dueOn: null,
    note: null,
  });
});

test("разбирает возврат долга в обе стороны", () => {
  assert.deepEqual(parseDebtMessage("вернул Ивану 200"), {
    kind: "repayment",
    personName: "Ивану",
    direction: "i_owe",
    amountMinor: 20_000,
  });
  assert.deepEqual(parseDebtMessage("Иван вернул 200"), {
    kind: "repayment",
    personName: "Иван",
    direction: "owed_to_me",
    amountMinor: 20_000,
  });
});

test("старый остаток помечается как начальный баланс", () => {
  for (const message of ["старый долг: я должен Ивану 500", "остаток долга — Иван должен мне 500", "добавь долг я должен Ивану 500"]) {
    const parsed = parseDebtMessage(message);
    assert.equal(parsed?.kind, "create");
    if (parsed?.kind === "create") assert.equal(parsed.openedAs, "opening_balance");
  }
});

test("суммы с дробной частью и пробелами точно переводятся в minor units", () => {
  const parsed = parseDebtMessage("я должен Ивану 1 234,56р");
  assert.equal(parsed?.kind, "create");
  if (parsed?.kind === "create") assert.equal(parsed.amountMinor, 123_456);
  assert.equal(parseDebtMessage("Иван должен мне 12.30 рубля")?.kind, "create");
});

test("обычные расходы, планы и неоднозначные сообщения не распознаются", () => {
  for (const message of [
    "обед 80 рублей",
    "план куртка 1500",
    "Ивану 500",
    "занял 500",
    "одолжил 500 Ивану",
    "вернул 200",
    "Иван должен 500",
  ]) {
    assert.equal(parseDebtMessage(message), null, message);
  }
});

test("отклоняет нулевые, некорректные и чрезмерные суммы, а также пустое имя", () => {
  for (const message of [
    "я должен Ивану 0",
    "я должен Ивану -5",
    "я должен Ивану 1.001",
    "я должен Ивану 10000000001",
    "я должен 500",
  ]) {
    assert.equal(parseDebtMessage(message), null, message);
  }
});

test("«занял Юре 100р до 10 декабря» — выданный в долг, со сроком", () => {
  assert.deepEqual(parseDebtMessage("занял юре 100р до 10 декабря", "2026-11-28"), {
    kind: "create",
    personName: "юре",
    direction: "owed_to_me",
    amountMinor: 10_000,
    openedAs: "transfer",
    dueOn: "2026-12-10",
    note: null,
  });
  const gave = parseDebtMessage("дал в долг Юре 250", "2026-11-28");
  assert.equal(gave?.kind === "create" && gave.direction, "owed_to_me");
});

test("занял или взял у человека — долг владельца", () => {
  for (const message of ["занял у Юры 100", "я взял в долг у Юры 100", "взял у Юры 100"]) {
    const parsed = parseDebtMessage(message, "2026-11-28");
    assert.equal(parsed?.kind === "create" && parsed.direction, "i_owe", message);
    assert.equal(parsed?.kind === "create" && parsed.personName, "Юры", message);
  }
});

test("срок: месяц словом, числом, с годом и без; год выбирается так, чтобы дата не была в прошлом", () => {
  const due = (message: string, today = "2026-11-28") => {
    const parsed = parseDebtMessage(message, today);
    return parsed?.kind === "create" ? parsed.dueOn : "нет";
  };
  assert.equal(due("я должен Ивану 500 до 10.12"), "2026-12-10");
  assert.equal(due("Иван должен мне 500 до 5 января"), "2027-01-05");
  assert.equal(due("я должен Ивану 500 до 1 марта 2028"), "2028-03-01");
  assert.equal(due("занял 500 у Ивана до 15.12.26"), "2026-12-15");
  assert.equal(due("я должен Ивану 500 до 28 ноября"), "2026-11-28", "сегодня ещё подходит");
  assert.equal(due("я должен Ивану 500 до 27 ноября"), "2027-11-27", "прошедшая дата уезжает на год вперёд");
  assert.equal(due("я должен Ивану 500"), null);
});

test("невозможная дата не угадывается, а возврат и неоднозначные формы остаются прежними", () => {
  assert.equal(parseDebtMessage("я должен Ивану 500 до 31 февраля", "2026-11-28"), null);
  assert.equal(parseDebtMessage("вернул Ивану 200 до 10 декабря", "2026-11-28"), null);
  assert.equal(parseDebtMessage("занял 500", "2026-11-28"), null);
  assert.equal(parseDebtMessage("занял место 100 до обеда", "2026-11-28"), null);
});
