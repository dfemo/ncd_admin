import Image from "next/image";
import { Wash } from "./Wash";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function AuthShell({ title, lead, children, footer }: { title: string; lead?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <main className="pb-14">
      <Wash>
        <div className="flex h-12 items-center justify-between gap-6 px-6 font-display sm:px-10">
          <p className="whitespace-nowrap italic">&ldquo;Shaping Every Race&rdquo;</p>
          <a href={SITE_URL} className="whitespace-nowrap hover:underline">Visit the website</a>
        </div>
        <a href={SITE_URL} className="mx-auto flex w-fit items-center gap-4 px-6 pb-36 pt-5 font-display text-2xl uppercase leading-[1.1] tracking-wide sm:text-3xl">
          <Image src="/crest.png" alt="" width={121} height={129} priority className="h-20 w-auto" />
          <span>New Covenant<br />District Youth</span>
        </a>
      </Wash>
      <section className="relative mx-auto -mt-28 w-[calc(100%-1.5rem)] max-w-lg rounded-[1.25rem] bg-white px-6 py-9 shadow-[0_4px_20px_rgb(84_16_31/0.18)] sm:px-10">
        <h1 className="text-4xl">{title}</h1>
        <span aria-hidden className="mt-4 block h-[3px] w-20 bg-gold" />
        {lead && <p className="mt-5 text-muted">{lead}</p>}
        <div className="mt-7">{children}</div>
        {footer && <div className="mt-7 text-center text-sm text-muted">{footer}</div>}
      </section>
    </main>
  );
}
