import Link from "next/link";
import { resumeEducation, resumeExperience, resumePublications, resumeTechnicalSkills, hackathon } from "@/data/resume";
import { siteConfig } from "@/data/site";
import { Entry, Index } from "@/components/sections/catalog";

export const metadata = { title: "Résumé", description: "Experience, education, skills and publications." };

export default function AboutPage() {
  return (
    <Index title="Résumé" intro={<>{siteConfig.name} · {siteConfig.location} · <Link href="/contact/">Contact</Link></>}
      sections={[
        { id: "experience", name: "Experience" },
        { id: "education", name: "Education" },
        { id: "skills", name: "Technical skills" },
        { id: "research", name: "Research & awards" },
      ]}>
      <section id="experience">
        <h2>Experience</h2>
        {resumeExperience.map(item => (
          <Entry key={item.role} title={item.role} meta={`${item.organization} · ${item.employmentType} · ${item.dates}`} summary={item.bullets.join(" ")} />
        ))}
        <p className="aside-note"><Link href="/projects/">Projects</Link> · <Link href="/open-source/">Open source contributions</Link></p>
      </section>
      <section id="education">
        <h2>Education</h2>
        {resumeEducation.map(item => (
          <Entry key={item.institution} title={item.institution} meta={`${item.location} · ${item.dates}`} summary={item.degree} />
        ))}
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        {resumeTechnicalSkills.map(item => <Entry key={item.category} title={item.category} summary={item.details} />)}
      </section>
      <section id="research">
        <h2>Research & awards</h2>
        {resumePublications.map(p => <Entry key={p.href} title={p.venue + " · " + p.year} summary={p.title} href={p.href} />)}
        <Entry title={hackathon.title} meta={hackathon.award} summary={hackathon.summary} />
      </section>
    </Index>
  );
}
