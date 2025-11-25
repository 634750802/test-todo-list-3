import { ColumnType } from 'kysely';

export interface TodosTable {
  id: string;
  title: string;
  completed: ColumnType<boolean, boolean | 0 | 1, boolean | 0 | 1>;
  created_at: ColumnType<Date, string | Date, never>;
}

export interface DB {
  todos: TodosTable;
}
