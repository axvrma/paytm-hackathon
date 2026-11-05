import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Provider, useApp } from "./state";
function Harness() {
  const app = useApp();
  return (
    <>
      <p>{app.merchant.name}</p>
      <p>{app.state.theme}</p>
      <p>{app.state.actions[0]?.status || "no actions"}</p>
      <button onClick={() => app.selectMerchant("cafe")}>merchant</button>
      <button onClick={app.toggleTheme}>theme</button>
      <button onClick={() => app.addAction({ title: "Review stock" })}>
        create
      </button>
      <button
        onClick={() =>
          app.updateAction({ ...app.state.actions[0], status: "Completed" })
        }
      >
        complete
      </button>
      <button
        onClick={() => app.addAction({ title: "Done", status: "Completed" })}
      >
        create done
      </button>
      <button onClick={app.reset}>reset</button>
    </>
  );
}
describe("private demo state", () => {
  it("timestamps an action created as completed", () => {
    render(
      <Provider>
        <Harness />
      </Provider>,
    );
    fireEvent.click(screen.getByText("create done"));
    const action = JSON.parse(localStorage.getItem("business-shield-v2")!)
      .actions[0];
    expect(action.status).toBe("Completed");
    expect(action.completed_at).toBeTruthy();
  });
  it("initializes without credentials, selects merchant and changes theme", () => {
    render(
      <Provider>
        <Harness />
      </Provider>,
    );
    expect(screen.getByText("Green Basket")).toBeInTheDocument();
    fireEvent.click(screen.getByText("merchant"));
    expect(screen.getByText("Third Place Café")).toBeInTheDocument();
    fireEvent.click(screen.getByText("theme"));
    expect(document.documentElement.dataset.theme).toBe("light");
  });
  it("persists actions, tracks completion and resets", () => {
    const view = render(
      <Provider>
        <Harness />
      </Provider>,
    );
    fireEvent.click(screen.getByText("create"));
    expect(screen.getByText("Planned")).toBeInTheDocument();
    fireEvent.click(screen.getByText("complete"));
    expect(screen.getByText("Completed")).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem("business-shield-v2")!);
    expect(saved.actions[0].completed_at).toBeTruthy();
    expect(saved.actions[0].history).toHaveLength(2);
    view.unmount();
    render(
      <Provider>
        <Harness />
      </Provider>,
    );
    expect(screen.getByText("Completed")).toBeInTheDocument();
    fireEvent.click(screen.getByText("reset"));
    expect(screen.getByText("no actions")).toBeInTheDocument();
  });
  it("recovers from malformed or incompatible storage", () => {
    localStorage.setItem(
      "business-shield-v2",
      '{"version":1,"actions":"unsafe"}',
    );
    render(
      <Provider>
        <Harness />
      </Provider>,
    );
    expect(screen.getByText("Green Basket")).toBeInTheDocument();
  });
});
