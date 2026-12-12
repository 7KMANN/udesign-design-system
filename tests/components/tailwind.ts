import { compile, optimize } from "@tailwindcss/node"

// jsdom applies no Tailwind, so a class that hides something from assistive technology
// (`invisible`, `hidden`) hides nothing there, and an accessible-name assertion passes
// whatever the component does. This compiles the utilities a rendered tree uses, with the
// Tailwind the showcase builds with (4, as the products), so jsdom computes the styles a browser
// would. Tailwind's theme is written into each utility, and its own optimizer flattens the nested
// variants, which jsdom cannot read.
export async function applyTailwind(root: Element): Promise<() => void> {
  const candidates = new Set<string>()
  for (const element of [root, ...root.querySelectorAll("[class]")]) {
    for (const name of (element.getAttribute("class") ?? "").split(/\s+/)) if (name) candidates.add(name)
  }
  const compiler = await compile('@import "tailwindcss/theme.css" theme(inline reference);\n@tailwind utilities;', { base: process.cwd(), onDependency: () => {} })
  const { code } = optimize(compiler.build([...candidates]))
  const style = document.createElement("style")
  style.textContent = code
  document.head.appendChild(style)
  return () => style.remove()
}
