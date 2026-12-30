import { createElement, Fragment, type ReactNode } from "react";

import { Link } from "./Link";

type Node = {
  type: string;
  value?: string;
  bold?: boolean;
  italic?: boolean;
  level?: number;
  listType?: "ordered" | "unordered";
  url?: string;
  children?: Node[];
};

function render(node: Node, key: number): ReactNode {
  const children = node.children?.map(render);
  switch (node.type) {
    case "text": {
      const words = node.italic ? <em>{node.value}</em> : node.value;
      return <Fragment key={key}>{node.bold ? <strong>{words}</strong> : words}</Fragment>;
    }
    case "heading":
      // The page already has its own h1 and h2.
      return createElement(`h${Math.min(6, Math.max(3, node.level ?? 3))}`, { key }, children);
    case "list":
      return createElement(node.listType === "ordered" ? "ol" : "ul", { key }, children);
    case "list-item":
      return <li key={key}>{children}</li>;
    case "link":
      return (
        <Link key={key} to={node.url ?? "/"}>
          {children}
        </Link>
      );
    case "paragraph":
      return <p key={key}>{children}</p>;
    default:
      return <Fragment key={key}>{children}</Fragment>;
  }
}

/** Text written in Shopify's rich text field. */
export function RichText({ value }: { value: string }) {
  let root: Node;
  try {
    root = JSON.parse(value) as Node;
  } catch {
    return <p>{value}</p>;
  }
  return <div className="richtext">{render(root, 0)}</div>;
}
