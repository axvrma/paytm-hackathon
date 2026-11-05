import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "./app/state";
const Shell = lazy(() => import("./components/Shell"));
import { Empty } from "./components/ui";
const Landing = lazy(() => import("./features/Landing"));
const Story = lazy(() => import("./features/Story"));
const Overview = lazy(() => import("./features/Overview"));
const Intelligence = lazy(() => import("./features/Intelligence"));
const Decisions = lazy(() => import("./features/Decisions"));
const Actions = lazy(() => import("./features/Actions"));
const Reports = lazy(() => import("./features/Reports"));
const client = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 60000, refetchOnWindowFocus: false },
  },
});
function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = `${pathname === "/story" ? "The hackathon story" : pathname.startsWith("/app") ? "Workspace" : "Your AI Virtual COO"} · Business Shield`;
  }, [pathname]);
  return null;
}
export default function App() {
  return (
    <QueryClientProvider client={client}>
      <Provider>
        <BrowserRouter>
          <a className="skip-link" href="#main-content">
            Skip to content
          </a>
          <RouteEffects />
          <Suspense
            fallback={
              <div className="route-loading" role="status">
                <span className="status-dot" />
                Opening your workspace…
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/story" element={<Story />} />
              <Route path="/app" element={<Shell />}>
                <Route index element={<Overview />} />
                <Route path="intelligence" element={<Intelligence />} />
                <Route path="decisions" element={<Decisions />} />
                <Route path="actions" element={<Actions />} />
                <Route path="reports" element={<Reports />} />
              </Route>
              <Route
                path="*"
                element={
                  <main id="main-content">
                    <Empty title="This page isn’t in your workspace.">
                      <Link className="button" to="/">
                        Return home
                      </Link>
                    </Empty>
                  </main>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </Provider>
    </QueryClientProvider>
  );
}
