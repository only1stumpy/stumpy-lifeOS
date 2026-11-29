import assert from "node:assert/strict";
import test from "node:test";
import { buildSlices } from "@/domain/spending-slices";

test("диаграмма трат: нулевые категории отбрасываются, доли в сумме дают единицу", () => {
  const slices = buildSlices([{ name: "Еда", amountMinor: 3000 }, { name: "Пусто", amountMinor: 0 }, { name: "Такси", amountMinor: 1000 }]);
  assert.deepEqual(slices.map((slice) => slice.name), ["Еда", "Такси"]);
  assert.equal(Math.round(slices.reduce((sum, slice) => sum + slice.share, 0) * 1e6) / 1e6, 1);
  assert.equal(buildSlices([]).length, 0);
});

test("диаграмма трат: хвост из нескольких категорий сворачивается в «Прочее», одна лишняя не прячется", () => {
  const many = Array.from({ length: 8 }, (_, index) => ({ name: `К${index}`, amountMinor: 800 - index * 10 }));
  const slices = buildSlices(many);
  assert.equal(slices.length, 6);
  assert.equal(slices.at(-1)?.name, "Прочее");
  assert.equal(slices.at(-1)?.amountMinor, many.slice(5).reduce((sum, item) => sum + item.amountMinor, 0));
  assert.equal(buildSlices(many.slice(0, 6)).length, 6, "ровно шесть категорий остаются как есть");
  assert.equal(buildSlices(many.slice(0, 6)).at(-1)?.name, "К5");
});
