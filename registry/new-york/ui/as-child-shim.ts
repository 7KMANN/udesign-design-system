import * as React from "react"

// The temporary asChild shim (wave 5 slice 1, W5-04; D-109, Δ-220 proposed). v5.0.0 replaces asChild
// with render (Base UI's useRender): render={<a href="/x" />}, or a function,
// render={(props) => <Link {...props} />}, and the part's own children become the rendered
// element's children. Until slice 5 runs the codemod over this repository, every part that took
// asChild in v4 still accepts it through this function, so the showcase, the examples and the
// parallel slices keep compiling. Slice 5 deletes this file: v5.0.0 ships with no asChild (Kaleb:
// "Remove it; the codemod converts (Recommended)").

export interface AsChildProp {
  /**
   * @deprecated v5.0.0 removes asChild: pass render, or run scripts/codemod-v5.mjs. Until then
   * asChild plus one element child renders as render plus that child's children.
   */
  asChild?: boolean
}

type WithChildren = { asChild?: boolean; children?: React.ReactNode; render?: unknown }

/**
 * asChild plus one element child becomes render (the child with no children of its own) plus the
 * child's children. Anything else, asChild with no element child included, drops asChild and passes
 * the props through unchanged. No warning: the codemod reports each call site.
 */
export function asChildToRender<P extends WithChildren>(props: P): Omit<P, "asChild"> {
  const { asChild, ...rest } = props
  const child = props.children
  if (!asChild || !React.isValidElement<{ children?: React.ReactNode }>(child)) return rest
  const { children, ...own } = child.props
  // React 19 keeps the child's ref in its props, so it rides along; the part merges it with its own.
  const config: Record<string, unknown> = child.key == null ? own : { ...own, key: child.key }
  const render = React.createElement(child.type as React.ElementType, config)
  return { ...rest, render, children } as Omit<P, "asChild">
}
