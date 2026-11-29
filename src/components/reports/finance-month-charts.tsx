"use client";

import { useState } from "react";
import { IconButton } from "@/components/ui";
import { formatMoney } from "@/domain/currencies";
import type { AppReports } from "@/domain/app";
import { buildSlices, type SpendingSlice } from "@/domain/spending-slices";
import styles from "./finance-month-charts.module.css";

type Months = AppReports["financeMonths"];

const monthFormat = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric", timeZone: "UTC" });
const shortMonthFormat = new Intl.DateTimeFormat("ru-RU", { month: "short", timeZone: "UTC" });

function monthDate(month: string): Date {
  return new Date(`${month}-01T12:00:00Z`);
}

function money(currency: string, minor: number): string {
  return formatMoney(minor, currency);
}

function Donut({ slices, label }: { slices: SpendingSlice[]; label: string }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const starts = slices.map((_, index) => slices.slice(0, index).reduce((sum, item) => sum + item.share * circumference, 0));
  return (
    <svg className={styles.donut} viewBox="0 0 140 140" role="img" aria-label={label}>
      <circle className={styles.donutTrack} cx="70" cy="70" r={radius} fill="none" strokeWidth="20" />
      {slices.map((slice, index) => {
        const length = Math.max(0, slice.share * circumference);
        const drawn = Math.max(0, length - (slices.length > 1 ? Math.min(2, length / 2) : 0));
        return (
          <circle
            key={slice.name}
            cx="70" cy="70" r={radius} fill="none" stroke={slice.color} strokeWidth="20"
            strokeDasharray={`${drawn} ${circumference - drawn}`}
            strokeDashoffset={-starts[index]}
            transform="rotate(-90 70 70)"
          />
        );
      })}
    </svg>
  );
}

/** «Траты за месяц»: donut by category with month paging, then a legend that carries every number. */
export function MonthSpending({ months, currency }: { months: Months; currency: string }) {
  const [index, setIndex] = useState(months.length - 1);
  const current = months[index];
  if (!current) return <p className={styles.empty}>Расходов пока нет.</p>;
  const slices = buildSlices(current.categories);
  const title = monthFormat.format(monthDate(current.month));
  const summary = slices.length
    ? `Расходы за ${title}: ${money(currency, current.expenseMinor)}. ${slices.map((slice) => `${slice.name} ${Math.round(slice.share * 100)}%`).join(", ")}.`
    : `Расходов за ${title} нет.`;
  return (
    <div className={styles.spending}>
      <div className={styles.monthNav} role="group" aria-label="Месяц расходов">
        <IconButton label="Предыдущий месяц" disabled={index <= 0} onClick={() => setIndex(index - 1)}>‹</IconButton>
        <strong className={styles.monthTitle} aria-live="polite">{title}</strong>
        <IconButton label="Следующий месяц" disabled={index >= months.length - 1} onClick={() => setIndex(index + 1)}>›</IconButton>
      </div>
      {slices.length ? (
        <>
          <div className={styles.donutWrap}>
            <Donut slices={slices} label={summary} />
            <div className={styles.donutCenter} aria-hidden="true"><small>Всего</small><strong>{money(currency, current.expenseMinor)}</strong></div>
          </div>
          <ul className={styles.legend}>
            {slices.map((slice) => (
              <li key={slice.name}>
                <span className={styles.swatch} style={{ background: slice.color }} aria-hidden="true" />
                <span className={styles.legendName}>{slice.name}</span>
                <span className={styles.legendShare}>{Math.round(slice.share * 100)}%</span>
                <strong>{money(currency, slice.amountMinor)}</strong>
              </li>
            ))}
          </ul>
        </>
      ) : <p className={styles.empty}>За этот месяц расходов нет.</p>}
    </div>
  );
}

/** Income against expenses for the last six months with the numbers in a table for screen readers. */
export function IncomeVsExpenses({ months, currency }: { months: Months; currency: string }) {
  const shown = months.slice(-6);
  const max = Math.max(1, ...shown.flatMap((item) => [item.incomeMinor, item.expenseMinor]));
  if (shown.every((item) => item.incomeMinor === 0 && item.expenseMinor === 0)) return <p className={styles.empty}>Доходов и расходов пока нет.</p>;
  return (
    <div>
      <div className={styles.bars} aria-hidden="true">
        {shown.map((item) => (
          <div key={item.month} className={styles.barGroup}>
            <div className={styles.barPair}>
              <span className={styles.barIncome} style={{ height: `${Math.max(item.incomeMinor > 0 ? 3 : 0, item.incomeMinor / max * 100)}%` }} />
              <span className={styles.barExpense} style={{ height: `${Math.max(item.expenseMinor > 0 ? 3 : 0, item.expenseMinor / max * 100)}%` }} />
            </div>
            <small>{shortMonthFormat.format(monthDate(item.month))}</small>
          </div>
        ))}
      </div>
      <p className={styles.barLegend} aria-hidden="true"><span><i className={styles.barIncome} />Доходы</span><span><i className={styles.barExpense} />Расходы</span></p>
      <table className={styles.srTable}>
        <caption>Доходы и расходы по месяцам, {currency}</caption>
        <thead><tr><th scope="col">Месяц</th><th scope="col">Доходы</th><th scope="col">Расходы</th></tr></thead>
        <tbody>{shown.map((item) => <tr key={item.month}><th scope="row">{monthFormat.format(monthDate(item.month))}</th><td>{money(currency, item.incomeMinor)}</td><td>{money(currency, item.expenseMinor)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
