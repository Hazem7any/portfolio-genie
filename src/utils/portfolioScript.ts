export function initPortfolio(root: HTMLElement, reveal: boolean) {
  const stops: Array<() => void> = [];
  if (!root) return () => {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Build filters from real skill cards, not template-specific defaults.
  // Runs both for the exported HTML and after every live-preview DOM update.
  const filterBar = root.querySelector<HTMLElement>("[data-skill-filters]");
  if (filterBar) {
    const cards = Array.from(root.querySelectorAll<HTMLElement>("[data-skill-category]"));
    const categories = Array.from(new Set(cards.map(card => (card.dataset.skillCategory || "").trim()).filter(Boolean)));
    const existing = new Map(Array.from(filterBar.querySelectorAll<HTMLButtonElement>("[data-skill-filter]"))
      .map(button => [button.dataset.skillFilter || "", button.textContent || ""]));
    const arabic = root.getAttribute("lang") === "ar";
    const labels: Record<string, string> = {
      "Core":"أساسية", "Technical":"تقنية", "Creative":"إبداعية", "Tools":"أدوات",
      "Front-End":"واجهات", "Back-End":"خلفيات", "Desktop":"سطح المكتب",
      "Visual Design":"التصميم البصري", "UX Research":"أبحاث تجربة المستخدم",
      "Interface Design":"تصميم الواجهات", "Design Tools":"أدوات التصميم",
      "Creative Skills":"مهارات إبداعية", "Data Analysis":"تحليل البيانات",
      "Data Visualization":"تصور البيانات", "Data Tools":"أدوات البيانات"
    };
    filterBar.replaceChildren();
    const addFilter = (category: string, label: string) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.skillFilter = category;
      button.textContent = label;
      button.classList.toggle("is-active", category === "all");
      filterBar.appendChild(button);
    };
    if (categories.length) {
      addFilter("all", arabic ? "الكل" : "All");
      categories.forEach(category => addFilter(category, existing.get(category) || (arabic ? labels[category] || category : category)));
    } else filterBar.hidden = true;
    cards.forEach(card => { card.hidden = false; });
  }
  const onClick = (event: Event) => {
    const target = event.target as Element;
    if (target.closest("[data-mode-toggle]")) {
      root.setAttribute("data-mode", root.getAttribute("data-mode") === "dark" ? "light" : "dark");
      return;
    }
    if (target.closest("[data-menu-toggle]")) {
      const open = root.classList.toggle("mp-menu-open");
      root.querySelector("[data-menu-toggle]")?.setAttribute("aria-expanded", String(open));
      return;
    }
    const filter = target.closest("[data-skill-filter]");
    if (filter) {
      const category = filter.getAttribute("data-skill-filter") || "all";
      root.querySelectorAll<HTMLElement>("[data-skill-filter]").forEach(button => button.classList.toggle("is-active", button === filter));
      root.querySelectorAll<HTMLElement>("[data-skill-category]").forEach(card => { card.hidden = category !== "all" && card.getAttribute("data-skill-category") !== category; });
      return;
    }
    const slideButton = target.closest("[data-slide]");
    if (slideButton) {
      const slider = slideButton.closest("[data-slider]") as HTMLElement | null;
      const track = slider?.querySelector<HTMLElement>(".mp-project-track");
      const slides = track?.querySelectorAll(".mp-project-slide").length || 0;
      if (!slider || !track || slides <= 1) return;
      const current = Number(slider.getAttribute("data-current") || "0");
      const next = (current + (slideButton.getAttribute("data-slide") === "next" ? 1 : -1) + slides) % slides;
      slider.setAttribute("data-current", String(next));
      track.style.transform = `translateX(-${next * 100}%)`;
      const counter = slider.querySelector(".mp-slider-count");
      if (counter) counter.textContent = `${next + 1} / ${slides}`;
      return;
    }
    const anchor = target.closest('a[href^="#pv-"]');
    if (anchor) {
      const id = anchor.getAttribute("href")?.slice(1) || "";
      const destination = root.querySelector<HTMLElement>(`#${id}`);
      if (destination) { event.preventDefault();destination.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });root.classList.remove("mp-menu-open");root.querySelector("[data-menu-toggle]")?.setAttribute("aria-expanded", "false"); }
    }
  };
  const onSubmit = (event: Event) => {
    const form = event.target as HTMLFormElement;
    if (!(form instanceof HTMLFormElement) || !form.matches("[data-contact-form]")) return;
    event.preventDefault();
    const email = root.getAttribute("data-contact-email") || "";
    if (!/^\S+@\S+\.\S+$/.test(email)) return;
    const fd = new FormData(form);
    const name = String(fd.get("from_name") || "").slice(0,120);
    const from = String(fd.get("from_email") || "").slice(0,160);
    const message = String(fd.get("message") || "").slice(0,2500);
    const subject = encodeURIComponent("Portfolio inquiry from " + name);
    const body = encodeURIComponent("From: " + name + " (" + from + ")\n\n" + message);
    window.location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
  };
  root.addEventListener("click",onClick);
  root.addEventListener("submit",onSubmit);
  stops.push(()=>{root.removeEventListener("click",onClick);root.removeEventListener("submit",onSubmit)});
  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      entry.target.classList.toggle("pg-motion-offscreen", !entry.isIntersecting);
    }), {rootMargin:"100px"});
    const sections = Array.from(root.querySelectorAll<HTMLElement>(".mp-hero, .mp-section, .mp-footer"));
    sections.forEach(section => observer.observe(section));
    stops.push(()=>observer.disconnect());
  }
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(".mp-nav-links a"));
  const revealItems = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (reveal && !reduced && typeof IntersectionObserver !== "undefined") {
    root.classList.add("mp-js");
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {if(entry.isIntersecting){ entry.target.classList.add("mp-in"); observer.unobserve(entry.target); }}),{threshold:.12});
    revealItems.forEach(el => observer.observe(el));
    stops.push(()=>observer.disconnect());
  } else revealItems.forEach(el=>el.classList.add("mp-in"));
  // Keep the active underline in sync with the section actually on screen.
  // The hero uses mp-home, but the Home link targets pv-top on the root.
  const sections = Array.from(root.querySelectorAll<HTMLElement>(".mp-hero, .mp-section"));
  let navFrame = 0;
  let lastActive = "";
  const updateNavigation = () => {
    navFrame = 0;
    const threshold = Math.max(110, Math.min(window.innerHeight * .36, 310));
    let id = "pv-top";
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= threshold) {
        id = section.classList.contains("mp-hero") ? "pv-top" : section.id;
      }
    }
    if (id !== lastActive) {
      lastActive = id;
      links.forEach(link => {
        const active = link.getAttribute("href") === `#${id}`;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }
  };
  const requestNavigationUpdate = () => {
    if (!navFrame) navFrame = window.requestAnimationFrame(updateNavigation);
  };
  updateNavigation();
  window.addEventListener("scroll", requestNavigationUpdate, { passive: true });
  window.addEventListener("resize", requestNavigationUpdate);
  root.addEventListener("scroll", requestNavigationUpdate, { passive: true, capture: true });
  stops.push(() => {
    window.cancelAnimationFrame(navFrame);
    window.removeEventListener("scroll", requestNavigationUpdate);
    window.removeEventListener("resize", requestNavigationUpdate);
    root.removeEventListener("scroll", requestNavigationUpdate, true);
  });
  return () => stops.forEach(stop=>stop());
}
