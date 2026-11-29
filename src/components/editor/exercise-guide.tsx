"use client";

import { useEffect, useMemo, useState } from "react";
import { exerciseCatalog, MUSCLE_LABELS, type ExerciseCatalogEntry, type MuscleCode } from "@/domain/exercise-catalog";
import { anteriorBody, posteriorBody, type BodyPart } from "@/domain/body-model";
import { BACK_MUSCLES, FRONT_MUSCLES, muscleSet } from "@/domain/muscle-map";
import { Button, Select, TextField } from "@/components/ui";
import styles from "./exercise-guide.module.css";

/** How many cards are drawn at once: the library has hundreds of exercises. */
const PAGE_SIZE = 40;

type ExerciseGuideProps = {
  entries: ExerciseCatalogEntry[];
  selectedId: string | null;
  onSelect(id: string): void;
};

let libraryCache: ExerciseCatalogEntry[] | null = null;

/** The basic exercises at once and the long library as soon as it has loaded (a separate chunk, only needed here). */
export function useExerciseEntries(): ExerciseCatalogEntry[] {
  const [library, setLibrary] = useState<ExerciseCatalogEntry[]>(libraryCache ?? []);
  useEffect(() => {
    if (libraryCache) return undefined;
    let alive = true;
    void import("@/domain/exercise-library").then((module) => {
      libraryCache = module.exerciseLibrary;
      if (alive) setLibrary(module.exerciseLibrary);
    });
    return () => { alive = false; };
  }, []);
  return useMemo(() => [...exerciseCatalog, ...library], [library]);
}

export function ExerciseGuide({ entries, selectedId, onSelect }: ExerciseGuideProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Все группы");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const categories = useMemo(() => ["Все группы", ...new Set(entries.map((entry) => entry.category))], [entries]);
  const normalizedQuery = query.trim().toLocaleLowerCase("ru");
  const filtered = entries.filter((entry) => (category === "Все группы" || entry.category === category)
    && `${entry.name} ${entry.muscles} ${entry.equipment}`.toLocaleLowerCase("ru").includes(normalizedQuery));
  const shown = filtered.slice(0, limit);
  const selected = entries.find((entry) => entry.id === selectedId) ?? null;

  return (
    <section className={styles.guide} aria-label="Каталог упражнений">
      <div className={styles.filters}>
        <TextField label="Поиск упражнения" type="search" value={query} onChange={(event) => { setQuery(event.currentTarget.value); setLimit(PAGE_SIZE); }} placeholder="Название, мышцы или инвентарь" />
        <Select label="Раздел" value={category} onChange={(event) => { setCategory(event.currentTarget.value); setLimit(PAGE_SIZE); }}>{categories.map((item) => <option key={item}>{item}</option>)}</Select>
      </div>
      <div className={styles.list} role="group" aria-label="Найденные упражнения" tabIndex={0}>
        {shown.map((entry) => {
          const isSelected = entry.id === selectedId;
          return (
            // eslint-disable-next-line no-restricted-syntax -- строка-карточка упражнения, не кнопка действия
            <button
              key={entry.id}
              type="button"
              aria-pressed={isSelected}
              aria-label={`${entry.name}; ${entry.muscles}; ${entry.equipment}`}
              onClick={() => onSelect(entry.id)}
              className={styles.item}
            >
              <BodyIcon primary={entry.primary} secondary={entry.secondary} />
              <span className={styles.itemCopy}>
                <strong>{entry.name}</strong>
                <small>{entry.muscles} · {entry.equipment}</small>
              </span>
            </button>
          );
        })}
        {filtered.length === 0 && <p role="status">Ничего не нашлось. Попробуй другое название или выбери упражнение вручную.</p>}
        {filtered.length > shown.length && (
          <Button variant="secondary" onClick={() => setLimit(limit + PAGE_SIZE)}>Показать ещё ({filtered.length - shown.length})</Button>
        )}
      </div>
      {selected && (
        <p className={styles.details} aria-live="polite">
          <strong>{selected.category}</strong> · {selected.muscles}
          {selected.secondary.length > 0 && <><br /><small>Помогают: {selected.secondary.map((code) => MUSCLE_LABELS[code].toLocaleLowerCase("ru")).join(", ")}</small></>}
          {selected.instructions && <><br /><small>{selected.instructions}</small></>}
        </p>
      )}
    </section>
  );
}

/** The icon of an exercise: the body from the front and from the back, the working muscles in the accent colour. */
function BodyIcon({ primary, secondary }: { primary: readonly MuscleCode[]; secondary: readonly MuscleCode[] }) {
  const sides = useMemo(() => [
    { parts: anteriorBody, x: 0, strong: muscleSet(primary, FRONT_MUSCLES), soft: muscleSet(secondary, FRONT_MUSCLES) },
    { parts: posteriorBody, x: 1000, strong: muscleSet(primary, BACK_MUSCLES), soft: muscleSet(secondary, BACK_MUSCLES) },
  ], [primary, secondary]);
  return (
    <svg className={styles.illustration} viewBox="130 30 1740 2190" aria-hidden="true" focusable="false">
      {sides.map((side) => (
        <g key={side.x} transform={`translate(${side.x} 0)`}>
          {side.parts.map((part: BodyPart) => part.polygons.map((points) => (
            <polygon key={`${part.muscle}-${points}`} points={points} className={side.strong.has(part.muscle) ? styles.bodyStrong : side.soft.has(part.muscle) ? styles.bodySoft : styles.bodyBase} />
          )))}
        </g>
      ))}
    </svg>
  );
}
