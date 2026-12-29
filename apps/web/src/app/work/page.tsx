import { WorkWithMe } from "@/components/WorkWithMe";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { title: "Work with me" };

export default function WorkPage() {
  return (
    <>
      <SiteHeader />
      <WorkWithMe />
      <SiteFooter />
    </>
  );
}
