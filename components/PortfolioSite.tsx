"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Download, Github, Linkedin, Menu, Moon, MoveUp, Pause, Play, Sun, X } from "lucide-react";
import { asset, certifications, education, experience, featuredProjects, moreProjects, person, skills, type Project } from "@/data/portfolio";
import { ProjectVisual } from "@/components/ProjectVisual";

const filters = ["All work", "Research", "AI systems", "Computer vision"] as const;
const nav = [{ href: "#about", label: "About" }, { href: "#projects", label: "Projects" }, { href: "#experience", label: "Experience" }, { href: "#skills", label: "Skills" }, { href: "#education", label: "Education" }, { href: "#contact", label: "Contact" }];

function ExternalLink({ href, children, className = "", label }: { href: string; children: React.ReactNode; className?: string; label?: string }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer" aria-label={label}>{children}</a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);
  useEffect(() => {
    const close = () => setOpen(false);
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("hashchange", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("hashchange", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { window.localStorage.setItem("svb-theme", next); } catch { /* Theme remains available for this visit. */ }
  };
  return <header className="site-header"><div className="nav-shell">
    <a className="wordmark" href="#top" aria-label="Sai Vishwa Babu, home"><span className="wordmark-name">Sai Vishwa Babu</span></a>
    <nav id="site-navigation" className={`desktop-nav ${open ? "mobile-open" : ""}`} aria-label="Main navigation">{nav.map(n => <a key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</a>)}<button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`} aria-pressed={theme === "light"} title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}>{theme === "dark" ? <Sun size={15}/> : <Moon size={15}/>}<span className="theme-toggle-label">{theme === "dark" ? "Light" : "Dark"}</span></button><a className="nav-cv" href={asset(person.cv)} download><span>Download CV</span><Download size={14} /></a></nav>
    <button ref={menuButtonRef} className="menu-toggle" type="button" aria-controls="site-navigation" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(v => !v)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
  </div></header>;
}

function SignalVisual() {
  const stages = [
    { title: "Frame the task", eyebrow: "01 / INTENT", detail: "Turn a broad request into a clear goal, constraints and a useful next step.", signal: "task → plan" },
    { title: "Ground the context", eyebrow: "02 / CONTEXT", detail: "Retrieve the right evidence and keep its source attached to the answer.", signal: "search → evidence" },
    { title: "Use the right tool", eyebrow: "03 / ACTION", detail: "Connect models to focused tools that can move real work forward.", signal: "agent → tools" },
    { title: "Check the result", eyebrow: "04 / VERIFY", detail: "Validate what came back, then make the result easy for a person to review.", signal: "output → review" },
  ];
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setActive(current => (current + 1) % stages.length), 2200);
    return () => window.clearInterval(timer);
  }, [playing, stages.length]);
  const stage = stages[active];
  return <div className="signal-visual agent-visual" data-stage={active} data-playing={playing}>
    <div className="agent-visual-head"><span><i/> SYSTEM PATTERN / AGENTIC AI</span><span>ILLUSTRATIVE</span></div>
    <div className="agent-visual-title"><span>FROM REQUEST</span><span>TO VERIFIED RESULT</span></div>
    <svg className="agent-route" viewBox="0 0 600 132" aria-hidden="true">
      <path className="agent-route-base" d="M54 68H546"/><path className="agent-route-active" d="M54 68H546" pathLength="100"/>
      {[54,218,382,546].map((x, i) => <g className={`agent-route-node ${active >= i ? "is-reached" : ""}`} key={x} transform={`translate(${x} 68)`}><circle className="node-halo" r="17"/><circle className="node-core" r="5"/><text y="-31" textAnchor="middle">0{i + 1}</text></g>)}
      {playing && <circle className="agent-runner-dot" r="4"><animateMotion dur="2.2s" repeatCount="indefinite" path="M54 68H546"/></circle>}
    </svg>
    <div className="agent-stage-list" role="group" aria-label="Explore an agent workflow">
      {stages.map((item, index) => <button key={item.eyebrow} type="button" className={`agent-stage ${active === index ? "is-active" : ""}`} onClick={() => { setActive(index); setPlaying(false); }} aria-pressed={active === index}>
        <span className="agent-stage-label">{item.eyebrow}</span><strong>{item.title}</strong>
      </button>)}
    </div>
    <div className="agent-detail" key={stage.eyebrow}>
      <span className="agent-signal"><i/> {stage.signal}</span><p>{stage.detail}</p>
    </div>
    <button className={`agent-run ${playing ? "is-playing" : ""}`} type="button" onClick={() => setPlaying(value => !value)} aria-pressed={playing}>
      {playing ? <Pause size={13}/> : <Play size={13}/>} {playing ? "Pause walkthrough" : "Run walkthrough"}
    </button>
  </div>;
}

function ProjectCard({ project, index, large = false }: { project: Project; index: number; large?: boolean }) {
  const trackPointer = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
  };
  const projectDetails: [string, string][] = [
    ["Problem", project.problem],
    ["Approach", project.approach],
    ["Implementation", project.implementation ?? project.stack.join(", ")],
    ...(project.result ? [["Results", project.result] as [string, string]] : []),
    ...(project.limitations ? [["Limitations", project.limitations] as [string, string]] : []),
  ];
  return <article onPointerMove={trackPointer} className={`project-card ${large ? "project-featured" : "project-small"} visual-${project.visual}`} style={{ "--card-index": index } as React.CSSProperties}>
    {large ? <div className="project-art"><ProjectVisual kind={project.visual} /></div> : <div className="project-mini-art"><ProjectVisual kind={project.visual}/></div>}
    <div className="project-body">
      <div className="project-kicker"><span>{project.kind}</span><span className="project-number">{String(index + 1).padStart(2, "0")}</span></div>
      <h3>{project.title}</h3><p className="project-summary">{project.summary}</p>
      {(project.metric || project.metrics) && <div className={`metric-row ${project.metrics ? "metric-row-multi" : ""}`}>
        {project.metrics ? <div className="metric-items">{project.metrics.map(metric => <span key={metric.label}><strong>{metric.value}</strong><small>{metric.label}</small></span>)}</div> : <strong>{project.metric}</strong>}
        {project.metricLabel && <span>{project.metricLabel}</span>}
      </div>}
      <div className="project-stack">{project.stack.map(item => <span key={item}>{item}</span>)}</div>
      <details className="project-detail"><summary><span>Project details</span><ArrowDown size={14} /></summary>
        <div className="detail-copy">{projectDetails.map(([label, text]) => <div key={label}><h4>{label}</h4><p>{text}</p></div>)}</div>
      </details>
      <div className="project-links"><ExternalLink href={project.href}><Github size={15}/> Repository <ArrowUpRight size={13}/></ExternalLink>{project.demo && <ExternalLink href={project.demo} className="demo-link">{project.demoLabel ?? "Live demo"} <ArrowUpRight size={13}/></ExternalLink>}</div>
    </div>
  </article>;
}

export default function PortfolioSite() {
  const [filter, setFilter] = useState<string>("All work");
  const [topVisible, setTopVisible] = useState(false);
  const filtered = useMemo(() => filter === "All work" ? featuredProjects : featuredProjects.filter(p => p.category === filter), [filter]);
  useEffect(() => {
    document.querySelectorAll("#projects .featured-grid .reveal").forEach(node => node.classList.add("is-visible"));
  }, [filter]);
  useEffect(() => {
    document.documentElement.classList.add("motion-ready");
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } }), { threshold: 0.12 });
    nodes.forEach(node => observer.observe(node));
    const onScroll = () => setTopVisible(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); };
  }, []);
  useEffect(() => {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty("--page-progress", `${max > 0 ? window.scrollY / max : 0}`);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => { window.removeEventListener("scroll", updateProgress); window.removeEventListener("resize", updateProgress); };
  }, []);

  return <>
    <a className="skip-link" href="#main">Skip to content</a><div className="page-progress" aria-hidden="true"><span/></div><Header />
    <main id="main">
      <section className="hero section-wrap" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="status-dot"/> Agentic AI · Machine Learning · Research</div>
          <p className="hero-name">{person.name}</p>
          <h1>Building practical<br/><em>AI systems.</em></h1>
          <p className="hero-lede">I build and evaluate AI systems across RAG, AI agents, machine learning and computer vision.</p>
          <div className="hero-affiliation"><span className="affiliation-mark">DSAI</span><span>M.Sc. Data Science &amp; Artificial Intelligence<br/><b>Saarland University · 2025—present</b></span></div>
          <div className="hero-actions"><a className="button button-primary" href="#projects">Explore my work <ArrowRight size={16}/></a><a className="button button-secondary" href={asset(person.cv)} download><Download size={15}/> Download CV</a></div>
          <div className="hero-social"><ExternalLink href={person.github}><Github size={15}/> GitHub <ArrowUpRight size={12}/></ExternalLink><ExternalLink href={person.linkedin}><Linkedin size={15}/> LinkedIn <ArrowUpRight size={12}/></ExternalLink></div>
          <div className="hero-focus-index" aria-label="Focus: RAG, AI agents, computer vision"><span>RAG · AI AGENTS · COMPUTER VISION</span></div>
        </div>
        <SignalVisual />
          <div className="hero-footer"><span><span className="availability-pip"/> Open to AI/ML Full-time, working-student roles and research opportunities in Germany.</span><a href="#about">Scroll to explore <ArrowDown size={13}/></a></div>
      </section>

      <section className="about section-wrap section-space" id="about">
        <div className="section-heading reveal"><div><p className="section-index">01 / ABOUT</p><h2>Building AI.<br/><em>Testing its limits.</em></h2></div></div>
        <div className="about-grid reveal"><div className="about-copy"><p>Hey! I'm Sai, currently pursuing my Master's in Data Science and Artificial Intelligence at Saarland University, Germany. I'm someone who enjoys exploring new technologies, experimenting with ideas and turning them into things that actually work.</p><p>I'm particularly interested in AI, machine learning, generative AI and computer vision. Over time, I've built projects ranging from local RAG applications and multi-agent AI systems to machine learning experiments and computer vision research.</p><p>I enjoy the entire process of building something — understanding a problem, trying different approaches, figuring out what works and learning from what doesn't. I'm always curious about what's possible with AI and excited to keep learning, building and taking on new challenges.</p></div><div className="about-aside"><span className="aside-label">HOW I APPROACH AI SYSTEMS</span><div className="question-line"><span>01</span> Does it solve the right problem?</div><div className="question-line"><span>02</span> Can its answers be traced to evidence?</div><div className="question-line"><span>03</span> Can its results be independently checked?</div><div className="aside-geo" aria-hidden="true"><i/><i/><i/><i/><i/><i/></div></div></div>
      </section>

      <section className="projects-section section-space" id="projects"><div className="section-wrap">
        <div className="section-heading reveal"><div><p className="section-index">02 / SELECTED WORK</p><h2>Selected projects.</h2></div><p className="section-aside">Research, AI systems and practical engineering.</p></div>
        <div className="filter-bar reveal" role="group" aria-label="Filter projects">{filters.map(f => <button key={f} className={filter === f ? "filter-active" : ""} onClick={() => setFilter(f)} aria-pressed={filter === f}>{f}<span>{f === "All work" ? featuredProjects.length : featuredProjects.filter(p => p.category === f).length}</span></button>)}</div>
        <div className="featured-grid" aria-live="polite">{filtered.map((project, i) => <div key={project.id} className="reveal"><ProjectCard project={project} index={featuredProjects.indexOf(project)} large/></div>)}</div>
        <div className="more-heading reveal"><div><p className="section-index">03 / ADDITIONAL PROJECTS</p><h3>More projects in applied ML.</h3></div><span>Additional experiments across machine learning, privacy, document vision and NLP.</span></div>
        <div className="more-grid">{moreProjects.map((project, i) => <div key={project.id} className="reveal"><ProjectCard project={project} index={i + 5}/></div>)}</div>
      </div></section>

      <section className="experience-section section-space" id="experience"><div className="section-wrap"><div className="section-heading reveal"><div><p className="section-index">04 / EXPERIENCE</p><h2>Experience &amp; teaching.</h2></div><p className="section-aside">Machine learning engineering and technical teaching.</p></div>
        <div className="timeline">{experience.map((item, i) => <article className="timeline-item reveal" key={item.role}><div className="timeline-date">{item.date}<span>{String(i + 1).padStart(2, "0")}</span></div><div className="timeline-marker"><i/></div><div className="timeline-content"><p>{item.place}</p><h3>{item.role}</h3><h4>{item.org}</h4><ul>{item.text.map(line => <li key={line}>{line}</li>)}</ul></div></article>)}</div>
      </div></section>

      <section className="skills-section section-space" id="skills"><div className="section-wrap"><div className="section-heading reveal"><div><p className="section-index">05 / SKILLS</p><h2>Technical skills.</h2></div><p className="section-aside">Technologies I use across machine learning, AI systems and software development.</p></div>
        <div className="skill-grid">{skills.map(group => <article className="skill-card reveal" key={group.title}><div><span>{group.index}</span><ArrowUpRight size={15}/></div><h3>{group.title}</h3><ul>{group.items.map(item => <li key={item}>{item}</li>)}</ul></article>)}</div>
      </div></section>

      <section className="education-section section-space" id="education"><div className="section-wrap"><div className="section-heading reveal"><div><p className="section-index">06 / EDUCATION</p><h2>Education.</h2></div><p className="section-aside">Academic background in artificial intelligence and data science.</p></div>
        <div className="education-grid">{education.map((item, i) => <article className="education-card reveal" key={item.degree}><span className="education-index">0{i + 1} <span>{item.date}</span></span><h3>{item.degree}</h3><p>{item.org} <span>·</span> {item.place}</p>{item.note && <div className="coursework"><span>SELECTED COURSEWORK</span>{item.note}</div>}</article>)}</div>
        <div className="credential-row reveal"><div className="achievement"><span className="credential-label">RECOGNITION</span><strong>Second Place · AgriTech Hackathon 2022</strong></div><div className="cert-list"><span className="credential-label">CERTIFICATIONS</span><div>{certifications.map(c => <span key={c}><Check size={12}/>{c}</span>)}</div></div></div>
        <div className="languages reveal"><span className="credential-label">LANGUAGES</span><p><strong>English</strong> C1 <i/> <strong>German</strong> B2 <i/> Tamil <i/> Telugu <i/> Hindi</p></div>
      </div></section>

      <section className="contact-section section-wrap section-space" id="contact"><div className="contact-panel reveal"><div className="contact-grid-mark" aria-hidden="true"/><div className="contact-content"><p className="section-index">07 / CONTACT</p><h2>Let's build<br/><em>something useful.</em></h2><p>I'm open to AI/ML working-student roles, engineering opportunities and research collaborations in Germany. Have something in mind? Let's connect.</p><a className="contact-email" href={`mailto:${person.email}`}>{person.email}<ArrowUpRight size={18}/></a><div className="contact-actions"><ExternalLink href={person.github}><Github size={16}/> GitHub <ArrowUpRight size={13}/></ExternalLink><ExternalLink href={person.linkedin}><Linkedin size={16}/> LinkedIn <ArrowUpRight size={13}/></ExternalLink><a href={asset(person.cv)} download><Download size={16}/> Download CV</a></div></div><div className="contact-coord"><span>BASED IN</span><strong>Saarbrücken<br/>Germany</strong><span className="open-label"><i/> OPEN TO OPPORTUNITIES</span></div></div></section>
    </main>
    <footer className="site-footer section-wrap"><a className="wordmark" href="#top"><span className="wordmark-name">Sai Vishwa Babu</span></a><p>AI systems · machine learning · research</p><span>© Sai Vishwa Babu</span></footer>
    <button className={`back-top ${topVisible ? "back-top-visible" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} aria-label="Back to top"><MoveUp size={17}/></button>
  </>;
}
