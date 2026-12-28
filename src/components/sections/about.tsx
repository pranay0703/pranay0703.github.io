import Image from "next/image";
import harris from "./harris-mark.png";
import Link from "next/link";
import { hackathon, resumeEducation, resumeExperience, resumePublications, resumeTechnicalSkills } from "@/data/resume";
import { siteConfig } from "@/data/site";

export function About({ standalone }: { standalone?: boolean }) {
  const Title = standalone ? "h1" : "h2";
  return (
    <section className="chapter" id="about">
      <div className="section-title" id="resume">
        <Title>About</Title>
      </div>
      <div className="profile">
        <div id="experience">
          {resumeExperience.map(item => (
            <article className="position" key={item.role}>
              <Image src={harris} alt="" width={44} height={44} />
              <div>
                <h3>{item.role}</h3>
                <p>{item.organization}</p>
                <small>{item.location}<br />{item.dates}</small>
              </div>
            </article>
          ))}
        </div>
        <div id="research">
          {resumePublications.map(p => (
            <article key={p.href}>
              <h3>Published research</h3>
              <a className="paper" href={p.href} title={p.title}>Can LLMs reduce bias in technical interviews?</a>
              <small>{p.venue} · {p.year}</small>
            </article>
          ))}
        </div>
        <article id="award">
          <h3>Hackathon winner</h3>
          <p>{standalone
            ? <Link href="/#paradox">{hackathon.title}</Link>
            : <a href="#paradox">{hackathon.title}</a>} is a 3D puzzle where distance changes how fast time passes.</p>
          <small>Big Think × World Labs</small>
        </article>
      </div>
      <details className="background" open={standalone}>
        <summary>
          Education &amp; skills
          <span>MS in Data Science · University of Maryland</span>
        </summary>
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
        <div>
          {siteConfig.links.map(({ href, label, note }) => (
            <a href={href} key={label}>{label === "Email" || label === "Phone" ? note : label}</a>
          ))}
        </div>
      </div>
    </section>
  );
}
