import type { ReactNode } from "react";

import styles from "../admin.module.css";

type AdminRecordTableProps = {
  columns: string[];
  rows: { id: string; cells: ReactNode[] }[];
  emptyMessage: string;
};

export function AdminRecordTable({ columns, rows, emptyMessage }: AdminRecordTableProps) {
  if (rows.length === 0) {
    return (
      <div className={`${styles["panel"]} ${styles["emptyState"]}`}>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`${styles["panel"]} ${styles["tableScroll"]}`}>
      <table className={styles["table"]}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {row.cells.map((cell, index) => (
                <td key={`${row.id}-${index}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
