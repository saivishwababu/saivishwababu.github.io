"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowDownRight, ArrowUpRight, Check, Download, Github, Linkedin, Menu, MoveUp, X } from "lucide-react";
import { asset, certifications, education, experience, featuredProjects, moreProjects, person, skills, type Project } from "@/data/portfolio";
import { MobileProjectVisual, ProjectVisual } from "@/components/ProjectVisual";
import { LiquidSculpture } from "@/components/LiquidSculpture";
import { useHeroParallax } from "@/components/useHeroParallax";

const navigation = [
  ["#top", "Home"], ["#about", "About"], ["#projects", "Projects"],
  ["#skills", "Skills"], ["#experience", "Experience"], ["#education", "Education"], ["#contact", "Contact"],
] as const;
const filters = ["All work", "Research", "AI systems", "Computer vision"] as const;

function BrandMark() {
  return <svg className="brand-mark" viewBox="0 0 42 42" aria-hidden="true">
    <path d="M8 11h23l-6 7H6l-3 4h25l7-9H13l3-4H9zM14 24h23l-6 7H12l-4 5h24l8-10H19l3-4h-7z" fill="currentColor"/>
    <path d="M32 5h8l-5 6h-8z" fill="var(--mint)"/>
  </svg>;
}

function ExternalLink({ href, children, className = "" }: { href: string; children: React.ReactNode; className?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const pending = useRef(false);
  const timer = useRef<number | undefined>(undefined);

  const updateActive = useCallback(() => {
    const threshold = (headerRef.current?.offsetHeight ?? 75) + 32;
    let current: string = "#top";
    for (const [href] of navigation) {
      const section = document.querySelector(href);
      if (section && section.getBoundingClientRect().top <= threshold) current = href;
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 && window.scrollY > 0) current = "#contact";
    setActive(current);
  }, []);

  const finishNavigation = useCallback(() => {
    pending.current = false;
    updateActive();
  }, [updateActive]);

  const beginNavigation = useCallback((href: string) => {
    setOpen(false);
    if (!navigation.some(([id]) => id === href)) return;
    setActive(href);
    pending.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(finishNavigation, 1200);
  }, [finishNavigation]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (pending.current) {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(finishNavigation, 180);
      } else if (!frame) {
        frame = window.requestAnimationFrame(() => { frame = 0; updateActive(); });
      }
    };
    const onHash = () => beginNavigation(window.location.hash || "#top");
    const interrupt = () => {
      if (pending.current) {
        window.clearTimeout(timer.current);
        finishNavigation();
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (headerRef.current?.querySelector(".is-open")) {
          setOpen(false);
          toggleRef.current?.focus();
        }
      }
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) interrupt();
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 851px)");
    const onResize = () => { if (desktop.matches) setOpen(false); if (!pending.current) updateActive(); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("wheel", interrupt, { passive: true });
    window.addEventListener("touchstart", interrupt, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    desktop.addEventListener("change", onResize);
    if (window.location.hash) onHash(); else updateActive();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("touchstart", interrupt);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      desktop.removeEventListener("change", onResize);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
    };
  }, [beginNavigation, finishNavigation, updateActive]);

  return <header ref={headerRef} className="site-header">
    <div className="nav-shell">
      <a className="brand" href="#top" onClick={() => beginNavigation("#top")} aria-label="Sai Vishwa Babu, home">
        <BrandMark/><span>Sai Vishwa Babu</span>
      </a>
      <nav id="site-navigation" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main navigation">
        {navigation.map(([href, label]) => <a key={href} href={href} onClick={() => beginNavigation(href)}
          aria-current={active === href ? "location" : undefined}>{label}</a>)}
      </nav>
      <div className="nav-actions">
        <a className="nav-cv" href={asset(person.cv)} download aria-label="Download CV"><Download size={15}/> <span>CV</span></a>
        <button ref={toggleRef} className="menu-toggle" type="button" aria-controls="site-navigation"
          aria-expanded={open} aria-label={open ? "Close navigation" : "Open navigation"} onClick={() => setOpen(value => !value)}>
          {open ? <X size={21}/> : <Menu size={21}/>}
        </button>
      </div>
    </div>
  </header>;
}

function SectionLabel({ number, children }: { number: string; children: React.ReactNode }) {
  return <div className="section-label"><span>{number}</span><i/>{children}</div>;
}

function Hero() {
  const { heroRef, pointer } = useHeroParallax();
  return <section ref={heroRef} className="hero" id="top">
    <div className="hero-field" aria-hidden="true"/>
    <div className="hero-cursor-glow" aria-hidden="true"/>
    <div className="hero-inner frame">
      <div className="hero-content">
        <div className="hero-eyebrow"><span className="signal-dot"/> AI ENGINEERING / DATA SCIENCE</div>
        <h1>Sai Vishwa<br/>Babu<span>.</span></h1>
        <div className="hero-intro">
          <h2>Building practical AI systems.</h2>
          <p>AI engineer and Data Science &amp; AI master’s student at Saarland University. I build across RAG, agents and computer vision.</p>
        </div>
        <div className="hero-links">
          <a className="pill pill-mint" href="#projects">View projects <ArrowDownRight size={18}/></a>
          <a className="pill pill-outline" href="#contact">Get in touch <ArrowUpRight size={17}/></a>
        </div>
        <div className="social-links">
          <ExternalLink href={person.github}><Github size={16}/> GitHub <ArrowUpRight size={13}/></ExternalLink>
          <ExternalLink href={person.linkedin}><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></ExternalLink>
        </div>
      </div>
      <figure className="hero-art" aria-hidden="true">
        <div className="hero-art-canvas">
          <span className="art-coordinate">LIQUID STUDY / 01</span>
          <LiquidSculpture pointer={pointer}/>
        </div>
        <figcaption><span>FIG. 01 / LIQUID SCULPTURE</span><span>GENERATIVE FORM</span></figcaption>
      </figure>
      <div className="hero-rail"><span><i/> Open to AI/ML roles and research in Germany</span>
        <a className="hero-scroll" href="#about">Scroll to explore <ArrowDown size={15}/></a></div>
    </div>
  </section>;
}

function About() {
  return <section className="about-section editorial-section" id="about">
    <div className="frame section-pad">
      <SectionLabel number="01">About</SectionLabel>
      <div className="about-layout reveal">
        <div className="about-copy">
          <h2 className="display-heading">An engineer’s<br/><em>approach to AI.</em></h2>
          <p className="lead-copy">Hi, I’m Sai. I’m pursuing an M.Sc. in Data Science and Artificial Intelligence at Saarland University in Germany.</p>
          <p>I build and evaluate AI applications, from local retrieval systems to multi-agent workflows and computer vision experiments. I like working through the whole problem: framing the task, testing an approach and checking the result.</p>
          <div className="about-principles">
            <span><b>01</b> Solve the right problem</span>
            <span><b>02</b> Keep evidence visible</span>
            <span><b>03</b> Check the result</span>
          </div>
        </div>
        <figure className="portrait-frame">
          <div className="portrait-image"><img src={asset("/portrait-placeholder.svg")} alt="Abstract portrait placeholder for Sai Vishwa Babu" width="480" height="560" loading="lazy"/></div>
          <figcaption><span>PORTRAIT / PLACEHOLDER</span><span>01</span></figcaption>
        </figure>
      </div>
    </div>
  </section>;
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const details: [string, string][] = [
    ["Problem", project.problem], ["Approach", project.approach],
    ["Implementation", project.implementation ?? project.stack.join(", ")],
    ...(project.result ? [["Results", project.result] as [string, string]] : []),
    ...(project.limitations ? [["Limitations", project.limitations] as [string, string]] : []),
  ];
  return <article className={"case-card case-" + project.visual}>
    <div className="case-art">
      <div className="case-art-label"><span>FIG. {String(index + 1).padStart(2, "0")}</span><span>{project.kind}</span></div>
      <ProjectVisual kind={project.visual}/>
      <MobileProjectVisual kind={project.visual}/>
    </div>
    <div className="case-content">
      <div className="case-meta"><span>{project.kind}</span><span>{String(index + 1).padStart(2, "0")} / 11</span></div>
      <h3>{project.title}</h3>
      <p className="case-summary">{project.summary}</p>
      {(project.metric || project.metrics) && <div className="case-metric">
        {project.metrics ? <div className="metric-list">{project.metrics.map(m => <span key={m.label}><strong>{m.value}</strong><small>{m.label}</small></span>)}</div> : <strong>{project.metric}</strong>}
        {project.metricLabel && <small>{project.metricLabel}</small>}
      </div>}
      <p className="case-stack">{project.stack.join(" · ")}</p>
      <details className="case-details">
        <summary>Case study <ArrowDown size={15}/></summary>
        <div className="detail-grid">{details.map(([label, text]) => <div key={label}><h4>{label}</h4><p>{text}</p></div>)}</div>
      </details>
      <div className="case-links">
        <ExternalLink href={project.href}><Github size={15}/> Repository <ArrowUpRight size={14}/></ExternalLink>
        {project.demo && <ExternalLink href={project.demo}>{project.demoLabel ?? "Live demo"} <ArrowUpRight size={14}/></ExternalLink>}
      </div>
    </div>
  </article>;
}

function ProjectIndexItem({ project, index }: { project: Project; index: number }) {
  return <article className="index-item">
    <details>
      <summary><span className="index-number">{String(index + 1).padStart(2, "0")}</span>
        <span className="index-title">{project.title}</span><span className="index-kind">{project.kind}</span><ArrowDown size={16}/>
      </summary>
      <div className="index-detail"><p>{project.summary}</p><p>{project.approach}</p>
        <p className="index-stack">{project.stack.join(" · ")}</p></div>
    </details>
    <a className="index-repo" href={project.href} target="_blank" rel="noreferrer" aria-label={"Repository for " + project.title}>
      <Github size={16}/><span>GitHub</span><ArrowUpRight size={14}/>
    </a>
  </article>;
}

function Projects() {
  const [filter, setFilter] = useState<string>("All work");
  const filtered = useMemo(() => filter === "All work" ? featuredProjects : featuredProjects.filter(p => p.category === filter), [filter]);
  return <section className="projects-section" id="projects">
    <div className="frame section-pad">
      <SectionLabel number="02">Selected work</SectionLabel>
      <div className="section-title-row reveal"><h2 className="display-heading">Selected <em>projects.</em></h2>
        <p>Applied systems and research, from the first question to the evaluation.</p></div>
      <div className="filters" role="group" aria-label="Filter featured projects">
        {filters.map(f => <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
          {f} <span>{f === "All work" ? featuredProjects.length : featuredProjects.filter(p => p.category === f).length}</span>
        </button>)}
      </div>
      <div className="case-grid" aria-live="polite">
        {filtered.map(p => <ProjectCard key={p.id} project={p} index={featuredProjects.indexOf(p)}/>)}
      </div>
      <div className="more-heading reveal"><h3>More applied ML</h3><p>Additional projects</p></div>
      <div className="project-index">
        {moreProjects.map((p, i) => <ProjectIndexItem key={p.id} project={p} index={i}/>)}
      </div>
    </div>
  </section>;
}

function Skills() {
  return <section className="skills-section editorial-section" id="skills">
    <div className="frame section-pad">
      <SectionLabel number="03">Toolkit</SectionLabel>
      <div className="section-title-row reveal"><h2 className="display-heading">Technical <em>skills.</em></h2>
        <p>Tools and methods used across my projects.</p></div>
      <div className="skills-list">
        {skills.map(group => <article className="skill-row reveal" key={group.title}>
          <span className="row-index">{group.index}</span><h3>{group.title}</h3>
          <p>{group.items.join(" / ")}</p>
        </article>)}
      </div>
    </div>
  </section>;
}

function Journey() {
  return <section className="journey-section">
    <div className="frame section-pad">
      <SectionLabel number="04">Journey</SectionLabel>
      <div className="section-title-row reveal"><h2 className="display-heading">Experience &amp;<br/><em>education.</em></h2>
        <p>Professional work, teaching and academic foundations.</p></div>
      <div className="journey-grid">
        <div className="journey-column" id="experience">
          <h3 className="column-heading">Experience</h3>
          <div className="timeline">
            {experience.map(item => <article className="timeline-item reveal" key={item.role}>
              <span className="timeline-date">{item.date} · {item.place}</span>
              <h4>{item.role}</h4><p className="timeline-org">{item.org}</p>
              {item.text.map(t => <p key={t}>{t}</p>)}
            </article>)}
          </div>
        </div>
        <div className="journey-column" id="education">
          <h3 className="column-heading">Education</h3>
          <div className="timeline">
            {education.map(item => <article className="timeline-item reveal" key={item.degree}>
              <span className="timeline-date">{item.date} · {item.place}</span>
              <h4>{item.degree}</h4><p className="timeline-org">{item.org}</p>
              {item.note && <details className="course-details"><summary>Coursework <ArrowDown size={14}/></summary><p>{item.note}</p></details>}
            </article>)}
          </div>
        </div>
      </div>
      <div className="credentials reveal">
        <div><span className="micro-label">RECOGNITION</span><p>Second Place · AgriTech Hackathon 2022</p></div>
        <div><span className="micro-label">CERTIFICATIONS</span><ul>{certifications.map(c => <li key={c}><Check size={14}/> {c}</li>)}</ul></div>
        <div><span className="micro-label">LANGUAGES</span><p>English C1 · German B2 · Tamil · Telugu · Hindi</p></div>
      </div>
    </div>
  </section>;
}

function Contact() {
  return <section className="contact-section" id="contact">
    <div className="frame section-pad">
      <SectionLabel number="05">Contact</SectionLabel>
      <div className="contact-layout reveal">
        <div><h2 className="display-heading">Let’s build<br/><em>something useful.</em></h2>
          <p>Open to AI/ML engineering, working-student roles and research opportunities in Germany.</p>
          <div className="contact-actions"><a className="pill pill-mint" href={"mailto:" + person.email}>Email me <ArrowUpRight size={18}/></a>
            <a className="contact-address" href={"mailto:" + person.email}>{person.email}</a></div>
          <div className="contact-socials">
            <ExternalLink href={person.github}><Github size={16}/> GitHub <ArrowUpRight size={14}/></ExternalLink>
            <ExternalLink href={person.linkedin}><Linkedin size={16}/> LinkedIn <ArrowUpRight size={14}/></ExternalLink>
            <a href={asset(person.cv)} download><Download size={16}/> Download CV</a>
          </div>
        </div>
        <div className="contact-emblem" aria-hidden="true"><BrandMark/><span>SAARBRÜCKEN / DE</span></div>
      </div>
    </div>
  </section>;
}

export default function PortfolioSite() {
  const [topVisible, setTopVisible] = useState(false);
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    let observer: IntersectionObserver | undefined;
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer?.unobserve(entry.target); }
      }), { threshold: .08 });
      nodes.forEach(node => observer?.observe(node));
      document.documentElement.classList.add("motion-ready");
    }
    const onScroll = () => setTopVisible(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { observer?.disconnect(); window.removeEventListener("scroll", onScroll); document.documentElement.classList.remove("motion-ready"); };
  }, []);

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <Header/>
    <main id="main"><Hero/><About/><Projects/><Skills/><Journey/><Contact/></main>
    <footer className="site-footer">
      <div className="frame footer-inner">
        <div className="footer-brand"><BrandMark/><span>{person.name}</span></div>
        <nav aria-label="Footer navigation"><a href="#projects">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav>
        <div className="footer-socials"><ExternalLink href={person.github}>GitHub <ArrowUpRight size={13}/></ExternalLink><ExternalLink href={person.linkedin}>LinkedIn <ArrowUpRight size={13}/></ExternalLink></div>
        <span className="footer-signature">© Sai Vishwa Babu · Manifold Studio</span>
      </div>
    </footer>
    <button className={topVisible ? "back-top is-visible" : "back-top"} type="button" aria-label="Back to top"
      tabIndex={topVisible ? 0 : -1} onClick={() => window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>
      <MoveUp size={18}/>
    </button>
  </>;
}
