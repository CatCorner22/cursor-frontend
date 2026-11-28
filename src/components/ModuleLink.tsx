import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { homeSearch, type AppModule } from "@/lib/app-modules";

const active = { "aria-current": "page" as const };

/**
 * A link to one module. Home-route modules (Plan, Design, Refine) differ only
 * by search, so each requires an exact path and search match; otherwise Plan
 * would also look current while you are designing.
 */
export function ModuleLink({
  module,
  children,
  className,
  onClick,
}: {
  module: AppModule;
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const content = children ?? module.label;
  if (module.to === "/") {
    return (
      <Link
        to="/"
        search={homeSearch(module)}
        activeOptions={{ exact: true, includeSearch: true }}
        activeProps={active}
        className={className}
        onClick={onClick}
      >
        {content}
      </Link>
    );
  }
  return (
    <Link to={module.to} activeProps={active} className={className} onClick={onClick}>
      {content}
    </Link>
  );
}
