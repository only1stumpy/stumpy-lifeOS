import assert from "node:assert/strict";
import test from "node:test";
import { buildSlices } from "@/domain/spending-slices";

test("диаграмма трат: нулевые категории отбрасываются, доли в сумме дают единицу", () => {
  const slices = buildSlices([{ name: "Еда", amountMinor: 3000 }, { name: "Пусто", amountMinor: 0 }, { name: "Такси", amountMinor: 1000 }]);
  assert.deepEqual(slices.map((slice) => slice.name), ["Еда", "Такси"]);
  assert.equal(Math.round(slices.reduce((sum, slice) => sum + slice.share, 0) * 1e6) / 1e6, 1);
  assert.equal(buildSlices([]).length, 0);
});

test("диаграмма трат: показываются все категории, цвета повторяются по кругу, сортировка по сумме", () => {
  const many = Array.from({ length: 15 }, (_, index) => ({ name: `К${index}`, amountMinor: 800 - index * 10 }));
  const slices = buildSlices(many);
  assert.equal(slices.length, 15, "ничего не сворачивается в «Прочее»");
  assert.ok(slices.every((slice) => slice.name !== "Прочее"));
  assert.deepEqual(slices.map((slice) => slice.name), many.map((item) => item.name), "самая большая первой");
  assert.equal(slices[12]?.color, slices[0]?.color, "после двенадцати цвета идут по кругу");
  assert.equal(new Set(slices.slice(0, 12).map((slice) => slice.color)).size, 12, "первые двенадцать цветов разные");
  assert.equal(Math.round(slices.reduce((sum, slice) => sum + slice.share, 0) * 1e6) / 1e6, 1);
});
