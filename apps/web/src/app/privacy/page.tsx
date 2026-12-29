import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy · Koavo",
  description: "What Koavo sees, what it keeps, and what it drops.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10">
        <h1 className="text-3xl font-semibold sm:text-4xl">Privacy</h1>
        <p className="mt-3 text-lg text-chalk-dim">
          Koavo has to look at your work to check it. Here is exactly what happens to what it sees.
        </p>

        <h2 className="mt-10 text-xl font-semibold">Camera and screen frames are dropped</h2>
        <p className="mt-2 text-chalk-dim">
          A frame goes from your browser to our server, straight on to Sarvam to be checked, and is then
          gone. It is never written to a disk, a log or a database. The only exception is a photo you tap
          save on yourself, for the then and now picture, and you can delete that.
        </p>

        <h2 className="mt-8 text-xl font-semibold">One window, never your whole screen</h2>
        <p className="mt-2 text-chalk-dim">
          When Koavo asks to watch your screen, it asks for a single window or tab. Your browser, not
          Koavo, decides what is shared, and you pick it. While it is watching there is a mark on the
          screen and a stop button, the whole time.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Files we will not read</h2>
        <p className="mt-2 text-chalk-dim">
          If you connect a folder, Koavo reads it only to answer your question, and only the few files
          that matter. It never opens:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-chalk-dim">
          <li>any .env file, except .env.example</li>
          <li>keys and certificates, such as .pem, .key, id_rsa and id_ed25519</li>
          <li>credentials files, .aws, .ssh, .npmrc and .netrc</li>
          <li>anything your .gitignore lists</li>
          <li>.git and node_modules</li>
        </ul>
        <p className="mt-3 text-chalk-dim">
          Folder access is read only. Koavo cannot write to your files, and your browser will not let it.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Koavo cannot touch your computer</h2>
        <p className="mt-2 text-chalk-dim">
          It watches and it talks. It cannot click, type, run anything or change anything on your
          machine. Every change is made by you.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Keep private things out of view</h2>
        <p className="mt-2 text-chalk-dim">
          Point the camera at your work, not at faces, documents or anything you would not want checked.
          Share the window you are working in, not your email or your messages.
        </p>

        <h2 className="mt-8 text-xl font-semibold">As a guest, nothing leaves your browser</h2>
        <p className="mt-2 text-chalk-dim">
          Your plan, your progress and your mistakes are kept in this browser alone. We hold no copy. You
          can delete all of it from{" "}
          <Link href="/progress" className="underline underline-offset-4">
            the progress page
          </Link>
          , and it is gone for good.
        </p>

        <h2 className="mt-8 text-xl font-semibold">What is in our logs</h2>
        <p className="mt-2 text-chalk-dim">
          How long a call took, what it cost and whether it worked. Never your frames, your files, your
          questions or your key.
        </p>

        <h2 className="mt-8 text-xl font-semibold">Who else sees it</h2>
        <p className="mt-2 text-chalk-dim">
          Sarvam, because that is what does the checking, listening and speaking. Nobody else. Koavo is a
          hackathon project and is not sold to anyone.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
