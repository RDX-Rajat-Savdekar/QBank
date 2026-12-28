import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";

const ArticlePage = lazy(() => import("./pages/ArticlePage").then((m) => ({ default: m.ArticlePage })));
const Articles = lazy(() => import("./pages/Articles").then((m) => ({ default: m.Articles })));
const Companies = lazy(() => import("./pages/Companies").then((m) => ({ default: m.Companies })));
const CompanyPage = lazy(() => import("./pages/CompanyPage").then((m) => ({ default: m.CompanyPage })));
const Contribute = lazy(() => import("./pages/Contribute").then((m) => ({ default: m.Contribute })));
const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const Lab = lazy(() => import("./pages/Lab").then((m) => ({ default: m.Lab })));
const PyDrillPage = lazy(() => import("./pages/pydrills/PyDrillPage").then((m) => ({ default: m.PyDrillPage })));
const PyDrillSection = lazy(() => import("./pages/pydrills/PyDrillSection").then((m) => ({ default: m.PyDrillSection })));
const PyDrills = lazy(() => import("./pages/pydrills/PyDrills").then((m) => ({ default: m.PyDrills })));
const QuestionPage = lazy(() => import("./pages/QuestionPage").then((m) => ({ default: m.QuestionPage })));
const TypePage = lazy(() => import("./pages/TypePage").then((m) => ({ default: m.TypePage })));
const Types = lazy(() => import("./pages/Types").then((m) => ({ default: m.Types })));

function PageFallback() {
  return <p className="px-4 py-8 text-xs text-muted-foreground">Loading…</p>;
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Suspense fallback={<PageFallback />}><Lab /></Suspense>} />
          <Route path="lab" element={<Suspense fallback={<PageFallback />}><Lab /></Suspense>} />
          <Route path="questions" element={<Suspense fallback={<PageFallback />}><Home /></Suspense>} />
          <Route path="q/:id" element={<Suspense fallback={<PageFallback />}><QuestionPage /></Suspense>} />
          <Route path="companies" element={<Suspense fallback={<PageFallback />}><Companies /></Suspense>} />
          <Route path="company/:slug" element={<Suspense fallback={<PageFallback />}><CompanyPage /></Suspense>} />
          <Route path="types" element={<Suspense fallback={<PageFallback />}><Types /></Suspense>} />
          <Route path="type/:id" element={<Suspense fallback={<PageFallback />}><TypePage /></Suspense>} />
          <Route path="articles" element={<Suspense fallback={<PageFallback />}><Articles /></Suspense>} />
          <Route path="article/:id" element={<Suspense fallback={<PageFallback />}><ArticlePage /></Suspense>} />
          <Route path="pydrills" element={<Suspense fallback={<PageFallback />}><PyDrills /></Suspense>} />
          <Route path="pydrills/:section" element={<Suspense fallback={<PageFallback />}><PyDrillSection /></Suspense>} />
          <Route path="pydrills/:section/:id" element={<Suspense fallback={<PageFallback />}><PyDrillPage /></Suspense>} />
          <Route path="contribute" element={<Suspense fallback={<PageFallback />}><Contribute /></Suspense>} />
          <Route path="paths" element={<Navigate to="/articles" replace />} />
          <Route path="path/:id" element={<Navigate to="/articles" replace />} />
          <Route path="practice" element={<Navigate to="/" replace />} />
          <Route path="drill" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
