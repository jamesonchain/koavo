/**
 * What makes chalk look like chalk, defined once for the whole site.
 *
 * A chalk line is not a vector stroke. Its edge is ragged where the stick
 * caught the board, its weight changes with the pressure of the hand, and it
 * leaves dust. Two cheap filters do nearly all of it: a little turbulence
 * pushed through a displacement map roughens the edge, and a second, coarser
 * one eats small holes out of the middle so the line looks dragged rather
 * than printed.
 *
 * The rough filter is the expensive one, so the dust and the roughness are
 * separate: a phone uses the plain one and still gets the uneven weight and
 * the soft ends, which is most of the look.
 */
export function ChalkDefs() {
  return (
    <svg aria-hidden className="pointer-events-none absolute h-0 w-0 overflow-hidden" focusable="false">
      <defs>
        <filter id="chalk-rough" x="-12%" y="-40%" width="124%" height="180%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={7} result="grain" />
          <feDisplacementMap in="SourceGraphic" in2="grain" scale={2.4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="chalk-dusty" x="-14%" y="-45%" width="128%" height="190%">
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={3} result="grain" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="grain"
            scale={3.4}
            xChannelSelector="R"
            yChannelSelector="G"
            result="rough"
          />
          {/* Holes where the board showed through, the way a dry stick skips. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves={1} seed={11} result="skips" />
          <feColorMatrix
            in="skips"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 -0.18"
            result="holes"
          />
          <feComposite in="rough" in2="holes" operator="out" />
        </filter>
      </defs>
    </svg>
  );
}
