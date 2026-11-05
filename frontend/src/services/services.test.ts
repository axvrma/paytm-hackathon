import { afterEach, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { z } from "zod";
import { csvExport, download } from "./exports";
import { request } from "./api";
import { reconnectDelay, useEvents } from "./useEvents";
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});
it("rejects invalid external API responses", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({ ok: true, json: async () => ({ status: "bad" }) }),
  );
  await expect(
    request("/health", z.object({ value: z.number() })),
  ).rejects.toThrow();
  vi.unstubAllGlobals();
});
it("gives a safe service failure", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429 }));
  await expect(
    request("/health", z.object({ value: z.number() })),
  ).rejects.toThrow("Request limit");
  vi.unstubAllGlobals();
});
it("bounds exponential reconnect delays", () => {
  expect([0, 1, 2, 5, 20].map(reconnectDelay)).toEqual([
    1000, 2000, 4000, 30000, 30000,
  ]);
});
it("pauses and resets the local event simulator", () => {
  vi.useFakeTimers();
  const { result, unmount } = renderHook(() => useEvents("grocery"));
  act(() => result.current.toggle());
  act(() => vi.advanceTimersByTime(6000));
  expect(result.current.events[0].title).toBe("Inventory shortage");
  act(() => result.current.toggle());
  act(() => vi.advanceTimersByTime(12000));
  expect(result.current.events).toHaveLength(1);
  act(() => result.current.trigger(1));
  expect(result.current.events[0].title).toBe("Supplier price increase");
  act(() => result.current.reset());
  expect(result.current.events).toHaveLength(0);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it("creates a CSV download and neutralizes spreadsheet formulas", async () => {
  const create = vi.fn().mockReturnValue("blob:report");
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() }),
  );
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  csvExport([['=IMPORTDATA("bad")', 12]]);
  expect(create).toHaveBeenCalledOnce();
  expect(create.mock.calls[0][0]).toBeInstanceOf(Blob);
  const content = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsText(create.mock.calls[0][0]);
  });
  expect(content).toBe(`"'=IMPORTDATA(""bad"")","12"`);
  expect(document.querySelector("a[download]")).toBeNull();
  vi.unstubAllGlobals();
});
it("uses a caller-selected export filename", () => {
  vi.stubGlobal(
    "URL",
    Object.assign(URL, {
      createObjectURL: vi.fn().mockReturnValue("blob:report"),
      revokeObjectURL: vi.fn(),
    }),
  );
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.download).toBe("scenarios.json");
    });
  download("scenarios.json", "{}");
  expect(click).toHaveBeenCalledOnce();
  vi.unstubAllGlobals();
});
it("reconnects a dropped socket and cancels retries on unmount", async () => {
  vi.useFakeTimers();
  vi.resetModules();
  vi.stubEnv("VITE_WS_BASE_URL", "ws://demo.test");
  const sockets: FakeSocket[] = [];
  class FakeSocket {
    static OPEN = 1;
    readyState = 0;
    onopen: (() => void) | null = null;
    onclose: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;
    send = vi.fn();
    close = vi.fn(() => {
      this.readyState = 3;
      this.onclose?.();
    });
    constructor() {
      sockets.push(this);
    }
  }
  vi.stubGlobal("WebSocket", FakeSocket);
  const module = await import("./useEvents");
  const hook = renderHook(() => module.useEvents("grocery"));
  expect(sockets).toHaveLength(1);
  act(() => {
    sockets[0].readyState = 1;
    sockets[0].onopen?.();
  });
  expect(hook.result.current.connection).toBe("connected");
  act(() => sockets[0].close());
  expect(hook.result.current.connection).toBe("reconnecting");
  act(() => vi.advanceTimersByTime(999));
  expect(sockets).toHaveLength(1);
  act(() => vi.advanceTimersByTime(1));
  expect(sockets).toHaveLength(2);
  hook.unmount();
  act(() => vi.advanceTimersByTime(30000));
  expect(sockets).toHaveLength(2);
  expect(vi.getTimerCount()).toBe(0);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});
it("falls back locally when configured demo diagnostics fail", async () => {
  vi.resetModules();
  vi.stubEnv("VITE_API_BASE_URL", "https://backend.test");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
  const { diagnose } = await import("./api");
  const { merchants } = await import("../data/merchants");
  const onAgent = vi.fn();
  const report = await diagnose(
    merchants[0],
    "demo",
    "",
    new AbortController().signal,
    onAgent,
  );
  expect(report.mode).toBe("fallback");
  expect(report.disclosure).toContain("Browser-local");
  expect(onAgent).toHaveBeenCalledTimes(6);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});
it("shows protected AI authorization failure without silently running demo", async () => {
  vi.resetModules();
  vi.stubEnv("VITE_API_BASE_URL", "https://backend.test");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 401 }));
  const { diagnose } = await import("./api");
  const { merchants } = await import("../data/merchants");
  const onAgent = vi.fn();
  await expect(
    diagnose(
      merchants[0],
      "ai",
      "fake-operator-token",
      new AbortController().signal,
      onAgent,
    ),
  ).rejects.toThrow("AI access denied");
  expect(onAgent).not.toHaveBeenCalled();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

it("keeps a usable private session and reset when browser storage is blocked", async () => {
  vi.resetModules();
  const { getSession, resetWorkspaceSession } = await import("./api");
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new DOMException("Storage blocked", "SecurityError");
  });
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
    throw new DOMException("Storage blocked", "SecurityError");
  });
  const id = getSession();
  expect(getSession()).toBe(id);
  expect(() => resetWorkspaceSession()).not.toThrow();
  expect(getSession()).not.toBe(id);
  vi.restoreAllMocks();
  vi.resetModules();
});
