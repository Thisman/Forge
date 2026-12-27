import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { parse, save, type Item } from "./store";

const key = "polka.inventory.v1";
function read() {
  try {
    return parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function App() {
  const [items, setItems] = useState(read);
  const [query, search] = useState("");
  const [current, edit] = useState<Item | null>(null);
  const [error, warn] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  if (!items)
    return (
      <main role="alert">
        Не удалось прочитать данные. Проверьте доступ к локальному хранилищу.
      </main>
    );
  const rows = items.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );
  function open(item: Item | null) {
    warn("");
    dialog.current!.querySelector("form")?.reset();
    edit(item);
    dialog.current!.showModal();
  }
  function commit(next: Item[]) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn("Не удалось сохранить данные");
      return;
    }
    setItems(next);
    warn("");
    search("");
    dialog.current!.close();
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      commit(
        save(items!, {
          id: current?.id ?? crypto.randomUUID(),
          title: String(data.get("title")),
          count: Number(data.get("count")),
        }),
      );
    } catch {
      warn("Укажите название и целое число экземпляров");
    }
  }
  return (
    <>
      <header>
        <b>
          <i />
          Полка
        </b>{" "}
        <span>Мастерская печати</span>
      </header>
      <main>
        <div className="top">
          <h1>Тиражи</h1>
          <button onClick={() => open(null)}>＋ Добавить</button>
        </div>
        <div className="sheet">
          <div className="filters">
            <input
              type="search"
              value={query}
              aria-label="Поиск"
              placeholder="Поиск по названию"
              onChange={(event) => search(event.target.value)}
            />
            <small>
              {rows.length} из {items.length}
            </small>
          </div>
          <table>
            <thead>
              <tr>
                <th>Название</th>
                <th>Остаток</th>
                <th aria-label="Действия" />
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td>
                    <button className="link" onClick={() => open(item)}>
                      {item.title}
                    </button>
                  </td>
                  <td>
                    <span className={item.count ? "ok" : "empty"}>
                      {item.count} шт.
                    </span>
                  </td>
                  <td>
                    <button
                      className="link"
                      aria-label={"Изменить " + item.title}
                      onClick={() => open(item)}
                    >
                      ✎
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <p>Записей нет</p>}
        </div>
        <p>Данные хранятся в этом браузере</p>
      </main>
      <dialog ref={dialog} aria-labelledby="editor">
        <form key={current?.id ?? "new"} onSubmit={submit}>
          <h2 id="editor">{current ? "Изменить тираж" : "Новый тираж"}</h2>
          <label>
            Название
            <input
              name="title"
              required
              maxLength={70}
              defaultValue={current?.title}
            />
          </label>
          <label>
            Остаток
            <input
              name="count"
              type="number"
              min="0"
              required
              defaultValue={current?.count ?? 0}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <div className="actions">
            {current && (
              <button
                type="button"
                className="danger"
                onClick={() => {
                  if (confirm("Удалить тираж?"))
                    commit(items.filter((row) => row.id !== current.id));
                }}
              >
                Удалить
              </button>
            )}
            <button
              type="button"
              className="cancel"
              onClick={() => dialog.current!.close()}
            >
              Отмена
            </button>
            <button>Сохранить</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
