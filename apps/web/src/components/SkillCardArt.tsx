import { ChalkDoodle, type ChalkDoodleKind } from "@/components/chalk/ChalkDoodle";
import type { Source } from "@/lib/skills";

/**
 * The drawing and the colour that go with a way of watching, in one place.
 *
 * Code is yellow, screen is sky blue, camera is pink and voice is chalk white,
 * everywhere on the site. The colour is never the only difference: each one
 * has its own drawing too, so it still reads for anybody who cannot tell them
 * apart.
 */
const art: Record<Source, { doodle: ChalkDoodleKind; colour: string; label: string }> = {
  code: { doodle: "code", colour: "#F5CF6B", label: "Code" },
  screen: { doodle: "screen", colour: "#8CC6EC", label: "Screen" },
  camera: { doodle: "camera", colour: "#F2A3BD", label: "Camera" },
  voice: { doodle: "voice", colour: "#F3EFE3", label: "Voice" },
};

export function sourceArt(source: Source) {
  return art[source];
}

export function SourceBadge({ source, onPaper = false }: { readonly source: Source; readonly onPaper?: boolean }) {
  const { doodle, colour, label } = art[source];
  return (
    <span className="flex items-center gap-2">
      {/* On white paper the pale chalk colours vanish, so the drawing there is
          ink and the colour does its work on the board instead. */}
      <ChalkDoodle kind={doodle} colour={onPaper ? "#4A443C" : colour} className="h-5 w-5 shrink-0" />
      <span
        className={`text-xs font-bold uppercase tracking-[0.18em] ${onPaper ? "text-ink-soft" : ""}`}
        style={onPaper ? undefined : { color: colour }}
      >
        {label}
      </span>
    </span>
  );
}
