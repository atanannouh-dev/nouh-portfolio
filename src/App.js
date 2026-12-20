import { useState, useEffect } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import translations from "./data/translations";
import defaultContent from "./data/portfolioContent.json";
import Navbar from "./components/Navbar";
import IntroLoader from "./components/IntroLoader";
import PortfolioChat from "./components/PortfolioChat";
import SocialLinks from "./components/SocialLinks";
import Hero from "./sections/Hero";
import About from "./sections/About";
import Skills from "./sections/Skills";
import Services from "./sections/Services";
import Projects from "./sections/Projects";
import Certificates from "./sections/Certificates";
import Blog from "./sections/Blog";
import Contact from "./sections/Contact";
import { apiRequest } from "./utils/api";
import { notify } from "./utils/notifications";

const sectionIds = ["home", "about", "skills", "services", "projects", "certificates", "blog", "contact"];
function getInitialTheme() {
  const savedTheme = localStorage.getItem("theme");
  return savedTheme === "dark" || savedTheme === "light" ? savedTheme : "dark";
}

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  if (pathname !== "/" && pathname !== "/admin") {
    const lang = localStorage.getItem("lang") || "en";
    return (
      <NotFoundPage
        lang={lang}
        theme={getInitialTheme()}
        t={translations[lang] || translations.en}
      />
    );
  }
  return <PortfolioApp />;
}

function NotFoundPage({ lang, theme, t }) {
  useEffect(() => {
    document.title = `404 - ${t.notFoundTitle} | Nouh`;
  }, [t.notFoundTitle]);

  return (
    <main className="not-found-page" data-theme={theme} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <div className="not-found-content">
        <p className="not-found-code">404</p>
        <h1>{t.notFoundTitle}</h1>
        <p className="not-found-description">{t.notFoundDescription}</p>
        <a className="btn gold-btn not-found-link" href="/#home">{t.backHome}</a>
      </div>
    </main>
  );
}

function PortfolioApp() {
  // Theme and language are saved in localStorage
  const [theme, setTheme] = useState(getInitialTheme);
  const [lang, setLang] = useState(localStorage.getItem("lang") || "en");
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);
  const [content, setContent] = useState(defaultContent);
  const t = translations[lang];
  const skillLinks = {
    HTML: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    CSS: "https://developer.mozilla.org/en-US/docs/Web/CSS",
    JavaScript: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    React: "https://react.dev/learn",
    PHP: "https://www.php.net/",
    Laravel: "https://laravel.com/docs",
    "Node.js": "https://nodejs.org/",
    MySQL: "https://dev.mysql.com/doc/",
    SQL: "https://www.w3schools.com/sql/",
    Git: "https://git-scm.com/doc",
    GitHub: "https://github.com/",
    "VS Code": "https://code.visualstudio.com/docs",
    XAMPP: "https://www.apachefriends.org/",
  };
  const footerLinks = [
    { label: t.digitalDevelopment, href: "#services" },
    { label: t.informationTechnology, href: "#skills" },
    { label: t.artificialIntelligence, href: "https://ai.google.dev/gemini-api/docs", external: true },
    { label: t.programmingLanguages, href: "#skills" },
    ...Object.values(content.skills || {}).flat().map((skill) => ({
      label: skill,
      href: skillLinks[skill] || "#skills",
      external: Boolean(skillLinks[skill]),
    })),
  ].filter((link, index, links) => links.findIndex((item) => item.label === link.label) === index);

  useEffect(() => {
    apiRequest("/content")
      .then(setContent)
      .catch((error) => {
        notify.error(`Could not load portfolio content: ${error.message}`);
        console.error("Could not load portfolio content:", error);
      });
  }, []);

  useEffect(() => {
    if (!sessionStorage.getItem("adminToken")) return;
    apiRequest("/auth/me")
      .then(() => setIsAdmin(true))
      .catch((error) => {
        sessionStorage.removeItem("adminToken");
        notify.error("Your admin session has expired. Please log in again.");
        console.error("Could not verify the admin session:", error);
      });
  }, []);

  async function updateContent(changes) {
    const updated = await apiRequest("/content", {
      method: "PUT",
      body: { ...content, ...changes },
    });
    setContent(updated);
    return updated;
  }

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; // Arabic = right-to-left
    localStorage.setItem("lang", lang);
  }, [lang]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    const selector = ".hero-text, .hero-photo, .section, .card";
    const observe = (element) => {
      if (element.matches(selector) && !element.classList.contains("motion-ready")) {
        element.classList.add("motion-ready");
        observer.observe(element);
      }
      element.querySelectorAll(selector).forEach((target) => {
        if (target.classList.contains("motion-ready")) return;
        target.classList.add("motion-ready");
        observer.observe(target);
      });
    };
    observe(document.body);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node instanceof Element) observe(node);
      }));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, []);

  // Scroll progress bar + active section
  useEffect(() => {
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < 150) setActive(id);
      });
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <IntroLoader t={t} />
      <div className="progress" style={{ width: progress + "%" }} />
      <ToastContainer position="bottom-right" autoClose={3500} newestOnTop closeOnClick pauseOnFocusLoss draggable theme={theme} />
      <Navbar t={t} active={active} theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} isAdmin={isAdmin} setIsAdmin={setIsAdmin} />
      <Hero t={t} isAdmin={isAdmin} contact={content.contact} location={content.personalInfo.location} />
      <About t={t} isAdmin={isAdmin} content={content.personalInfo} onSaveContent={(personalInfo) => updateContent({ personalInfo })} />
      <Skills t={t} isAdmin={isAdmin} skills={content.skills} onSaveSkills={(skills) => updateContent({ skills })} />
      <Services t={t} isAdmin={isAdmin} services={content.services} onSaveServices={(services) => updateContent({ services })} />
      <Projects t={t} isAdmin={isAdmin} />
      <Certificates t={t} isAdmin={isAdmin} />
      <Blog t={t} />
      <Contact
        t={t}
        isAdmin={isAdmin}
        contact={content.contact}
        onSaveContact={(contact) => updateContent({ contact })}
      />
      <footer className="footer">
        <SocialLinks contact={content.contact} />
        <nav className="footer-tags" aria-label={t.technologyNavigation}>
          {footerLinks.map((link) => (
            <a
              className="footer-tag"
              href={link.href}
              key={link.label}
              target={link.external ? "_blank" : undefined}
              rel={link.external ? "noopener noreferrer" : undefined}
            >
              {link.label}
            </a>
          ))}
        </nav>
        <p>© {new Date().getFullYear()} Nouh. All rights reserved.</p>
      </footer>
      <PortfolioChat t={t} />
      {progress > 10 && <a href="#home" className="to-top" aria-label={t.backToTop}>↑</a>}
    </>
  );
}
export default App;
