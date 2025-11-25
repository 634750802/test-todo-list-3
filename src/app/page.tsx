import { revalidatePath } from "next/cache";
import {
  createTodo,
  deleteTodo,
  listTodos,
  setTodoCompleted,
} from "@/lib/todos";

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

const addTodoAction = async (formData: FormData) => {
  "use server";
  const title = (formData.get("title") as string | null) ?? "";
  await createTodo(title);
  revalidatePath("/");
};

const toggleTodoAction = async (formData: FormData) => {
  "use server";
  const id = formData.get("id") as string;
  const completed = formData.get("completed") === "1";
  await setTodoCompleted(id, !completed);
  revalidatePath("/");
};

const deleteTodoAction = async (formData: FormData) => {
  "use server";
  const id = formData.get("id") as string;
  await deleteTodo(id);
  revalidatePath("/");
};

export default async function Home() {
  const todos = await listTodos();
  const completedCount = todos.filter((todo) => todo.completed).length;
  const openCount = todos.length - completedCount;

  return (
    <main className="relative min-h-screen bg-gradient-to-br from-amber-50 via-emerald-50/80 to-cyan-100 px-6 py-10 text-slate-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-[10%] top-[12%] h-28 w-28 rounded-full bg-emerald-200/60 blur-3xl" />
        <div className="absolute right-[6%] top-[32%] h-24 w-24 rounded-full bg-cyan-200/60 blur-3xl" />
        <div className="absolute bottom-[10%] left-[30%] h-32 w-32 rounded-full bg-amber-200/70 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-5xl flex-col gap-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-emerald-600">
              Todo Workshop
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              Ship tasks with momentum.
            </h1>
            <p className="mt-2 max-w-2xl text-lg text-slate-700">
              Capture what matters, mark progress quickly, and keep a clean log
              of what&apos;s done.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100/80 bg-white/80 px-4 py-3 text-sm font-medium text-emerald-800 shadow-[0_15px_45px_-25px_rgba(16,185,129,0.6)] backdrop-blur">
            <p>
              {completedCount} of {todos.length || 0} completed
            </p>
            <div className="mt-1 h-2 w-full rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{
                  width: `${todos.length ? (completedCount / todos.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>
        </header>

        <section className="relative overflow-hidden rounded-3xl border border-emerald-200/80 bg-white/90 p-8 shadow-[0_20px_60px_-30px_rgba(16,185,129,0.55)] backdrop-blur">
          <div className="absolute left-6 top-6 h-16 w-16 rounded-full bg-emerald-50" />
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-2xl font-semibold text-slate-900">
                Tasks
              </h2>
              <div className="flex gap-2 text-sm font-medium text-slate-600">
                <span className="rounded-full bg-slate-100 px-3 py-1">
                  Open: {openCount}
                </span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
                  Done: {completedCount}
                </span>
              </div>
            </div>

            <form
              action={addTodoAction}
              className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 shadow-inner sm:flex-row sm:items-center"
            >
              <div className="flex grow flex-col">
                <label
                  className="text-xs uppercase tracking-[0.2em] text-slate-500"
                  htmlFor="title"
                >
                  New Task
                </label>
                <input
                  id="title"
                  name="title"
                  placeholder="Write unit tests, review pull request..."
                  className="mt-1 w-full rounded-xl border border-transparent bg-white px-4 py-3 text-base font-medium text-slate-900 shadow focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-200"
                  required
                  minLength={2}
                  maxLength={255}
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-lg active:translate-y-0"
              >
                Add task
              </button>
            </form>

            <div className="flex flex-col gap-3">
              {todos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-4 py-8 text-center text-slate-600">
                  No tasks yet. Add your first one to start the streak.
                </div>
              ) : (
                <ul className="space-y-3">
                  {todos.map((todo) => (
                    <li
                      key={todo.id}
                      className="group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <form action={toggleTodoAction}>
                        <input type="hidden" name="id" value={todo.id} />
                        <input
                          type="hidden"
                          name="completed"
                          value={todo.completed ? "1" : "0"}
                        />
                        <button
                          type="submit"
                          className="mt-1 h-6 w-6 rounded-full border-2 border-emerald-400 bg-white text-sm font-semibold text-emerald-700 transition hover:scale-105"
                          aria-label={
                            todo.completed
                              ? "Mark task as not done"
                              : "Mark task as done"
                          }
                        >
                          {todo.completed ? "✓" : ""}
                        </button>
                      </form>
                      <div className="flex grow flex-col gap-1">
                        <div className="flex items-center gap-3">
                          <p
                            className={`text-base font-semibold ${
                              todo.completed
                                ? "text-slate-400 line-through"
                                : "text-slate-900"
                            }`}
                          >
                            {todo.title}
                          </p>
                          <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
                            {formatDate(todo.createdAt)}
                          </span>
                        </div>
                        <div className="h-1 w-20 rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-400 transition-all"
                            style={{ width: todo.completed ? "100%" : "40%" }}
                          />
                        </div>
                      </div>
                      <form action={deleteTodoAction} className="opacity-0 transition group-hover:opacity-100">
                        <input type="hidden" name="id" value={todo.id} />
                        <button
                          type="submit"
                          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
