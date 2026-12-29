/**
 * A faint sketch of a web page, shown while the learner's page is still empty.
 *
 * An empty preview is a white rectangle, which looks like something has gone
 * wrong rather than like somewhere your work is about to appear. A pencil
 * sketch of a heading, some lines and a picture says what the space is for
 * without putting a single word on the page the learner has not written.
 *
 * Drawn in pencil grey on paper, not chalk white: this is the one surface in
 * Koavo that is a sheet rather than a board.
 */
export function PageSketch({ className = "" }: { readonly className?: string }) {
  return (
    <svg
      viewBox="0 0 200 150"
      fill="none"
      aria-hidden
      className={`pointer-events-none ${className}`}
    >
      <g stroke="#C7C0AE" strokeWidth={2.5} className="chalk-stroke" opacity={0.8}>
        {/* A heading. */}
        <path d="M22 26h86" strokeWidth={7} />
        {/* A paragraph. */}
        <path d="M22 48h152M22 60h138M22 72h96" />
        {/* A picture with its caption. */}
        <path d="M22 90h64v44H22z" />
        <path d="M22 134l22-20 14 12 16-16 12 10" />
        <path d="M100 96h74M100 108h60M100 120h70" />
      </g>
    </svg>
  );
}
