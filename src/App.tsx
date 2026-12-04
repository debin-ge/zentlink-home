import { lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout";
import Home from "./pages/home";

// Each of these loads only when its page is opened, so the homepage stays small.
const PluginsPage = lazy(() => import("./pages/plugins"));
const DocsPage = lazy(() => import("./pages/docs"));
const HubPage = lazy(() => import("./pages/hub"));
const PrivacyPage = lazy(() => import("./pages/privacy"));
const SupportPage = lazy(() => import("./pages/support"));
const NotFound = lazy(() => import("./pages/not-found"));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="plugins" element={<PluginsPage />} />
          <Route path="docs/*" element={<DocsPage />} />
          <Route path="hub" element={<HubPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
