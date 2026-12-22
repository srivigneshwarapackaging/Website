/**
 * Route-transition wipe. `template.tsx` remounts on every navigation, so this
 * plays a charcoal panel sweeping away to reveal the incoming page.
 *
 * CSS only, on purpose: the panel is in the server's HTML, so it must clear
 * itself without waiting for JavaScript, and reduced motion must hide it from
 * the first paint. Choosing in React left it covering the page for good.
 *
 * Children have no transform wrapper: a transformed ancestor would break
 * `position: fixed` for the header and overlays.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div aria-hidden className="route-wipe" />
      {children}
    </>
  );
}
