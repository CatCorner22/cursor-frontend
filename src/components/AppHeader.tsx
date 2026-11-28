import { Link } from "@tanstack/react-router";
import { ChevronDown, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useUser } from "@/hooks/useSession";
import { hasCloudBackend } from "@/lib/runtime-config";
import { useHostedSession } from "@/components/HostedBoundary";
import { BrandLogo } from "@/components/BrandArt";
import { CommandMenu } from "@/components/CommandMenu";
import { ModuleLink } from "@/components/ModuleLink";
import { APP_MODULES, STEP_MODULES, appModule } from "@/lib/app-modules";

export function AppHeader({ children }: { children?: ReactNode }) {
  const user = useUser();
  const hosted = useHostedSession();
  return (
    <header
      className="studio-header"
      onClickCapture={(event) => {
        const summary = event.target instanceof Element ? event.target.closest("summary") : null;
        const opening = summary?.parentElement;
        if (!(opening instanceof HTMLDetailsElement) || opening.open) return;
        for (const menu of event.currentTarget.querySelectorAll<HTMLDetailsElement>(
          "details[open]",
        )) {
          if (menu !== opening) menu.open = false;
        }
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        const menu = event.target instanceof Element ? event.target.closest("details[open]") : null;
        if (menu instanceof HTMLDetailsElement) {
          menu.open = false;
          menu.querySelector("summary")?.focus();
        }
      }}
    >
      <a
        href="#main-content"
        onClick={(event) => {
          const main = document.querySelector("main");
          if (main) {
            event.preventDefault();
            main.setAttribute("tabindex", "-1");
            main.focus();
            main.scrollIntoView({ block: "start" });
          }
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-card focus:p-3"
      >
        Skip to content
      </a>
      <div className="studio-header-main">
        <Link to="/" search={{}} className="studio-logo" aria-label="Focus home">
          <BrandLogo decorative />
        </Link>
        <nav className="studio-navigation" aria-label="Main">
          <ol className="studio-steps" aria-label="Steps">
            {STEP_MODULES.filter((m) => m.id !== "saved").map((module, index) => (
              <li key={module.id}>
                <ModuleLink module={module}>
                  <span className="studio-step-number" aria-hidden="true">
                    {index + 1}
                  </span>
                  {module.label}
                </ModuleLink>
              </li>
            ))}
          </ol>
          <ModuleLink module={appModule("saved")} className="studio-saved" />
          <details className="studio-more">
            <summary>
              More <ChevronDown size={13} />
            </summary>
            <div className="studio-more-menu">
              {APP_MODULES.filter((m) => m.group === "more").map((module) => (
                <ModuleLink key={module.id} module={module} />
              ))}
            </div>
          </details>
          <details className="studio-more">
            <summary>
              Help <ChevronDown size={13} />
            </summary>
            <div className="studio-more-menu">
              {APP_MODULES.filter((m) => m.group === "help").map((module) => (
                <ModuleLink key={module.id} module={module} />
              ))}
            </div>
          </details>
          <CommandMenu />
        </nav>
        {hosted ? (
          hosted.user ? (
            <details className="studio-more">
              <summary className="studio-account">
                Your account <ChevronDown size={13} />
              </summary>
              <div className="studio-more-menu">
                <p className="max-w-64 break-words px-3 py-2 text-xs text-muted-foreground">
                  {hosted.user.email || "Signed in with ChatGPT"}
                </p>
                <Link to="/library">Your online library</Link>
                <Link to="/auth">Workspace details</Link>
                <a href="/signout-with-chatgpt" target="_top">
                  Sign out
                </a>
              </div>
            </details>
          ) : (
            <a href="/signin-with-chatgpt" target="_top" className="studio-account">
              Sign in <ArrowUpRight size={14} />
            </a>
          )
        ) : hasCloudBackend() ? (
          <Link to={user ? "/projects" : "/auth"} className="studio-account">
            {user ? "My account" : "Sign in"}
            <ArrowUpRight size={14} />
          </Link>
        ) : (
          <span
            className="studio-account"
            title="Designs are saved in this browser. Download a pack to keep a portable copy."
          >
            <span className="local-dot" />
            Local workspace
          </span>
        )}
      </div>
      {children && <div className="studio-header-tools">{children}</div>}
    </header>
  );
}
