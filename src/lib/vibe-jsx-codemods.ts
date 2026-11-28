// Deterministic JSX / TSX accessibility codemods driven by a real @babel/parser AST.
// Edits are applied by exact character offsets (end -> start), so every byte the
// codemods do not touch is preserved exactly. Never evaluates the supplied code.
import { parse } from "@babel/parser";
import type {
  JSXAttribute,
  JSXElement,
  JSXOpeningElement,
  JSXSpreadAttribute,
  Node,
} from "@babel/types";

export const MAX_JSX_CODEMOD_SOURCE_LENGTH = 200_000;

export type JsxCodemodRuleId =
  | "jsx-clickable-div-to-button"
  | "jsx-button-missing-type"
  | "jsx-img-missing-alt"
  | "jsx-anchor-click-without-href";

export type JsxCodemodChange = {
  /** "fix" edits were applied to `code`; "review" items need a human decision. */
  kind: "fix" | "review";
  ruleId: JsxCodemodRuleId;
  /** 1-based line of the element's opening tag in the ORIGINAL source. */
  line: number;
  /** 1-based column of the element's opening tag in the ORIGINAL source. */
  column: number;
  element: string;
  description: string;
};

export type JsxCodemodResult = {
  code: string;
  changes: JsxCodemodChange[];
  parsed: boolean;
  error?: string;
  /** Recoverable syntax problems Babel reported while still producing a usable tree. */
  warnings?: string[];
};

type Edit = { start: number; end: number; text: string };

const NATIVE_INTERACTIVE = new Set([
  "a",
  "button",
  "input",
  "select",
  "textarea",
  "details",
  "summary",
  "label",
  "option",
]);
const INTERACTIVE_COMPONENT_RE =
  /(?:Button|Link|Input|Select|Checkbox|Switch|Radio|Toggle|Trigger|Menu|Tab|Slider|Textarea|Combobox)/;
const SKIP_KEYS = new Set([
  "loc",
  "start",
  "end",
  "range",
  "extra",
  "leadingComments",
  "trailingComments",
  "innerComments",
  "comments",
  "tokens",
  "errors",
]);

function isNode(value: unknown): value is Node {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { type?: unknown }).type === "string"
  );
}

/** Depth-first walk over every AST node, passing the JSX element ancestor chain. */
function walk(node: Node, visit: (node: Node, jsxAncestors: JSXElement[]) => void): void {
  const stack: { node: Node; ancestors: JSXElement[] }[] = [{ node, ancestors: [] }];
  while (stack.length) {
    const item = stack.pop();
    if (!item) break;
    const { node: current, ancestors } = item;
    visit(current, ancestors);
    const nextAncestors =
      current.type === "JSXElement" ? [...ancestors, current as JSXElement] : ancestors;
    const record = current as unknown as Record<string, unknown>;
    const keys = Object.keys(record).filter((k) => !SKIP_KEYS.has(k));
    // Push in reverse so siblings are visited in source order.
    for (let k = keys.length - 1; k >= 0; k--) {
      const value = record[keys[k] as string];
      if (Array.isArray(value)) {
        for (let i = value.length - 1; i >= 0; i--) {
          const child: unknown = value[i];
          if (isNode(child)) stack.push({ node: child, ancestors: nextAncestors });
        }
      } else if (isNode(value)) {
        stack.push({ node: value, ancestors: nextAncestors });
      }
    }
  }
}

function tagName(opening: JSXOpeningElement): string | null {
  const name = opening.name;
  if (name.type === "JSXIdentifier") return name.name;
  if (name.type === "JSXMemberExpression") return name.property.name;
  return null;
}

function attrName(attr: JSXAttribute | JSXSpreadAttribute): string | null {
  if (attr.type !== "JSXAttribute") return null;
  return attr.name.type === "JSXIdentifier" ? attr.name.name : null;
}

function findAttr(opening: JSXOpeningElement, name: string): JSXAttribute | undefined {
  return opening.attributes.find((a): a is JSXAttribute => attrName(a) === name);
}

function hasSpread(opening: JSXOpeningElement): boolean {
  return opening.attributes.some((a) => a.type === "JSXSpreadAttribute");
}

/** tabIndex={0} or tabIndex="0" — redundant once the element is a native button. */
function isTabIndexZero(attr: JSXAttribute): boolean {
  const value = attr.value;
  if (!value) return false;
  if (value.type === "StringLiteral") return value.value.trim() === "0";
  if (value.type === "JSXExpressionContainer") {
    const expr = value.expression;
    return (
      (expr.type === "NumericLiteral" && expr.value === 0) ||
      (expr.type === "StringLiteral" && expr.value.trim() === "0")
    );
  }
  return false;
}

/** `() => {}`, `() => null`, `() => undefined`, `undefined`, `null`, `{}` — no real behavior yet. */
function isPlaceholderHandler(attr: JSXAttribute): boolean {
  const value = attr.value;
  if (!value || value.type !== "JSXExpressionContainer") return false;
  const expr = value.expression;
  if (expr.type === "JSXEmptyExpression") return true;
  if (expr.type === "NullLiteral") return true;
  if (expr.type === "Identifier" && expr.name === "undefined") return true;
  if (expr.type === "ArrowFunctionExpression" || expr.type === "FunctionExpression") {
    const body = expr.body;
    if (body.type === "BlockStatement") return body.body.length === 0;
    if (body.type === "NullLiteral") return true;
    if (body.type === "Identifier" && body.name === "undefined") return true;
  }
  return false;
}

function hasInteractiveDescendant(element: JSXElement): boolean {
  let found = false;
  for (const child of element.children) {
    if (found) break;
    walk(child, (node) => {
      if (found || node.type !== "JSXOpeningElement") return;
      const opening = node as JSXOpeningElement;
      const name = tagName(opening);
      if (
        (name && NATIVE_INTERACTIVE.has(name)) ||
        (name && /^[A-Z]/.test(name) && INTERACTIVE_COMPONENT_RE.test(name)) ||
        findAttr(opening, "onClick") ||
        findAttr(opening, "href")
      ) {
        found = true;
      }
    });
  }
  return found;
}

function position(node: Node): { line: number; column: number } {
  return {
    line: node.loc?.start.line ?? 1,
    column: (node.loc?.start.column ?? 0) + 1,
  };
}

function applyEdits(source: string, edits: Edit[]): string {
  // End -> start; at equal starts apply the wider edit first so a zero-width
  // insertion at the same offset is not swallowed by an adjacent removal.
  const ordered = [...edits].sort((a, b) => b.start - a.start || b.end - a.end);
  let out = source;
  let floor = Number.POSITIVE_INFINITY;
  for (const edit of ordered) {
    if (edit.end > floor) continue; // overlapping edit: keep the first (later) one only
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
    floor = edit.start;
  }
  return out;
}

const TYPE_BUTTON = ' type="button"';

/**
 * Parses JSX / TSX with @babel/parser and applies accessibility codemods:
 * A) clickable `<div>` / `<span>` -> native `<button type="button">`;
 * B) `<button>` without `type` -> `type="button"` (stops accidental form submits);
 * C) report-only review items for `<img>` without `alt` and `<a onClick>` without `href`.
 * Pure, idempotent, and never throws: on parse failure the source is returned unchanged.
 */
export function applyJsxCodemods(source: string): JsxCodemodResult {
  const text = String(source ?? "");
  if (text.length > MAX_JSX_CODEMOD_SOURCE_LENGTH) {
    return {
      code: text,
      changes: [],
      parsed: false,
      error: `Source is longer than ${MAX_JSX_CODEMOD_SOURCE_LENGTH} characters.`,
    };
  }

  let ast: ReturnType<typeof parse>;
  try {
    ast = parse(text, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
      errorRecovery: true,
      ranges: true,
      allowReturnOutsideFunction: true,
      allowAwaitOutsideFunction: true,
      allowImportExportEverywhere: true,
      allowUndeclaredExports: true,
      attachComment: false,
    });
  } catch (e) {
    return {
      code: text,
      changes: [],
      parsed: false,
      error: e instanceof Error ? e.message : "Could not parse this code as JSX / TSX.",
    };
  }

  const edits: Edit[] = [];
  const changes: JsxCodemodChange[] = [];

  walk(ast.program, (node, ancestors) => {
    if (node.type !== "JSXElement") return;
    const element = node as JSXElement;
    const opening = element.openingElement;
    const name = tagName(opening);
    if (!name || opening.name.type !== "JSXIdentifier") return;
    const nameNode = opening.name;
    if (nameNode.start == null || nameNode.end == null) return;
    const { line, column } = position(opening);
    const base = { line, column, element: `<${name}>` };

    // Codemod A: clickable <div> / <span> -> <button type="button">
    if (name === "div" || name === "span") {
      const onClick = findAttr(opening, "onClick");
      if (!onClick) return;
      if (findAttr(opening, "role")) return; // author chose an explicit role; respect it
      if (hasSpread(opening)) {
        changes.push({
          ...base,
          kind: "review",
          ruleId: "jsx-clickable-div-to-button",
          description: `Clickable <${name}> spreads props, which may already set role or keyboard handling. Check it and use a <button type="button"> if it acts like a button.`,
        });
        return;
      }
      if (isPlaceholderHandler(onClick)) {
        changes.push({
          ...base,
          kind: "review",
          ruleId: "jsx-clickable-div-to-button",
          description: `Clickable <${name}> has an empty placeholder click handler. Decide whether it should be a link (<a href>) or a button, then wire up the real action.`,
        });
        return;
      }
      if (hasInteractiveDescendant(element)) {
        changes.push({
          ...base,
          kind: "review",
          ruleId: "jsx-clickable-div-to-button",
          description: `Clickable <${name}> contains links, buttons, or form fields. A button cannot hold other controls, so it was left as is. Move the click to one clear control.`,
        });
        return;
      }

      edits.push({ start: nameNode.start, end: nameNode.end, text: `button${TYPE_BUTTON}` });
      const closingName = element.closingElement?.name;
      if (closingName && closingName.start != null && closingName.end != null) {
        edits.push({ start: closingName.start, end: closingName.end, text: "button" });
      }

      let removedTabIndex = false;
      opening.attributes.forEach((attr, index) => {
        if (attr.type !== "JSXAttribute" || attrName(attr) !== "tabIndex") return;
        if (!isTabIndexZero(attr) || attr.end == null) return;
        const prev = index === 0 ? nameNode : opening.attributes[index - 1];
        if (!prev || prev.end == null) return;
        edits.push({ start: prev.end, end: attr.end, text: "" });
        removedTabIndex = true;
      });

      const extra = [
        removedTabIndex ? " Removed tabIndex={0}; buttons are focusable already." : "",
        findAttr(opening, "onKeyDown")
          ? " It also has onKeyDown: check that Enter/Space don't now fire the action twice."
          : "",
      ].join("");
      changes.push({
        ...base,
        kind: "fix",
        ruleId: "jsx-clickable-div-to-button",
        description: `Changed clickable <${name}> into <button type="button"> so it works with Tab, Enter, and Space.${extra} Buttons are inline-block; add "block w-full text-left" if it was a full-width row.`,
      });
      return;
    }

    // Codemod B: <button> without an explicit type
    if (name === "button") {
      if (findAttr(opening, "type")) return;
      if (hasSpread(opening)) {
        changes.push({
          ...base,
          kind: "review",
          ruleId: "jsx-button-missing-type",
          description:
            '<button> has no type but spreads props that may set one. Make sure it ends up with type="button" (or type="submit" if it sends a form).',
        });
        return;
      }
      const insideForm = ancestors.some((a) => {
        const n = tagName(a.openingElement);
        return n === "form" || n === "Form";
      });
      if (insideForm) {
        changes.push({
          ...base,
          kind: "review",
          ruleId: "jsx-button-missing-type",
          description:
            '<button> inside a form has no type, so it submits the form. Add type="submit" if that is intended, otherwise type="button".',
        });
        return;
      }
      edits.push({ start: nameNode.end, end: nameNode.end, text: TYPE_BUTTON });
      changes.push({
        ...base,
        kind: "fix",
        ruleId: "jsx-button-missing-type",
        description:
          'Added type="button" so this button never submits a surrounding form by accident.',
      });
      return;
    }

    // Codemod C (report-only)
    if (name === "img" && !findAttr(opening, "alt") && !hasSpread(opening)) {
      changes.push({
        ...base,
        kind: "review",
        ruleId: "jsx-img-missing-alt",
        description:
          'Image has no alt text. Describe what it shows, or use alt="" if it is purely decorative.',
      });
      return;
    }
    if (
      name === "a" &&
      findAttr(opening, "onClick") &&
      !findAttr(opening, "href") &&
      !hasSpread(opening)
    ) {
      changes.push({
        ...base,
        kind: "review",
        ruleId: "jsx-anchor-click-without-href",
        description:
          'Link has a click handler but no href, so keyboards and screen readers skip it. Give it a real href, or make it a <button type="button">.',
      });
    }
  });

  const warnings = (ast.errors ?? []).map((e) =>
    e instanceof Error ? e.message : String((e as { message?: unknown }).message ?? e),
  );

  return {
    code: edits.length ? applyEdits(text, edits) : text,
    changes,
    parsed: true,
    ...(warnings.length ? { warnings } : {}),
  };
}
