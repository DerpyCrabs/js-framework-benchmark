/// <reference types="vite/client" />
import { Effect, Fiber } from "effect";
import { collection, makeMount, list, program, view, type Send } from "effectweb";

interface Row { readonly id: number; readonly label: string }
interface Model { readonly rows: readonly Row[]; readonly selected: number }
type Message = { type: "run" | "runlots" | "add" | "update" | "clear" | "swaprows" } | { type: "select" | "remove"; id: number };
const adjectives = ["pretty", "large", "big", "small", "tall", "short", "long", "handsome", "plain", "quaint", "clean", "elegant", "easy", "angry", "crazy", "helpful", "mushy", "odd", "unsightly", "adorable", "important", "inexpensive", "cheap", "expensive", "fancy"];
const colors = ["red", "yellow", "blue", "green", "pink", "brown", "purple", "brown", "white", "black", "orange"];
const nouns = ["table", "chair", "house", "bbq", "desk", "car", "pony", "cookie", "sandwich", "burger", "pizza", "mouse", "keyboard"];
const random = (max: number) => Math.round(Math.random() * 1000) % max;
let nextId = 1;
function buildData(count: number): Row[] {
  return Array.from({ length: count }, () => ({ id: nextId++, label: `${adjectives[random(adjectives.length)]} ${colors[random(colors.length)]} ${nouns[random(nouns.length)]}` }));
}
const makeSource = () => program<Model, Message>({
  initial: { rows: [], selected: 0 },
  update(model, message) {
    switch (message.type) {
      case "run": return { model: { rows: buildData(1000), selected: 0 } };
      case "runlots": return { model: { rows: buildData(10000), selected: 0 } };
      case "add": return { model: { ...model, rows: [...model.rows, ...buildData(1000)] } };
      case "update": return { model: { ...model, rows: model.rows.map((row, i) => i % 10 === 0 ? { ...row, label: row.label + " !!!" } : row) } };
      case "clear": return { model: { rows: [], selected: 0 } };
      case "select": return { model: { ...model, selected: message.id } };
      case "remove": return { model: { ...model, rows: model.rows.filter(row => row.id !== message.id) } };
      case "swaprows": {
        if (model.rows.length <= 998) return { model };
        const rows = model.rows.slice();
        const first = rows[1], last = rows[998];
        if (!first || !last) return { model };
        [rows[1], rows[998]] = [last, first];
        return { model: { ...model, rows } };
      }
    }
  },
});
const rows = collection<Row>(row => row.id);
const RowView = view<{ row: Row; selected: boolean; send: Send<Message> }>(({ row, selected, send }) => (
        <tr class={selected ? "danger" : ""}>
          <td class="col-md-1">{row.id}</td>
          <td class="col-md-4"><a onClick={() => send({ type: "select", id: row.id })}>{row.label}</a></td>
          <td class="col-md-1"><a onClick={() => send({ type: "remove", id: row.id })}><span class="glyphicon glyphicon-remove" aria-hidden="true" /></a></td>
          <td class="col-md-6" />
        </tr>
));
const App = view<Model, Message>((model, send) => (
  <div class="container">
    <div class="jumbotron"><div class="row">
      <div class="col-md-6"><h1>EffectWeb</h1></div>
      <div class="col-md-6"><div class="row">
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="run" onClick={() => send({ type: "run" })}>Create 1,000 rows</button></div>
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="runlots" onClick={() => send({ type: "runlots" })}>Create 10,000 rows</button></div>
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="add" onClick={() => send({ type: "add" })}>Append 1,000 rows</button></div>
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="update" onClick={() => send({ type: "update" })}>Update every 10th row</button></div>
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="clear" onClick={() => send({ type: "clear" })}>Clear</button></div>
        <div class="col-sm-6 smallpad"><button type="button" class="btn btn-primary btn-block" id="swaprows" onClick={() => send({ type: "swaprows" })}>Swap Rows</button></div>
      </div></div>
    </div></div>
    <table class="table table-hover table-striped test-data"><tbody>
      {list(rows.from(model.rows), (row) => <RowView row={row} selected={row.id === model.selected} send={send} />)}
    </tbody></table>
    <span class="preloadicon glyphicon glyphicon-remove" aria-hidden="true" />
  </div>
));
const fiber = Effect.runFork(Effect.scoped(Effect.gen(function* () {
  const source = yield* Effect.acquireRelease(Effect.sync(makeSource), (source) => source.close());
  yield* makeMount(document.getElementById("main")!, App, source);
  return yield* Effect.never;
})));
if (import.meta.hot) import.meta.hot.dispose(() => { Effect.runFork(Fiber.interrupt(fiber)); });
