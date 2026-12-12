/**
 * Resolves once every face fonts.css declares has loaded, or failed. The fixtures and the reference
 * screens render after it, so a test that measures text measures Geist, never the fallback in the
 * middle of a swap (@fontsource declares font-display: swap). The faces are local files.
 */
export async function fontsLoaded(): Promise<void> {
  // The faces are known once the document's stylesheets have loaded.
  const pending = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')).filter((link) => !link.sheet);
  await Promise.all(
    pending.map(
      (link) =>
        new Promise<void>((resolve) => {
          link.addEventListener('load', () => resolve(), { once: true });
          link.addEventListener('error', () => resolve(), { once: true });
        }),
    ),
  );
  const faces: FontFace[] = [];
  document.fonts.forEach((face) => faces.push(face));
  await Promise.allSettled(faces.map((face) => face.load()));
}
