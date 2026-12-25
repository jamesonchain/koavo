import { lessons } from "@/lib/lessons";
import { CaptureStudio } from "@/components/CaptureStudio";

export const metadata = { title: "Capture studio" };

export default function CapturePage() {
  return <CaptureStudio lessons={lessons} />;
}
