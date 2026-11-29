import assert from "node:assert/strict";
import test from "node:test";
import { exerciseCatalog, MUSCLE_LABELS, type ExerciseCatalogEntry } from "@/domain/exercise-catalog";
import { exerciseLibrary } from "@/domain/exercise-library";
import { anteriorBody, posteriorBody } from "@/domain/body-model";
import { BACK_MUSCLES, FRONT_MUSCLES, muscleSet } from "@/domain/muscle-map";

const all: ExerciseCatalogEntry[] = [...exerciseCatalog, ...exerciseLibrary];
const GROUPS = ["Грудь и плечи", "Спина", "Руки", "Ноги и ягодицы", "Корпус", "Кардио"];

test("каталог: у всех упражнений уникальный id, название, группа и инвентарь, библиотека заметно больше основного списка", () => {
  assert.equal(new Set(all.map((entry) => entry.id)).size, all.length, "id не повторяются");
  assert.ok(exerciseLibrary.length >= 200, `в библиотеке ${exerciseLibrary.length} упражнений`);
  assert.ok(exerciseLibrary.every((entry) => entry.id.startsWith("lib-")));
  for (const entry of all) {
    assert.ok(entry.name.trim().length > 2, entry.id);
    assert.ok(GROUPS.includes(entry.category), `${entry.id}: группа «${entry.category}»`);
    assert.ok(entry.equipment.trim(), entry.id);
    assert.ok(entry.muscles.trim(), entry.id);
    assert.doesNotMatch(entry.name, /[A-Za-z]{4,}/, `${entry.id}: название не переведено`);
  }
  const names = all.map((entry) => entry.name.toLocaleLowerCase("ru"));
  assert.equal(new Set(names).size, names.length, "названия не повторяются");
});

test("каталог: каждая мышца известна, у каждого упражнения есть рабочая мышца и она есть на иконке", () => {
  const frontNames = new Set(anteriorBody.map((part) => part.muscle));
  const backNames = new Set(posteriorBody.map((part) => part.muscle));
  for (const entry of all) {
    assert.ok(entry.primary.length > 0, `${entry.id}: нет рабочей мышцы`);
    for (const code of [...entry.primary, ...entry.secondary]) assert.ok(MUSCLE_LABELS[code], `${entry.id}: мышца ${code}`);
    const drawn = [...muscleSet(entry.primary, FRONT_MUSCLES)].some((muscle) => frontNames.has(muscle))
      || [...muscleSet(entry.primary, BACK_MUSCLES)].some((muscle) => backNames.has(muscle));
    assert.ok(drawn, `${entry.id}: рабочие мышцы ${entry.primary.join(", ")} не видны ни спереди, ни сзади`);
  }
});

test("модель тела: у каждого полигона не меньше трёх точек с числовыми координатами", () => {
  for (const part of [...anteriorBody, ...posteriorBody]) {
    for (const polygon of part.polygons) {
      const numbers = polygon.trim().split(/\s+/).map(Number);
      assert.ok(numbers.length >= 6 && numbers.length % 2 === 0, `${part.muscle}: ${polygon}`);
      assert.ok(numbers.every((value) => Number.isFinite(value) && value >= 0 && value <= 2200), `${part.muscle}: координаты вне 0..2200`);
    }
  }
});
