import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ReverieLook } from "@/components/BrandArt";
import { APP_MODULES, homeSearch, type AppModule } from "@/lib/app-modules";

const GROUPS: { id: AppModule["group"]; heading: string }[] = [
  { id: "steps", heading: "Steps" },
  { id: "more", heading: "More tools" },
  { id: "help", heading: "Help" },
];

/** True for Cmd+K on Apple keyboards and Ctrl+K elsewhere. */
export function isJumpShortcut(
  event: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">,
) {
  return (
    event.key.toLowerCase() === "k" &&
    (event.metaKey || event.ctrlKey) &&
    !event.altKey &&
    !event.shiftKey
  );
}

/**
 * "Jump to…" menu. Type a few letters of what you want to do and press Enter.
 * The navigation hook lives in the dialog body so the header stays usable in
 * places that render it without a router.
 */
export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const [shortcut, setShortcut] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setShortcut("⌘K");
  }, []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!isJumpShortcut(event)) return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button
        type="button"
        className="studio-jump"
        onClick={() => setOpen(true)}
        aria-label="Jump to a screen"
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Search size={14} aria-hidden="true" />
        <span>Jump to…</span>
        <kbd aria-hidden="true">{shortcut}</kbd>
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="studio-jump-dialog overflow-hidden p-0">
          {open && <JumpList onDone={() => setOpen(false)} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function JumpList({ onDone }: { onDone: () => void }) {
  const navigate = useNavigate();
  const go = (module: AppModule) => {
    onDone();
    if (module.to === "/") {
      void navigate({
        to: "/",
        search: homeSearch(module),
      });
    } else {
      void navigate({ to: module.to });
    }
  };
  return (
    <>
      <div className="studio-jump-heading">
        <ReverieLook look="face" size={44} eager />
        <div>
          <DialogTitle className="text-base">Where would you like to go?</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Type what you want to do, then press Enter.
          </DialogDescription>
        </div>
      </div>
      <Command label="Jump to a part of Focus">
        <CommandInput placeholder="Try “colors”, “download”, or “fix code”" />
        <CommandList className="max-h-[min(60vh,420px)]">
          <CommandEmpty>Nothing matches. Try a simpler word, like “check”.</CommandEmpty>
          {GROUPS.map((group) => (
            <CommandGroup key={group.id} heading={group.heading}>
              {APP_MODULES.filter((m) => m.group === group.id).map((module) => (
                <CommandItem
                  key={module.id}
                  value={module.label}
                  keywords={[module.hint, ...(module.keywords ?? [])]}
                  onSelect={() => go(module)}
                  className="min-h-11"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="font-medium">{module.label}</span>
                    <span className="truncate text-xs opacity-80">{module.hint}</span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </>
  );
}
