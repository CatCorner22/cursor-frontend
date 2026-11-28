import { createFileRoute } from "@tanstack/react-router";
import { QualityWorkbench } from "@/components/QualityWorkbench";

export const Route = createFileRoute("/quality")({
  head: () => ({
    meta: [
      { title: "Check — measure your page with Focus" },
      {
        name: "description",
        content:
          "Check your page markup locally, get a precise repair list, and see what still needs a person or a real browser.",
      },
    ],
  }),
  component: QualityWorkbench,
});
