import { randomUUID } from 'node:crypto';
import type { Selectable } from 'kysely';
import db from './db';
import type { DB } from './db';

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
};

const mapTodo = (row: Selectable<DB['todos']>): Todo => ({
  id: row.id,
  title: row.title,
  completed: Boolean(row.completed),
  createdAt: (
    row.created_at instanceof Date ? row.created_at : new Date(row.created_at)
  ).toISOString(),
});

export const listTodos = async (): Promise<Todo[]> => {
  const rows = await db
    .selectFrom('todos')
    .select(['id', 'title', 'completed', 'created_at'])
    .orderBy('created_at', 'desc')
    .execute();

  return rows.map(mapTodo);
};

export const createTodo = async (title: string): Promise<void> => {
  const trimmed = title.trim();
  if (!trimmed) return;

  await db
    .insertInto('todos')
    .values({
      id: randomUUID(),
      title: trimmed,
      completed: false,
    })
    .executeTakeFirst();
};

export const setTodoCompleted = async (
  id: string,
  completed: boolean
): Promise<void> => {
  await db
    .updateTable('todos')
    .set({ completed })
    .where('id', '=', id)
    .executeTakeFirst();
};

export const deleteTodo = async (id: string): Promise<void> => {
  await db.deleteFrom('todos').where('id', '=', id).executeTakeFirst();
};
