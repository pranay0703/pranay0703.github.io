import Image from "next/image";
import harris from "./harris-mark.png";
import Link from "next/link";
import { hackathon, resumeEducation, resumeExperience, resumePublications, resumeTechnicalSkills } from "@/data/resume";
import { siteConfig } from "@/data/site";

export function About({ standalone }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="about">
      <div className="section-title" id="resume"><Title>About</Title></div>
      <div className="bio">
        <div id="experience" role="group" aria-label="Experience">
          {resumeExperience.map(item => (
            <article className="position" key={item.role}>
              <Image src={harris} alt="" width={44} height={44} />
              <div>
                <h3>{item.role}</h3>
                <p>{item.organization}</p>
                <p>{item.location}</p>
                <small>{item.dates}</small>
              </div>
            </article>
          ))}
        </div>
        <div id="research">
          {resumePublications.map(p => (
            <a className="paper" key={p.href} href={p.href}>
              <h3>{p.title}</h3>
              <small>{p.venue} · {p.year}</small>
            </a>
          ))}
          <p>{standalone
            ? <Link href="/#paradox">{hackathon.title}</Link>
            : <a href="#paradox">{hackathon.title}</a>} won the Big Think × World Labs hackathon.</p>
        </div>
      </div>
      <details className="background" open={standalone}>
        <summary>Education &amp; skills</summary>
        <div className="bio">
          <div id="education">
            {resumeEducation.map(item => (
              <article key={item.institution}>
                <h3>{item.institution}</h3>
                <p>{item.degree}</p>
                <small>{item.dates} · {item.location}</small>
              </article>
            ))}
          </div>
          <dl id="skills">
            {resumeTechnicalSkills.map(item => (
              <div key={item.category}>
                <dt>{item.category}</dt><dd>{item.details}</dd>
              </div>
            ))}
          </dl>
        </div>
      </details>
    </section>
  );
}

export function Contact({ standalone }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="contact">
      <div className="section-title"><Title>Contact</Title></div>
      <div className="reach">
        <p>{siteConfig.availability}</p>
        <div>
          {siteConfig.links.map(({ href, label, note }) => (
            <a href={href} key={label}>{label === "Email" || label === "Phone" ? note : label}</a>
          ))}
        </div>
      </div>
    </section>
  );
}
