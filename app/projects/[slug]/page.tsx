import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClassifierDemo } from "@/components/classifier-demo";
import { projects } from "@/lib/portfolio";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return p ? { title: p.name, description: p.summary } : {};
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const [first, ...rest] = p.screenshots;
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  return (
    <main id="main" className="case" data-project={slug}>
      <header className="case-head" data-tone="light">
        <h1 data-split="hero">{p.name}</h1>
        <p data-split="">{p.summary}</p>
      </header>
      <div className="case-body" data-tone="dark">
        {first && (
          <figure className={first.height > first.width ? "case-lead tall" : "case-lead"}>
            <Image data-tilt="" src={first.src} alt={first.alt} width={first.width} height={first.height} sizes="(max-width: 1240px) 100vw, 1160px" preload />
            <figcaption>{first.caption}</figcaption>
          </figure>
        )}
        <section className="case-pair">
          <div>
            <h2 data-split="">The problem</h2>
            <p>{p.problem}</p>
          </div>
          <div>
            <h2 data-split="">{p.status === "Built" ? "What I built" : "What I'm building"}</h2>
            <p>{p.solution}</p>
          </div>
        </section>
        {slug === "complaint-management" && (
          <section aria-labelledby="try">
            <h2 id="try">Try the technique</h2>
            <ClassifierDemo />
          </section>
        )}
        <section>
          <h2 data-split="">How it fits together</h2>
          <ol className="flow" data-rise="each">
            {p.architecture.map((a) => <li key={a}>{a}</li>)}
          </ol>
        </section>
        <section className="case-pair">
          <div>
            <h2 data-split="">What it does</h2>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <div>
            <h2 data-split="">Decisions</h2>
            <dl>
              {p.decisions.map((d) => (
                <div key={d.title}>
                  <dt>{d.title}</dt>
                  <dd>{d.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        {rest.length > 0 && (
          <section>
            <h2 data-split="">More screens</h2>
            <div className="gallery">
              {rest.map((s) => (
                <figure key={s.src}>
                  <a href={s.src} target="_blank" rel="noopener noreferrer">
                    <Image data-tilt="" src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(max-width: 800px) 100vw, 50vw" />
                  </a>
                  <figcaption>{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        <section>
          <h2 data-split="">Built with</h2>
          <p>{p.stack.join(", ")}</p>
          <div className="actions">
            {p.github && <a className="button" href={p.github} target="_blank" rel="noopener noreferrer">Source code</a>}
            {p.demo && <a className="button" href={p.demo} target="_blank" rel="noopener noreferrer">Live demo</a>}
            <Link className="button" href={`/projects/${next.slug}`}>Next: {next.name}</Link>
            <Link className="button ghost" href="/#work">All work</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
