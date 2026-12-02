import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./header";
import { Footer } from "./sections";

// A new page starts at the top; a link to a section ("/#download") scrolls to it.
function useScrollOnNavigate() {
  const { pathname, hash } = useLocation();
  const previous = useRef(pathname);

  useEffect(() => {
    const changedPage = previous.current !== pathname;
    previous.current = pathname;
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ behavior: changedPage ? "instant" : "smooth" });
        return;
      }
    }
    if (changedPage) window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
}

export function Layout() {
  useScrollOnNavigate();
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-strong px-3 py-2 text-ground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="min-h-[70vh]">
        <Suspense fallback={<div className="h-[70vh]" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
