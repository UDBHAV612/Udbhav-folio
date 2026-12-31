import Link from "next/link";
import { ClassifierDemo } from "@/components/classifier-demo";
import { CopyEmail } from "@/components/copy-email";
import { World } from "@/components/world";
import { portfolio as p, projects } from "@/lib/portfolio";
import { work, type Work } from "@/lib/work";

const finance = projects.find((x) => x.slug === "personal-finance")!;

function Details({ item }: { item: Work }) {
  const project = projects.find((x) => x.slug === item.slug)!;
  return (
    <>
      <h2 data-split="">{item.title}</h2>
      <p data-split="">{item.text}</p>
      <p className="status" data-rise="">{item.status}</p>
      <div className="actions" data-rise="each">
        <Link className="button" href={`/projects/${item.slug}`}>Read the case study</Link>
        {project.github && (
          <a className="button ghost" href={project.github} target="_blank" rel="noopener noreferrer">View the code</a>
        )}
      </div>
    </>
  );
}

/** Pre-rendered still, shown only when the live 3D scene can't run. */
function Still({ scene, alt, eager }: { scene: string; alt: string; eager?: boolean }) {
  const base = scene === "adstudio" ? "hero" : scene;
  const end = scene === "hero" ? "-start" : scene === "adstudio" ? "-end" : "";
  return (
    <picture className="still">
      <source media="(max-aspect-ratio: 4/5)" srcSet={`/renders/${base}-m${end}.webp`} />
      <img src={`/renders/${base}-d${end}.webp`} alt={alt} loading="lazy" decoding="async" fetchPriority={eager ? "high" : undefined} />
    </picture>
  );
}

export default function Home() {
  return (
    <main id="main">
      <World />

      <section className="hero" data-world="hero" data-tone="dark">
        <Still scene="hero" alt="" eager />
        <h1 data-split="hero">{p.headline}</h1>
        <div className="hero-side" data-rise="each">
          <p>{p.intro}</p>
          <div className="actions">
            <a className="button" href="#work">See the work</a>
            <a className="button ghost" href={p.resume} download>Download resume</a>
          </div>
        </div>
      </section>

      {work.map((item, i) => (
        <section key={item.slug} id={i ? undefined : "work"} className={`act act-${item.side}`} data-world={item.scene} data-tone={item.tone}>
          <div className="act-stage">
            {item.scene !== "classifier" && <Still scene={item.scene} alt={item.alt} />}
            <div className="act-text">
              <Details item={item} />
              {item.scene === "classifier" && <ClassifierDemo />}
            </div>
          </div>
        </section>
      ))}

      <section className="record" id="experience" data-cover="" data-tone="dark">
        <h2 data-split="">Experience</h2>
        <div className="record-body">
          {p.experience.map((e) => (
            <article key={e.organization} data-rise="each">
              <h3>{e.role}, {e.organization}</h3>
              <p className="muted">{e.duration}</p>
              <p className="lead">{e.description}</p>
              <ul>{e.contributions.map((c) => <li key={c}>{c}</li>)}</ul>
            </article>
          ))}
          {p.education.map((e) => (
            <article key={e.institution} data-rise="each">
              <h3>{e.degree}</h3>
              <p className="muted">{e.period}</p>
              <p>{e.institution}, {e.result}</p>
            </article>
          ))}
        </div>

        <h2 data-split="">Skills</h2>
        <dl className="record-body skills">
          {p.skills.map((s) => (
            <div key={s.category} data-rise="">
              <dt>{s.category}</dt>
              <dd>{s.items.join(", ")}</dd>
            </div>
          ))}
        </dl>

        <h2 data-split="">Also</h2>
        <div className="record-body">
          <article>
            <h3><Link className="textlink" href={`/projects/${finance.slug}`}>{finance.name}</Link></h3>
            <p>{finance.summary}</p>
          </article>
          {p.certifications.map((c) => (
            <article key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.issuer}, {c.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="contact" id="contact" data-world="contact" data-tone="light">
        <h2 data-split="">Let&apos;s build something useful.</h2>
        <p>I&apos;m looking for software engineering roles, and I&apos;m happy to talk about AI product work.</p>
        <a className="email" href={`mailto:${p.email}`}>{p.email}</a>
        <div className="actions">
          <CopyEmail email={p.email} />
          <a className="button ghost" href={p.socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          {p.socials.github && (
            <a className="button ghost" href={p.socials.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          )}
          <a className="button ghost" href={p.resume} download>Resume</a>
        </div>
      </section>
    </main>
  );
}
