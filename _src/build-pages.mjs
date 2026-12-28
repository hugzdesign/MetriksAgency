// Générateur des pages du site MetriKs.
// Les textes de chaque page sont écrits ici ; la commande
//   node _src/build-pages.mjs
// régénère index.html et les dossiers de pages à la racine du site.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { ARTICLES } from "./articles.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://metriksagency.com/";
const SITE_REVISION = "2026-11-30"; // À actualiser après une modification significative des pages principales.

// Données partagées avec le navigateur (projets, affiches, clubs)
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/js/data.js"), "utf8"), sandbox);
const D = sandbox.window.METRIKS;

/* ------------------------------------------------------------------ */
/* Petits outils                                                       */
/* ------------------------------------------------------------------ */
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
const hl = (t) => `<strong class="hl">${t}</strong>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const strip = (s) => s.replace(/<[^>]+>/g, "");
const EMAIL = "contact@metriksagency.com";
const PHONE = "06 47 96 20 37";
const TEL = "tel:+33647962037";
const PHONE_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>';
const MAILTO = "mailto:contact@metriksagency.com?subject=Diagnostic%20offert%20-%20MetriKs&amp;body=Bonjour%2C%0A%0AJe%20souhaite%20r%C3%A9server%20un%20diagnostic%20offert.%0A%0AEntreprise%20%3A%20%0AActivit%C3%A9%20%3A%20%0AVille%20%3A%20%0ASite%20actuel%20(s%27il%20existe)%20%3A%20%0AT%C3%A9l%C3%A9phone%20%3A%20%0A";

const SERVICES = [
  { slug: "creation-site-internet", name: "Création de site internet", menu: "Création de site", line: "Un site qui vous ressemble et qui donne envie de vous appeler." },
  { slug: "refonte-site-internet", name: "Refonte de site", menu: "Refonte de site", line: "Pour donner l'adresse de votre site sans jamais hésiter." },
  { slug: "referencement-local", name: "Référencement local", menu: "Référencement local", line: "Quand on cherche votre métier près de chez soi, on tombe sur vous." },
  { slug: "identite-visuelle", name: "Identité visuelle", menu: "Identité visuelle", line: "Une image qu'on reconnaît, de l'enseigne à la carte de visite." },
  { slug: "logiciel-sur-mesure", name: "Logiciel sur mesure", menu: "Logiciel sur mesure", line: "Votre méthode devient un outil pour toute l'équipe." },
  { slug: "automatisation", name: "Automatisation", menu: "Automatisation", line: "Vos tâches répétitives tournent seules." },
];

const btn = (href, label, kind = "signal", extra = "") =>
  `<a class="btn btn--${kind}" href="${href}"${extra}><span>${label}</span>${kind === "line" ? "" : ARROW}</a>`;

// Cadran : le même motif que le sol de la galerie 3D de l'accueil
function dial() {
  const c = 500;
  let ticks = "";
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const big = i % 10 === 0;
    const r1 = 480, r2 = big ? 446 : 466;
    ticks += `<line x1="${(c + Math.cos(a) * r1).toFixed(1)}" y1="${(c + Math.sin(a) * r1).toFixed(1)}" x2="${(c + Math.cos(a) * r2).toFixed(1)}" y2="${(c + Math.sin(a) * r2).toFixed(1)}"${big ? ' class="b"' : ""}/>`;
  }
  const arc = (r, a0, a1) => {
    const p = (a) => `${(c + Math.cos(a) * r).toFixed(1)} ${(c + Math.sin(a) * r).toFixed(1)}`;
    return `M${p(a0)} A${r} ${r} 0 0 1 ${p(a1)}`;
  };
  return `<svg class="dial" viewBox="0 0 1000 1000" aria-hidden="true" focusable="false">
      <g class="dial__rings"><circle cx="500" cy="500" r="480"/><circle cx="500" cy="500" r="400" class="b"/><circle cx="500" cy="500" r="262" class="d"/><circle cx="500" cy="500" r="126"/>
      <path d="M100 500H900M500 100V900"/></g>
      <g class="dial__ticks">${ticks}</g>
      <path class="dial__arc" d="${arc(497, Math.PI * 0.84, Math.PI * 1.16)}"/>
    </svg>`;
}

/* ------------------------------------------------------------------ */
/* Blocs communs                                                       */
/* ------------------------------------------------------------------ */
function header(B, current) {
  const is = (k) => (current === k ? ' class="is-active" aria-current="page"' : "");
  const svcCurrent = SERVICES.some((s) => s.slug === current);
  return `<header class="bug">
    <a class="bug__brand" href="${B || "./"}" aria-label="MetriKs, accueil">
      <span class="wordmark">Metri<span class="k">K</span>s</span>
    </a>
    <nav class="bug__nav" aria-label="Navigation principale">
      <div class="drop">
        <a class="drop__btn${svcCurrent ? " is-active" : ""}" href="${B}#services">Services<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></a>
        <div class="drop__panel">
          <ul>
${SERVICES.map((s) => `            <li><a href="${B}${s.slug}/"${current === s.slug ? ' aria-current="page"' : ""}><strong>${s.name}</strong><small>${s.line}</small></a></li>`).join("\n")}
          </ul>
        </div>
      </div>
      <a href="${B}realisations/"${is("realisations")}>Réalisations</a>
      <a href="${B}methode/"${is("methode")}>Méthode</a>
      <a href="${B}clubs-sportifs/"${is("clubs-sportifs")}>Clubs sportifs</a>
      <a href="${B}ressources/"${is("ressources")}>Ressources</a>
    </nav>
    <a class="bug__cta" href="${B}contact/">Diagnostic offert</a>
    <button class="bug__burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Ouvrir le menu">
      <i></i><i></i>
    </button>
    <span class="bug__progress" aria-hidden="true"><i data-progress-page></i></span>
  </header>

  <div class="menu" id="menu" hidden>
    <nav aria-label="Menu mobile">
      <a href="${B || "./"}">Accueil</a>
      <p class="menu__label">Services</p>
      <div class="menu__svc">
${SERVICES.map((s) => `        <a href="${B}${s.slug}/">${s.menu}</a>`).join("\n")}
      </div>
      <a href="${B}realisations/">Réalisations</a>
      <a href="${B}methode/">Méthode</a>
      <a href="${B}clubs-sportifs/">Clubs sportifs</a>
      <a href="${B}ressources/">Ressources</a>
      <a href="${B}contact/">Contact</a>
      <a class="menu__tel" href="${TEL}">${PHONE_ICO}<span>${PHONE}</span></a>
    </nav>
  </div>`;
}

function footer(B) {
  return `<footer class="foot">
    <div class="wrap foot__grid">
      <div class="foot__brand">
        <a class="wordmark" href="${B || "./"}">Metri<span class="k">K</span>s</a>
        <p>Agence web basée à Montivilliers, près du Havre. Sites internet, identités visuelles, logiciels et automatisations pour des clients partout en France.</p>
      </div>
      <nav class="foot__col" aria-label="Services">
        <p>Services</p>
${SERVICES.map((s) => `        <a href="${B}${s.slug}/">${s.name}</a>`).join("\n")}
      </nav>
      <nav class="foot__col" aria-label="Agence">
        <p>Agence</p>
        <a href="${B}realisations/">Réalisations</a>
        <a href="${B}methode/">Méthode et espace client</a>
        <a href="${B}clubs-sportifs/">Clubs sportifs</a>
        <a href="${B}creation-site-internet-normandie/">Création de site en Normandie</a>
        <a href="${B}ressources/">Ressources et conseils</a>
        <a href="${B}contact/">Diagnostic offert</a>
      </nav>
      <div class="foot__col">
        <p>Contact</p>
        <a href="${TEL}">${PHONE}</a>
        <a href="mailto:${EMAIL}">${EMAIL}</a>
        <span>Montivilliers (76290), près du Havre</span>
        <span>Rendez-vous sur place ou en visio</span>
      </div>
    </div>
    <div class="wrap foot__row">
      <p>© <span data-year>2026</span> MetriKs Agency</p>
      <p>Création de site internet au Havre, à Montivilliers et partout en France</p>
    </div>
    <div class="foot__giant" aria-hidden="true">Metri<span class="k">K</span>s</div>
  </footer>`;
}

const LIGHTBOX = `<dialog class="lightbox" aria-label="Visuel en grand">
    <button class="lightbox__close" type="button" aria-label="Fermer">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
    </button>
    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Visuel précédent">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>
    </button>
    <figure>
      <img alt="" />
      <figcaption></figcaption>
    </figure>
    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Visuel suivant">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>
    </button>
  </dialog>`;

function band(words) {
  const one = words.map((w) => `<span>${w}</span><b></b>`).join("");
  return `<div class="band" aria-hidden="true">
      <div class="band__track">
        ${one}
        ${one}
      </div>
    </div>`;
}

function contactCta(B, text) {
  return `<section class="contact" aria-labelledby="contact-title">
      <div class="contact__lines" aria-hidden="true"></div>
      <div class="wrap contact__inner">
        <h2 class="contact__title split" id="contact-title">Votre prochain client vous cherche <em>déjà.</em></h2>
        <div class="contact__body">
          <div class="contact__text">
            <p>${text || `Réservez votre diagnostic offert : ${hl("45 minutes pour faire le point")} sur votre site, votre image et ce qui vous freine. En rendez-vous près du Havre ou en visio, où que vous soyez. Sans engagement.`}</p>
            <a class="contact__test" href="${B}contact/#autodiagnostic">Pas encore prêt à appeler ? Faites le test en une minute ${ARROW}</a>
          </div>
          <div class="contact__actions">
            <a class="btn btn--ink" href="${B}contact/"><span>Réserver mon diagnostic</span>${ARROW}</a>
            <a class="copy" href="${TEL}"><span>${PHONE}</span>${PHONE_ICO}</a>
            <button class="copy" type="button" data-copy="${EMAIL}">
              <span data-copy-label>${EMAIL}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg>
            </button>
          </div>
        </div>
      </div>
    </section>`;
}

// En-tête de page intérieure
function phero({ B, kw, crumb, trail = [], lines, lead, visual, ctas, kind }) {
  return `<section class="phero phero--${kind}" id="top" aria-labelledby="page-title">
      <div class="phero__dial" aria-hidden="true">${dial()}</div>
      <div class="wrap phero__grid">
        <div class="phero__text">
          <nav class="crumbs" aria-label="Fil d'Ariane"><ol><li><a href="${B}">Accueil</a></li>${trail.map(([h, t]) => `<li><a href="${B}${h}">${t}</a></li>`).join("")}<li aria-current="page">${crumb}</li></ol></nav>
          <h1 class="phero__title" id="page-title">
            <span class="phero__kw"><span>${kw}</span></span>
${lines.map((l) => `            <span class="line"><span>${l}</span></span>`).join("\n")}
          </h1>
          <p class="phero__lead">${lead}</p>
          <div class="phero__actions">${ctas}</div>
        </div>
        <div class="phero__visual">${visual}</div>
      </div>
    </section>`;
}

// Liste de points (même style que l'offre de l'accueil)
const offer = (items) => `<ol class="offer">
${items.map(([t, p]) => `            <li class="offer__item"><h3>${t}</h3><p>${p}</p></li>`).join("\n")}
          </ol>`;

// Bloc titre + texte
function feel({ id, title, body, aside }) {
  return `<section class="feel"${id ? ` id="${id}"` : ""} aria-labelledby="${id || "feel"}-title">
      <div class="wrap feel__grid">
        <h2 class="h-xl split" id="${id || "feel"}-title">${title}</h2>
        <div class="feel__body">${body.map((p) => `<p>${p}</p>`).join("")}${aside || ""}</div>
      </div>
    </section>`;
}

function section({ id, cls = "", title, intro, content }) {
  return `<section class="block ${cls}"${id ? ` id="${id}"` : ""} aria-labelledby="${id}-title">
      <div class="wrap">
        <div class="block__head">
          <h2 class="h-xl split" id="${id}-title">${title}</h2>
          ${intro ? `<p>${intro}</p>` : ""}
        </div>
        ${content}
      </div>
    </section>`;
}

const ZONES = ["Le Havre", "Montivilliers", "Harfleur", "Sainte-Adresse", "Gonfreville-l'Orcher", "Octeville-sur-Mer", "Épouville", "Fontaine-la-Mallet", "Saint-Romain-de-Colbosc", "Étretat", "Fécamp"];
function zones(B) {
  return `<ul class="zones" aria-label="Communes où intervient MetriKs">${ZONES.map((z) => `<li>${z}</li>`).join("")}<li class="zones__all"><a href="${B}creation-site-internet-normandie/">Toute la Normandie</a></li></ul>`;
}

function faq(items) {
  return `<div class="faq">
${items.map(([q, a]) => `          <details class="faq__item"><summary><h3>${q}</h3><span class="faq__icon" aria-hidden="true"></span></summary><div class="faq__a"><p>${a}</p></div></details>`).join("\n")}
        </div>`;
}

function svcRows(B, list) {
  return `<ul class="svc">
${list.map((s) => `          <li><a class="svc__row" href="${B}${s.slug}/"><span class="svc__name">${s.name}</span><span class="svc__line">${s.line}</span><span class="svc__go" aria-hidden="true">${ARROW}</span></a></li>`).join("\n")}
        </ul>`;
}

function related(B, current) {
  return section({
    id: "services-lies", cls: "block--tight",
    title: "Les autres <em>services.</em>",
    content: svcRows(B, SERVICES.filter((s) => s.slug !== current)),
  });
}


/* ------------------------------------------------------------------ */
/* Ressources : articles                                               */
/* ------------------------------------------------------------------ */
const slugify = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const DATE_FR = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Mise en forme du texte des articles (voir l'en-tête de _src/articles.mjs)
function inline(B, t) {
  return esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<strong class="hl">$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, href) => /^https?:/.test(href)
      ? `<a href="${href}" target="_blank" rel="noopener">${txt}</a>`
      : `<a href="${B}${href.replace(/^\//, "")}">${txt}</a>`);
}
function md(B, src) {
  const out = [], toc = [];
  const blocks = src.trim().split(/\n\s*\n/);
  for (const raw of blocks) {
    const b = raw.trim();
    const lines = b.split("\n").map((l) => l.trim());
    if (b.startsWith("## ")) {
      const t = b.slice(3).trim(), id = slugify(t);
      toc.push([id, t]);
      out.push(`<h2 id="${id}">${inline(B, t)}</h2>`);
    } else if (b.startsWith("### ")) {
      out.push(`<h3>${inline(B, b.slice(4).trim())}</h3>`);
    } else if (lines.every((l) => l.startsWith("- "))) {
      out.push(`<ul>${lines.map((l) => `<li>${inline(B, l.slice(2))}</li>`).join("")}</ul>`);
    } else if (lines.every((l) => /^\d+\.\s/.test(l))) {
      out.push(`<ol>${lines.map((l) => `<li>${inline(B, l.replace(/^\d+\.\s/, ""))}</li>`).join("")}</ol>`);
    } else if (lines.every((l) => l.startsWith(">"))) {
      out.push(`<blockquote class="post__note"><p>${inline(B, lines.map((l) => l.replace(/^>\s?/, "")).join(" "))}</p></blockquote>`);
    } else if (lines.every((l) => l.startsWith("|"))) {
      const cells = (l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [head, , ...rows] = lines;
      out.push(`<div class="post__table"><table><thead><tr>${cells(head).map((c) => `<th scope="col">${inline(B, c)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${cells(r).map((c, i) => i === 0 ? `<th scope="row">${inline(B, c)}</th>` : `<td>${inline(B, c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else {
      out.push(`<p>${inline(B, lines.join(" "))}</p>`);
    }
  }
  return { html: out.join("\n          "), toc };
}

// Titre découpé en lignes courtes, la dernière en orange comme sur les autres pages
function titleLines(t, max = 24) {
  const words = t.split(" "), lines = [];
  let cur = "";
  for (const w of words) {
    if (cur && (cur + " " + w).length > max && w !== "?" && w !== ":") { lines.push(cur); cur = w; }
    else cur = cur ? cur + " " + w : w;
  }
  lines.push(cur);
  lines[lines.length - 1] = `<em>${lines[lines.length - 1]}</em>`;
  return lines;
}

const READ_ICO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
function postCards(B, list) {
  return `<ul class="reads">
${list.map((a) => `          <li><a class="reads__card" href="${B}ressources/${a.slug}/">
            <span class="reads__cat">${a.cat}</span>
            <strong class="reads__title">${a.title}</strong>
            <span class="reads__desc">${a.desc}</span>
            <span class="reads__meta">${READ_ICO}${a.read} min de lecture<span class="reads__go" aria-hidden="true">${ARROW}</span></span>
          </a></li>`).join("\n")}
        </ul>`;
}
const art = (slug) => ARTICLES.find((a) => a.slug === slug);
function reads(B, slugs, title = "À lire <em>aussi.</em>", intro = "Des conseils concrets, à appliquer vous-même dès cette semaine.") {
  return section({ id: "a-lire", cls: "block--tight", title, intro, content: postCards(B, slugs.map(art)) });
}

const QUIZ = [
  { q: "Sur un téléphone, votre site donne-t-il envie de vous appeler ?", o: ["Oui, il est clair et rapide", "Il s'affiche, sans plus", "Je n'ai pas de site, ou il est illisible"],
    tip: "Un site pensé d'abord pour le téléphone, avec votre numéro, vos horaires et votre adresse à portée de pouce.", link: "creation-site-internet/", label: "Création de site" },
  { q: "Tapez votre métier suivi de votre ville sur Google. Où apparaissez-vous ?", o: ["Dans les premiers résultats ou sur la carte", "Plus bas, ou je ne sais pas", "Nulle part"],
    tip: "Une fiche Google complète et des pages pensées pour votre ville, pour sortir là où vos clients cherchent.", link: "referencement-local/", label: "Référencement local" },
  { q: "Combien d'avis Google vos clients vous ont-ils laissés ?", o: ["Plus de vingt, dont des récents", "Quelques-uns", "Aucun ou presque"],
    tip: "Demander un avis à chaque client content. Vos futurs clients les lisent avant d'appeler.", link: "referencement-local/", label: "Référencement local" },
  { q: "Combien de temps passez-vous chaque semaine à relancer, rappeler ou recopier ?", o: ["Presque rien", "Quelques heures", "Trop, je ne compte plus"],
    tip: "Faire tourner seules vos relances, vos rappels et vos saisies, pour rendre ces heures à votre métier.", link: "automatisation/", label: "Automatisation" },
  { q: "D'où viennent vos nouveaux clients ?", o: ["Souvent d'internet", "Surtout du bouche-à-oreille", "Je ne sais pas vraiment"],
    tip: "Un site qui prend le relais de votre réputation : la personne à qui on vous recommande vous cherche d'abord sur Google.", link: "creation-site-internet/", label: "Création de site" },
];
function quiz(B) {
  return `<section class="quiz" id="autodiagnostic" aria-labelledby="quiz-title">
      <div class="wrap quiz__grid">
        <div class="quiz__head">
          <h2 class="h-xl split" id="quiz-title">Votre présence en ligne<br /><em>en une minute.</em></h2>
          <p>Cinq questions, une réponse franche, tout de suite. Pas d'inscription, pas de formulaire : ${hl("un premier constat")}, avant le diagnostic offert.</p>
        </div>
        <form class="quiz__form" data-quiz novalidate>
${QUIZ.map((it, i) => `          <fieldset class="quiz__q" data-tip="${esc(it.tip)}" data-link="${B}${it.link}" data-label="${esc(it.label)}">
            <legend><span class="quiz__n">${i + 1}</span>${it.q}</legend>
            <div class="quiz__opts">
${it.o.map((o, k) => `              <label class="quiz__opt"><input type="radio" name="q${i}" value="${2 - k}"><span>${o}</span></label>`).join("\n")}
            </div>
          </fieldset>`).join("\n")}
          <div class="quiz__foot">
            <p class="quiz__count" data-quiz-count aria-live="polite">0 réponse sur 5</p>
            <button class="btn btn--signal" type="submit" data-quiz-submit disabled><span>Voir mon résultat</span>${ARROW}</button>
          </div>
        </form>
        <div class="quiz__result" data-quiz-result hidden tabindex="-1" aria-live="polite">
          <div class="quiz__score"><span data-quiz-score>0</span><small>/10</small></div>
          <h3 data-quiz-title></h3>
          <p data-quiz-text></p>
          <ol class="quiz__tips" data-quiz-tips></ol>
          <div class="quiz__actions">
            <a class="btn btn--signal" data-quiz-mail href="${MAILTO}"><span>Réserver mon diagnostic offert</span>${ARROW}</a>
            <a class="btn btn--line" href="${TEL}"><span>Appeler le ${PHONE}</span></a>
            <button class="quiz__redo" type="button" data-quiz-redo>Refaire le test</button>
          </div>
        </div>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ */
/* Visuels des en-têtes                                                */
/* ------------------------------------------------------------------ */
const img = (B, src, alt, w = 1280, h = 800, extra = "") => `<img src="${B}${src}" alt="${esc(alt)}" width="${w}" height="${h}"${extra}>`;

const visStack = (B, a, b) => `<div class="stack">
          <figure class="stack__a">${img(B, "assets/img/web/" + a[0], a[1], 1280, 800, ' fetchpriority="high"')}</figure>
          <figure class="stack__b">${img(B, "assets/img/web/" + b[0], b[1], 1280, 800, ' loading="lazy"')}</figure>
        </div>`;

const visWipe = (B) => `<div class="wipe" aria-hidden="true">
          <img class="wipe__old" src="${B}assets/img/web/rmc-batiment-1.webp" alt="" width="1280" height="800">
          <div class="wipe__new"><img src="${B}assets/img/web/rmc-batiment-1.webp" alt="" width="1280" height="800"></div>
          <span class="wipe__bar"></span>
        </div>`;

const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>';
const visSearch = () => `<div class="search" data-search>
          <div class="search__bar"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg><span class="search__q" data-search-q>plombier Montivilliers</span><i class="search__caret"></i></div>
          <ol class="search__list">
            <li class="search__hit is-you"><span class="search__pin"></span><div><b data-search-name>Votre entreprise</b><span class="search__stars">${STAR.repeat(5)}<em>Ouvert</em></span><span class="search__meta" data-search-meta>Plombier · Montivilliers</span></div><span class="search__call">Appeler</span></li>
            <li class="search__hit"><span class="search__pin"></span><div><b class="search__ghost"></b><span class="search__ghost search__ghost--s"></span></div></li>
            <li class="search__hit"><span class="search__pin"></span><div><b class="search__ghost"></b><span class="search__ghost search__ghost--s"></span></div></li>
          </ol>
          <p class="search__note">Illustration</p>
        </div>`;

const visCards = (B) => `<div class="cards">
          <figure class="cards__a">${img(B, "assets/img/cartes/metriks-carte-recto.webp", "Carte de visite MetriKs, recto", 1005, 650, ' fetchpriority="high"')}</figure>
          <figure class="cards__b">${img(B, "assets/img/cartes/metriks-carte-verso.webp", "Carte de visite MetriKs, verso", 1005, 650)}</figure>
          <p class="cards__cap">Les cartes de visite MetriKs</p>
        </div>`;

const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const visPortal = () => `<div class="portal" data-portal>
          <div class="portal__top"><span class="wordmark">Metri<span class="k">K</span>s</span><span>Espace client</span><em>Aperçu</em></div>
          <div class="portal__body">
            <div class="portal__progress">
              <div class="portal__row"><b>Votre site</b><span><span data-portal-pct>0</span> %</span></div>
              <div class="portal__bar"><i data-portal-bar></i></div>
              <ol class="portal__steps">
                <li class="is-done">Diagnostic</li><li class="is-done">Maquette</li><li class="is-now">Développement</li><li>Mise en ligne</li>
              </ol>
            </div>
            <div class="portal__asks">
              <p class="portal__label">Éléments demandés</p>
              <ul>
                <li class="is-done"><span class="portal__check">${CHECK}</span>Logo en haute définition</li>
                <li class="is-done"><span class="portal__check">${CHECK}</span>Textes de la page Services</li>
                <li data-portal-ask><span class="portal__check">${CHECK}</span>Photos de l'équipe<em>Déposer</em></li>
              </ul>
            </div>
            <div class="portal__chat">
              <p class="portal__label">Messages</p>
              <p class="portal__msg portal__msg--you">On peut ajouter nos horaires d'été ?</p>
              <p class="portal__msg portal__msg--mk">C'est en ligne sur la page Contact. Dites-moi si ça vous va.</p>
            </div>
          </div>
        </div>`;

const visApp = () => `<div class="app" aria-hidden="true">
          <div class="app__top"><span class="app__dot"></span><b>Suivi des chantiers</b><span class="app__search">Rechercher un client</span></div>
          <div class="app__board">
            <div class="app__col"><p>Devis envoyés <i>3</i></p>
              <div class="app__card"><b>Cuisine</b><span>Harfleur</span><em class="app__tag">J+3 · relancé</em></div>
              <div class="app__card"><b>Toiture</b><span>Le Havre</span></div>
              <div class="app__card app__card--ghost"></div>
            </div>
            <div class="app__col"><p>Acceptés <i>2</i></p>
              <div class="app__card app__card--move"><b>Salle de bain</b><span>Montivilliers</span><em class="app__tag app__tag--ok">Signé</em></div>
              <div class="app__card"><b>Terrasse</b><span>Épouville</span></div>
            </div>
            <div class="app__col"><p>En cours <i>2</i></p>
              <div class="app__card"><b>Façade</b><span>Octeville-sur-Mer</span><span class="app__bar"><i style="width:70%"></i></span></div>
              <div class="app__card"><b>Isolation</b><span>Sainte-Adresse</span><span class="app__bar"><i style="width:35%"></i></span></div>
            </div>
          </div>
        </div>`;

const FLOW = [
  ["Devis sans réponse depuis 3 jours", "Relance polie envoyée au client"],
  ["Rendez-vous demain à 14 h", "Rappel envoyé par SMS"],
  ["Commande reçue par e-mail", "Ajoutée au tableau de suivi"],
  ["Prestation terminée", "Lien vers votre fiche Google envoyé"],
];
const visFlow = () => `<div class="flow" aria-hidden="true">
          <p class="flow__kw"><span class="flow__live"></span>Automatisations actives</p>
          <ol>
${FLOW.map(([a, b], i) => `            <li style="--i:${i}"><span class="flow__when">${a}</span><span class="flow__do"><span class="portal__check">${CHECK}</span>${b}</span></li>`).join("\n")}
          </ol>
          <p class="flow__foot">Ce matin, <b>4 tâches</b> faites sans vous.</p>
        </div>`;

const visPosters = (B) => {
  const pick = ["hac-vs-strasbourg", "stb-vs-svbd-30-09-25", "hac-handball-vs-hbpc"];
  return `<div class="fan">
${pick.map((f, i) => { const p = D.posters.find((x) => x.file === f); return `          <figure class="fan__${i}">${img(B, `assets/img/posters/${f}-640.webp`, `Affiche ${p.title} (${p.sport})`, 640, 800, i === 1 ? ' fetchpriority="high"' : "")}</figure>`; }).join("\n")}
        </div>`;
};

const visTicket = () => `<div class="ticket">
          <div class="ticket__main">
            <span class="wordmark">Metri<span class="k">K</span>s</span>
            <p class="ticket__title">Diagnostic offert</p>
            <dl>
              <div><dt>Durée</dt><dd>45 min</dd></div>
              <div><dt>Lieu</dt><dd>Sur place ou en visio</dd></div>
              <div><dt>Prix</dt><dd>Offert</dd></div>
              <div><dt>Engagement</dt><dd>Aucun</dd></div>
            </dl>
          </div>
          <div class="ticket__stub"><span>Admis</span></div>
        </div>`;

/* ------------------------------------------------------------------ */
/* Gabarit de page                                                     */
/* ------------------------------------------------------------------ */
// Alternance des fonds : blanc cassé puis anthracite, section après section.
// Les en-têtes, les affiches des clubs et le bloc contact gardent leur fond.
function tones(html) {
  let i = 0;
  return html.replace(/<(section|article) class="([^"]*)"/g, (m, tag, cls) => {
    if (/\b(hero|phero|contact|clubs|cases)\b/.test(cls)) return m;
    return `<${tag} class="${cls} ${i++ % 2 === 0 ? "tone-light" : "tone-graphite"}"`;
  });
}

function page({ slug, title, desc, current, main, schema = [], home = false, bandWords, ogType = "website" }) {
  const B = slug ? "../".repeat(slug.split("/").length) : "";
  const url = SITE + (slug ? slug + "/" : "");
  const website = { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: "MetriKs Agency", inLanguage: "fr-FR", publisher: { "@id": SITE + "#organization" } };
  const graph = [...schema];
  if (!graph.some(n => n["@id"] === ORG["@id"])) graph.push(ORG);
  if (!graph.some(n => n["@id"] === website["@id"])) graph.push(website);
  if (ogType === "article" && !graph.some(n => n["@id"] === SITE + "ressources/#blog")) graph.push({ "@type": "Blog", "@id": SITE + "ressources/#blog", url: SITE + "ressources/", name: "Ressources MetriKs", publisher: { "@id": ORG["@id"] } });
  graph.push({ "@type": "WebPage", "@id": url + "#webpage", url, name: title, description: desc, inLanguage: "fr-FR", isPartOf: { "@id": website["@id"] }, publisher: { "@id": ORG["@id"] } });
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/\n/g, "\n  ");
  return `<!doctype html>
<html lang="fr" data-style="harmonie"${B ? ` data-base="${B}"` : ""} data-page="${slug || "accueil"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="theme-color" content="#0b0d12" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${SITE}assets/img/og-image.jpg" />
  <meta property="og:locale" content="fr_FR" />
  <meta property="og:site_name" content="MetriKs Agency" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="MetriKs Agency – agence web près du Havre" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${SITE}assets/img/og-image.jpg" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="${B}assets/img/favicon.svg" type="image/svg+xml" />
  <link rel="icon" href="${B}assets/img/favicon-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="${B}assets/img/apple-touch-icon.png" />
  <script type="application/ld+json">
  ${ld}
  </script>
  <link rel="preload" href="${B}assets/fonts/TacticSansExd-Lgt.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="${B}assets/fonts/archivo-var.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="${B}assets/css/main.css" />
  <script>
    document.documentElement.classList.add("js");
    (function () {
      var q = new URLSearchParams(location.search), h = document.documentElement;
      if (q.get("palette")) h.setAttribute("data-palette", q.get("palette"));
      if (q.get("style")) h.setAttribute("data-style", q.get("style"));
    })();
    setTimeout(function () { var c = document.querySelector(".curtain"); if (c && !window.gsap) c.remove(); }, 4000);
  </script>
</head>
<body>
  <a class="skip" href="#contenu">Aller au contenu</a>

  <div class="curtain" aria-hidden="true">
    <div class="curtain__word"><span>Metri</span><span class="k">K</span><span>s</span></div>
    <div class="curtain__bar"><i></i></div>
  </div>

  ${header(B, current || slug)}

  <main id="contenu">
    ${tones(main(B))}
  </main>

  ${footer(B)}

  ${LIGHTBOX}

  <div class="grain" aria-hidden="true"></div>

  <script src="${B}assets/js/gsap.min.js" defer></script>
  <script src="${B}assets/js/ScrollTrigger.min.js" defer></script>
  <script src="${B}assets/js/SplitText.min.js" defer></script>
  <script src="${B}assets/js/lenis.min.js" defer></script>
  <script src="${B}assets/js/data.js" defer></script>
  <script src="${B}assets/js/main.js" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Schémas                                                             */
/* ------------------------------------------------------------------ */
const ORG = {
  "@type": "ProfessionalService",
  "@id": SITE + "#organization",
  name: "MetriKs Agency",
  description: "Agence web basée à Montivilliers, près du Havre : création et refonte de sites internet, référencement local, identité visuelle, logiciels sur mesure et automatisation pour les entreprises, commerces, artisans et clubs sportifs, partout en France.",
  url: SITE,
  image: SITE + "assets/img/og-image.jpg",
  logo: SITE + "assets/img/logos/metriks.png",
  email: EMAIL,
  telephone: "+33 6 47 96 20 37",
  contactPoint: { "@type": "ContactPoint", telephone: "+33 6 47 96 20 37", email: EMAIL, contactType: "customer service", areaServed: "FR", availableLanguage: "French" },
  address: { "@type": "PostalAddress", addressLocality: "Montivilliers", postalCode: "76290", addressRegion: "Normandie", addressCountry: "FR" },
  geo: { "@type": "GeoCoordinates", latitude: 49.5453, longitude: 0.1883 },
  areaServed: [
    { "@type": "City", name: "Montivilliers" }, { "@type": "City", name: "Le Havre" }, { "@type": "City", name: "Harfleur" },
    { "@type": "City", name: "Gonfreville-l'Orcher" }, { "@type": "City", name: "Octeville-sur-Mer" },
    { "@type": "AdministrativeArea", name: "Seine-Maritime" }, { "@type": "AdministrativeArea", name: "Normandie" }, { "@type": "Country", name: "France" },
  ],
  knowsAbout: ["Création de site internet", "Refonte de site web", "Référencement local", "Identité visuelle", "Logiciel sur mesure", "CRM", "Portail client", "Automatisation des tâches"],
};
const crumbsLd = (slug, name, trail = []) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Accueil", item: SITE },
    ...trail.map(([h, t], i) => ({ "@type": "ListItem", position: i + 2, name: t, item: SITE + h })),
    { "@type": "ListItem", position: trail.length + 2, name, item: SITE + slug + "/" },
  ],
});
const serviceLd = (slug, name, desc) => ({
  "@type": "Service", name, description: desc, url: SITE + slug + "/",
  provider: { "@id": SITE + "#organization" },
  areaServed: [{ "@type": "City", name: "Le Havre" }, { "@type": "City", name: "Montivilliers" }, { "@type": "Country", name: "France" }],
});
const faqLd = (items) => ({
  "@type": "FAQPage",
  mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: strip(q), acceptedAnswer: { "@type": "Answer", text: strip(a) } })),
});

/* ------------------------------------------------------------------ */
/* PAGES                                                               */
/* ------------------------------------------------------------------ */
const pages = [];

/* ---------------- Accueil ---------------- */
pages.push({
  slug: "",
  home: true,
  lastmod: "2026-12-28",
  title: "Agence web Le Havre et Montivilliers | MetriKs Agency",
  desc: "Création de sites internet et référencement local au Havre et à Montivilliers. Découvrez nos réalisations et demandez un devis. Diagnostic offert.",
  schema: [ORG, { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: "MetriKs Agency", inLanguage: "fr-FR", publisher: { "@id": SITE + "#organization" } }],
  main: (B) => `<!-- HERO -->
    <section class="hero" id="top" aria-labelledby="hero-title">
      <canvas class="hero__gl" aria-hidden="true"></canvas>
      <div class="hero__fallback" aria-hidden="true">
        <div class="services__screen" data-mock="1"></div>
        <div class="services__screen services__screen--b" data-mock="0"></div>
      </div>
      <div class="hero__shade" aria-hidden="true"></div>

      <div class="hero__inner">
        <h1 class="hero__title" id="hero-title">
          <span class="line"><span>Vous faites</span></span>
          <span class="line"><span>du beau travail.</span></span>
          <span class="line line--accent"><span><em>Montrez-le.</em></span></span>
        </h1>
        <div class="hero__foot">
          <div class="hero__lead">
            <p class="hero__for">Pour les <span class="rotator" data-rotator><span>restaurants</span></span></p>
            <p>Vous avez mis des années à bâtir votre savoir-faire. MetriKs lui construit ${hl("un site à sa hauteur")}, celui dont vous donnerez l'adresse avec fierté. Création de sites internet à Montivilliers, près du Havre, pour toute la France.</p>
          </div>
          <div class="hero__actions">
            ${btn(B + "contact/", "Réserver mon diagnostic offert")}
            ${btn(B + "realisations/", "Voir les réalisations", "line")}
          </div>
        </div>
      </div>

      <p class="hero__aerial" aria-hidden="true">
        <span>Sites web et identité visuelle.</span>
        <span>Une seule adresse : Metri<em>K</em>s.</span>
      </p>

      <div class="hero__ticker" aria-hidden="true">
        <span>Glissez pour faire tourner la galerie</span>
        <span class="hero__scroll"><i></i></span>
      </div>
    </section>

    ${band(["Création de site internet", "Refonte", "Référencement local", "Identité visuelle", "Espace client"])}

    <!-- MANIFESTE -->
    <section class="manifesto" aria-label="Pourquoi votre site compte">
      <div class="wrap">
        <p class="manifesto__text" data-words>Ce soir, quelqu'un cherche votre métier sur son téléphone, depuis son canapé. Votre accueil, votre sourire, la qualité de votre travail : il n'en sait rien. Il ouvre votre site. <em>Trois secondes plus tard,</em> il sait s'il vous appelle.</p>
        <p class="manifesto__end">MetriKs travaille sur ces trois secondes. ${hl("Le reste, vous savez déjà le faire.")}</p>
      </div>
    </section>

    <!-- SERVICES -->
    <section class="services" id="services" aria-labelledby="services-title">
      <div class="wrap services__grid">
        <div class="services__aside">
          <h2 class="h-xl split" id="services-title">Être trouvé.<br /><em>Être choisi.</em></h2>
          <p class="services__intro">Avant le premier coup de fil, MetriKs soigne ce qu'on trouve sur Google et ${hl("ce qu'on ressent en découvrant votre site.")} Après, elle vous rend du temps : vos outils et vos tâches répétitives travaillent pour vous.</p>
          <div class="services__screens" aria-hidden="true">
            <div class="services__screen" data-mock="0"></div>
            <div class="services__screen services__screen--b" data-mock="1"></div>
          </div>
        </div>
        <div class="services__main">
          ${svcRows(B, SERVICES)}
        </div>
      </div>
    </section>

    <!-- REALISATIONS -->
    <section class="sites" id="realisations" aria-labelledby="sites-title">
      <div class="wrap">
        <div class="sites__head">
          <h2 class="h-xl split" id="sites-title">Des sites qui font<br />sonner le <em>téléphone.</em></h2>
          <p>À Montivilliers, le site de l'<a class="prose-link" href="${B}realisations/#case-institut-beaute-montivilliers">Institut de Beauté</a> mène des soins à la réservation. Pour <a class="prose-link" href="${B}realisations/#case-gilles-peinture">Gilles Peinture</a>, près de Fécamp, la galerie montre les chantiers avant de demander un devis.</p>
        </div>
        <ol class="projects" data-projects></ol>
        <div class="more">${btn(B + "realisations/", "Toutes les réalisations", "line")}${btn(B + "contact/#devis", "Demander un devis")}</div>
      </div>
      <div class="preview" aria-hidden="true"><div class="preview__inner"></div></div>
    </section>

    <!-- METHODE -->
    <section class="plan" id="methode" aria-labelledby="plan-title">
      <div class="wrap">
        <div class="sites__head">
          <h2 class="h-xl split" id="plan-title">Vous savez toujours<br />où en est <em>votre site.</em></h2>
          <p>Avec MetriKs, vous avez votre propre espace client. ${hl("Vous suivez l'avancée en direct")}, vous envoyez vos photos et vous posez vos questions au même endroit.</p>
        </div>
        <div class="timeline">
          <div class="timeline__track" aria-hidden="true"><i data-timeline></i></div>
          <ol class="timeline__steps">
            <li class="step"><span class="step__min">Étape 1</span><h3>Diagnostic offert</h3><p>45 minutes pour parler de vous, de vos clients et de ce qui vous freine.</p></li>
            <li class="step"><span class="step__min">Étape 2</span><h3>Maquette</h3><p>Vous voyez votre futur site ${hl("avant la moindre ligne de code.")}</p></li>
            <li class="step"><span class="step__min">Étape 3</span><h3>Développement</h3><p>Vous suivez chaque avancée depuis votre espace client.</p></li>
            <li class="step"><span class="step__min">Étape 4</span><h3>Mise en ligne et suivi</h3><p>Votre site part en ligne. MetriKs ${hl("reste joignable")} depuis votre espace.</p></li>
          </ol>
        </div>
        <div class="more">${btn(B + "methode/", "La méthode et l'espace client", "line")}</div>
      </div>
    </section>

    <!-- CLUBS SPORTIFS -->
    <section class="clubs" id="clubs" aria-labelledby="clubs-title">
      <div class="wrap clubs__head">
        <h2 class="h-xl split" id="clubs-title">Les clubs aussi<br />ont leur <em>vitrine.</em></h2>
        <p>Le jour de match, vos supporters découvrent votre affiche avant d'entrer dans le stade. MetriKs la dessine pour qu'ils aient ${hl("hâte d'y être.")} Affiches, rebranding complet et site du club.</p>
      </div>
      <div class="reel" data-reel aria-label="Affiches sport réalisées par MetriKs">
        <div class="reel__track" data-reel-track></div>
      </div>
      <div class="wrap more">${btn(B + "clubs-sportifs/", "Voir le travail pour les clubs", "line")}</div>
    </section>

    <!-- RESSOURCES -->
    ${section({
      id: "ressources", title: "Ce qu'il faut savoir,<br /><em>sans jargon.</em>",
      intro: `Prix d'un site, fiche Google, avis clients : MetriKs répond aux questions que vous vous posez, ${hl("avec des conseils à appliquer seul.")}`,
      content: `${postCards(B, [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3))}
        <div class="more">${btn(B + "ressources/", "Tous les articles", "line")}</div>`,
    })}

    <!-- CONTACT -->
    ${contactCta(B)}`,
});

/* ---------------- Création de site ---------------- */
const creaFaq = [
  ["Combien coûte la création d'un site internet ?", "Le prix dépend du nombre de pages et des fonctionnalités dont vous avez besoin. Après le diagnostic offert, MetriKs vous envoie un devis clair, sans engagement."],
  ["Combien de temps faut-il pour créer mon site ?", "Le délai dépend de la taille du site et du temps qu'il faut pour réunir vos textes et vos photos. MetriKs vous donne un calendrier dès le départ, et vous suivez chaque étape dans votre espace client."],
  ["Je ne suis pas en Normandie. MetriKs peut-il créer mon site ?", "Oui. MetriKs est basé à Montivilliers, près du Havre, et travaille avec des entreprises partout en France. Les rendez-vous se font en visio et le suivi passe par votre espace client."],
  ["Pourquoi choisir une agence web près du Havre ?", "Vous gardez un interlocuteur qui connaît votre ville et vos clients. MetriKs vous rencontre, comprend votre métier et reste joignable après la mise en ligne, au téléphone comme dans votre espace client."],
  ["Mon site sera-t-il visible sur Google ?", "MetriKs construit chaque site sur les bases du référencement : une structure propre, des titres et des descriptions soignés, des pages rapides. Pour être plus facile à trouver dans votre ville, découvrez le <a href=\"../referencement-local/\">référencement local</a>."],
];
pages.push({
  slug: "creation-site-internet",
  lastmod: "2026-12-14",
  title: "Création de site internet au Havre et à Montivilliers | MetriKs",
  desc: "Sites vitrines sur mesure pour artisans et commerçants au Havre et à Montivilliers. Découvrez nos réalisations et demandez un devis personnalisé.",
  schema: [crumbsLd("creation-site-internet", "Création de site internet"), serviceLd("creation-site-internet", "Création de site internet", "Création de sites internet vitrines sur-mesure, rapides et pensés pour le mobile."), faqLd(creaFaq)],
  main: (B) => `${phero({
    B, kind: "stack", kw: "Création de site internet au Havre", crumb: "Création de site internet",
    lines: ["Un site qui", "vous <em>ressemble.</em>"],
    lead: `Votre site parle à votre place quand vous êtes sur un chantier, en cuisine ou avec une cliente. MetriKs le dessine pour qu'il donne la même impression que vous en vrai : ${hl("celle d'un pro à qui on a envie de confier son projet.")}`,
    ctas: btn(B + "contact/#devis", "Demander un devis") + btn(B + "realisations/", "Voir les réalisations", "line"),
    visual: visStack(B, ["institut-beaute-montivilliers-1.webp", "Site de l'Institut de Beauté de Montivilliers"], ["rmc-batiment-1.webp", "Site de RMC Bâtiment"]),
  })}

    ${band(["Sur-mesure", "Pensé pour le téléphone", "Rapide", "Visible sur Google", "Espace client"])}

    ${feel({
      id: "impression",
      title: "Trois secondes pour <em>convaincre.</em>",
      body: [
        `Votre futur client regarde votre site avant de le lire. Les photos, les couleurs et la place de votre numéro lui disent en un instant ${hl("s'il peut vous faire confiance.")}`,
        "MetriKs part de ce que vous faites de mieux et le met en scène. Vos chantiers, vos plats, vos soins : ce sont eux qui convainquent. Le site leur donne toute la place.",
      ],
    })}

    ${feel({
      id: "le-havre",
      title: "Au Havre et à Montivilliers,<br /><em>à deux pas de chez vous.</em>",
      body: [
        `MetriKs est installé à Montivilliers, aux portes du Havre. Vous préférez parler de votre projet en face ? MetriKs peut venir vous voir ${hl("dans votre boutique, votre atelier ou votre cabinet.")}`,
        `Deux besoins, deux sites : chez l'<a class="prose-link" href="${B}realisations/#case-institut-beaute-montivilliers">Institut de Beauté de Montivilliers</a>, on passe des soins à la réservation. Chez <a class="prose-link" href="${B}realisations/#case-gilles-peinture">Gilles Peinture</a>, près de Fécamp, on voit les chantiers avant de demander un devis.`,
        `Vous voulez savoir ce que votre projet coûterait ? Après le diagnostic offert, MetriKs vous propose un devis adapté à vos pages et à vos besoins. Voici <a class="prose-link" href="${B}ressources/prix-site-internet-artisan-commercant/">les éléments qui font varier le prix</a>.`,
      ],
      aside: zones(B),
    })}

    ${section({
      id: "benefices", title: "Ce que votre site<br /><em>change pour vous.</em>",
      intro: "Un site MetriKs se voit, et il se ressent aussi dans votre quotidien.",
      content: offer([
        ["Vous donnez l'adresse avec fierté", `Un design dessiné pour votre métier, à partir de zéro. ${hl("Il ne ressemble à aucun autre site")} de votre ville.`],
        ["On vous appelle en un geste", `MetriKs pense votre site d'abord pour le téléphone : votre numéro, vos horaires et votre adresse restent ${hl("à portée de pouce.")}`],
        ["Vos visiteurs restent", `MetriKs code chaque site à la main, sans surcharge. Les pages s'affichent ${hl("en un clin d'œil")} et vos visiteurs n'ont pas le temps de partir.`],
        ["Les bases du référencement sont en place", `Titres, textes, structure : MetriKs prépare votre référencement ${hl("dès la conception du site.")}`],
      ]),
    })}

    ${section({
      id: "metiers", title: "Votre métier,<br /><em>votre site.</em>",
      intro: "Un restaurateur et un maçon n'attendent pas la même chose de leur site. MetriKs part des questions que se posent vos clients.",
      content: `<ul class="sectors__list">
            <li><strong>Restaurants et bars</strong><small>Carte, réservation, avis clients</small></li>
            <li><strong>Artisans et BTP</strong><small>Chantiers réalisés, devis, zone d'intervention</small></li>
            <li><strong>Beauté et <span class="nw">bien-être</span></strong><small>Prestations, tarifs, prise de rendez-vous</small></li>
            <li><strong>Commerces</strong><small>Horaires, produits, itinéraire</small></li>
            <li><strong>Professions libérales</strong><small>Expertise, confiance, prise de contact</small></li>
            <li class="sectors__club"><a href="${B}clubs-sportifs/"><strong>Clubs sportifs</strong><small>Affiches, identité, site du club</small><span class="sectors__go" aria-hidden="true">${ARROW}</span></a></li>
          </ul>`,
    })}

    <section class="sites sites--inner" aria-labelledby="sites-title">
      <div class="wrap">
        <div class="sites__head">
          <h2 class="h-xl split" id="sites-title">Ils ont franchi <em>le pas.</em></h2>
          <p>Des entreprises et un club en Normandie. ${hl("Chaque site répond à un besoin différent.")}</p>
        </div>
        <ol class="projects" data-projects></ol>
      </div>
      <div class="preview" aria-hidden="true"><div class="preview__inner"></div></div>
    </section>

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(creaFaq) })}

    ${reads(B, ["prix-site-internet-artisan-commercant", "site-artisan-elements-indispensables", "site-internet-artisan-le-havre"])}

    ${related(B, "creation-site-internet")}

    ${contactCta(B)}`,
});

/* ---------------- Création de site en Normandie ---------------- */
const normFaq = [
  ["Une agence web normande, qu'est-ce que ça change ?", "Vous parlez à quelqu'un qui connaît votre région et vos clients. Vous gardez le même interlocuteur du premier rendez-vous au suivi, et vous pouvez le joindre au téléphone."],
  ["MetriKs travaille-t-il à Rouen, Caen ou Cherbourg ?", "Oui. MetriKs accompagne des entreprises dans toute la Normandie. Les rendez-vous se font sur place autour du Havre et en visio ailleurs, et vous suivez votre projet depuis votre espace client."],
  ["Mon site sera-t-il visible dans ma ville ?", "Chaque site MetriKs part sur les bases du référencement. Pour ressortir dans votre ville et sur Google Maps, MetriKs travaille aussi votre fiche Google, vos avis et des pages pour vos communes. Voir le <a href=\"../referencement-local/\">référencement local</a>."],
  ["Combien coûte un site internet en Normandie ?", "Le prix dépend du nombre de pages et de vos besoins, pas de votre ville. Après le diagnostic offert, MetriKs vous envoie un devis clair, sans engagement."],
];
pages.push({
  slug: "creation-site-internet-normandie",
  title: "Création de site internet en Normandie · MetriKs",
  desc: "Création de site internet sur-mesure en Normandie, du Havre à Rouen, Caen ou Évreux. Une agence normande, un site rapide et visible sur Google.",
  schema: [
    crumbsLd("creation-site-internet-normandie", "Création de site internet en Normandie"),
    {
      "@type": "Service", name: "Création de site internet en Normandie",
      description: "Création de sites internet sur-mesure pour les entreprises de Normandie : Seine-Maritime, Eure, Calvados, Manche et Orne.",
      url: SITE + "creation-site-internet-normandie/", provider: { "@id": SITE + "#organization" },
      areaServed: [{ "@type": "AdministrativeArea", name: "Normandie" }, { "@type": "City", name: "Le Havre" }, { "@type": "City", name: "Rouen" }, { "@type": "City", name: "Caen" }, { "@type": "City", name: "Évreux" }, { "@type": "City", name: "Cherbourg-en-Cotentin" }],
    },
    faqLd(normFaq),
  ],
  main: (B) => `${phero({
    B, kind: "stack", kw: "Création de site internet en Normandie", crumb: "Création de site en Normandie",
    lines: ["Ici, on vous connaît.", "Sur Google, <em>pas encore.</em>"],
    lead: `Le bouche-à-oreille vous a fait grandir. Aujourd'hui, vos futurs clients de Rouen, de Caen ou d'Évreux vous cherchent d'abord sur leur téléphone. MetriKs, agence web normande installée à Montivilliers, crée ${hl("le site qui prend le relais de votre réputation.")}`,
    ctas: btn(B + "contact/", "Réserver mon diagnostic") + btn(B + "realisations/", "Voir les réalisations", "line"),
    visual: visStack(B, ["rmc-batiment-3.webp", "Site de RMC Bâtiment, entreprise de maçonnerie à Évreux"], ["institut-beaute-montivilliers-3.webp", "Site de l'Institut de Beauté de Montivilliers"]),
  })}

    ${band(["Seine-Maritime", "Eure", "Calvados", "Manche", "Orne"])}

    ${feel({
      id: "reputation",
      title: "Le bouche-à-oreille<br /><em>passe par Google.</em>",
      body: [
        `Un client satisfait parle de vous. Son ami tape votre nom sur son téléphone avant d'appeler, et ${hl("il juge sur ce qu'il trouve.")}`,
        "Un site daté, ou pas de site du tout, fait douter même quand votre travail est excellent. MetriKs donne à votre réputation une vitrine à sa hauteur.",
      ],
    })}

    ${section({
      id: "departements", title: "Du Havre à Cherbourg,<br /><em>un seul interlocuteur.</em>",
      intro: "MetriKs accompagne les entreprises de toute la Normandie, avec le même espace client pour suivre chaque projet, où que vous soyez.",
      content: offer([
        ["Seine-Maritime", `Le Havre, Montivilliers, Rouen, Dieppe, Fécamp. MetriKs est installé ici : ${hl("les rendez-vous se font sur place.")}`],
        ["Eure", `Évreux, Vernon, Louviers, Bernay. ${hl("RMC Bâtiment, à Évreux,")} a confié la création de son site à MetriKs.`],
        ["Calvados", "Caen, Lisieux, Bayeux, Honfleur, Deauville. Les rendez-vous se font en visio, et vous suivez chaque étape dans votre espace client."],
        ["Manche et Orne", `Cherbourg, Saint-Lô, Granville, Alençon, Flers. Même méthode, même suivi : ${hl("la distance ne change rien à votre site.")}`],
      ]),
    })}

    ${section({
      id: "atouts", title: "Ce que votre site<br /><em>vous apporte ici.</em>",
      content: offer([
        ["Les visiteurs de passage vous trouvent", `Sur la côte comme en ville, une partie de vos clients découvre la région. Un site clair, bien placé sur Google et Google Maps, ${hl("les guide jusqu'à votre porte.")}`],
        ["Les habitants vous choisissent", `Face aux grandes enseignes, votre site montre ce qui vous distingue : ${hl("votre histoire, votre équipe et votre travail.")}`],
        ["Votre téléphone sonne pour de vrais projets", `Horaires, prestations, zone d'intervention : votre site répond aux questions simples. ${hl("Les appels qui arrivent sont des demandes sérieuses.")}`],
      ]),
    })}

    <section class="sites sites--inner" aria-labelledby="sites-title">
      <div class="wrap">
        <div class="sites__head">
          <h2 class="h-xl split" id="sites-title">Deux entreprises <em>normandes.</em></h2>
          <p>À Montivilliers et à Évreux, deux métiers différents et ${hl("deux sites qui leur ressemblent.")}</p>
        </div>
        <ol class="projects" data-projects></ol>
      </div>
      <div class="preview" aria-hidden="true"><div class="preview__inner"></div></div>
    </section>

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(normFaq) })}

    ${section({ id: "services-lies", cls: "block--tight", title: "Tous les <em>services.</em>", content: svcRows(B, SERVICES) })}

    ${contactCta(B)}`,
});

/* ---------------- Refonte ---------------- */
const refFaq = [
  ["Vais-je perdre mon référencement avec une refonte ?", "MetriKs relève toutes les pages de votre site actuel et redirige chaque ancienne adresse vers la nouvelle page qui lui correspond. Votre place sur Google suit votre nouveau site."],
  ["Est-ce que je garde mon nom de domaine ?", "Oui. Votre adresse reste la même : vos clients, vos cartes de visite et vos liens continuent de fonctionner."],
  ["Mon site actuel a été fait avec WordPress ou Wix. Est-ce un problème ?", "Non. MetriKs part de ce que vous avez, quel que soit l'outil utilisé, et reconstruit un site sur-mesure."],
  ["Combien coûte une refonte ?", "Le prix dépend de l'état de votre site et de ce que vous voulez changer. Le diagnostic offert permet de chiffrer la refonte, sans engagement."],
];
pages.push({
  slug: "refonte-site-internet",
  title: "Refonte de site internet Le Havre, Montivilliers · MetriKs",
  desc: "Votre site a vieilli ? MetriKs refait votre site internet sans perdre votre place sur Google. Au Havre, à Montivilliers et partout en France.",
  schema: [crumbsLd("refonte-site-internet", "Refonte de site internet"), serviceLd("refonte-site-internet", "Refonte de site internet", "Refonte complète de sites internet avec conservation du référencement."), faqLd(refFaq)],
  main: (B) => `${phero({
    B, kind: "wipe", kw: "Refonte de site internet au Havre", crumb: "Refonte de site internet",
    lines: ["Retrouvez la fierté", "de <em>votre site.</em>"],
    lead: `Vous hésitez à donner l'adresse de votre site ? MetriKs lui redonne une allure à la hauteur de votre travail, ${hl("sans perdre la place déjà gagnée sur Google.")}`,
    ctas: btn(B + "contact/", "Faire le diagnostic de mon site") + btn(B + "realisations/", "Voir les réalisations", "line"),
    visual: visWipe(B),
  })}

    ${band(["Nouvelle allure", "Référencement conservé", "Pensé pour le téléphone", "Même adresse", "Espace client"])}

    <section class="signs" aria-labelledby="signs-title">
      <div class="wrap">
        <h2 class="h-xl split" id="signs-title">Il est temps de changer<br /><em>si vous vous reconnaissez.</em></h2>
        <ul class="signs__list">
          <li><span class="signs__mark" aria-hidden="true"></span>Vous vous excusez en donnant l'adresse de votre site.</li>
          <li><span class="signs__mark" aria-hidden="true"></span>Sur téléphone, vos clients doivent zoomer pour vous lire.</li>
          <li><span class="signs__mark" aria-hidden="true"></span>Vos concurrents ont l'air plus sérieux que vous, alors que vous travaillez mieux.</li>
          <li><span class="signs__mark" aria-hidden="true"></span>Plus personne ne vous dit “je vous ai trouvé sur internet”.</li>
        </ul>
      </div>
    </section>

    ${section({
      id: "methode-refonte", title: "Une refonte<br /><em>sans rien perdre.</em>",
      intro: "Changer de site fait peur quand on a mis du temps à se faire une place. MetriKs garde ce qui marche et change le reste.",
      content: offer([
        ["Un état des lieux honnête", `MetriKs repère ce qui fonctionne sur votre site actuel : les pages que Google aime, les demandes qui arrivent. ${hl("Tout ça reste.")}`],
        ["Une nouvelle allure", `Un design actuel, pensé pour votre métier et pour le téléphone. Vos clients retrouvent ${hl("le pro qu'ils connaissent")} en vrai.`],
        ["Votre place sur Google protégée", `Chaque ancienne adresse renvoie vers la bonne page. Vos visiteurs et Google ${hl("ne tombent sur aucune page d'erreur.")}`],
        ["Un suivi en direct", `Vous voyez la nouvelle version avancer dans votre ${hl("espace client")} et vous validez chaque étape.`],
      ]),
    })}

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(refFaq) })}

    ${reads(B, ["refonte-site-sans-perdre-referencement", "site-artisan-elements-indispensables"])}

    ${related(B, "refonte-site-internet")}

    ${contactCta(B)}`,
});

/* ---------------- Référencement local ---------------- */
const seoFaq = [
  ["Qu'est-ce que le référencement local ?", "C'est le travail qui vous fait apparaître quand quelqu'un cherche votre métier dans une ville précise, sur Google et sur Google Maps."],
  ["En combien de temps voit-on des résultats ?", "Les premiers effets arrivent en quelques semaines ou quelques mois. Tout dépend de la concurrence dans votre métier et dans votre ville."],
  ["Ça marche en dehors du Havre ?", "Oui. MetriKs travaille le référencement de ses clients là où ils exercent : à Montivilliers, au Havre, à Rouen, à Marseille ou ailleurs."],
  ["Faut-il refaire mon site pour être mieux référencé ?", "Pas forcément. Le diagnostic offert permet de voir si votre site actuel peut progresser ou s'il vous freine."],
];
pages.push({
  slug: "referencement-local",
  title: "Référencement local Le Havre, Montivilliers · MetriKs",
  desc: "Soyez trouvé quand on cherche votre métier dans votre ville. MetriKs travaille votre site et votre fiche Google, au Havre, à Montivilliers et ailleurs.",
  schema: [crumbsLd("referencement-local", "Référencement local"), serviceLd("referencement-local", "Référencement local", "Référencement local sur Google et Google Maps : fiche d'établissement, pages locales, avis clients."), faqLd(seoFaq)],
  main: (B) => `${phero({
    B, kind: "search", kw: "Référencement local au Havre", crumb: "Référencement local",
    lines: ["Quand on vous cherche,", "<em>on vous trouve.</em>"],
    lead: `19 h, une fuite sous l'évier. Votre futur client sort son téléphone et tape votre métier suivi de sa ville. MetriKs ${hl("place votre nom sous ses yeux.")}`,
    ctas: btn(B + "contact/", "Réserver mon diagnostic") + btn(B + "#services", "Tous les services", "line"),
    visual: visSearch(),
  })}

    ${band(["Google", "Google Maps", "Fiche d'établissement", "Avis clients", "Votre ville"])}

    ${feel({
      id: "premiers",
      title: "Les premiers résultats<br /><em>reçoivent les appels.</em>",
      body: [
        `Votre client fait défiler quelques noms, puis il appelle. ${hl("Il s'arrête aux premiers résultats.")}`,
        "Si vous n'y êtes pas, il appelle quelqu'un d'autre, même si vous travaillez mieux. MetriKs vous aide à prendre la place que votre travail mérite.",
      ],
    })}

    ${section({
      id: "leviers", title: "Ce que MetriKs<br /><em>travaille pour vous.</em>",
      content: offer([
        ["Votre fiche Google soignée", `Photos, horaires, services, catégories : MetriKs complète votre fiche d'établissement pour qu'elle ${hl("donne envie de cliquer.")}`],
        ["Des pages pour vos villes", `Votre site parle des villes où vous travaillez, avec des contenus utiles. ${hl("Google comprend où vous proposer.")}`],
        ["Des avis qui rassurent", `MetriKs vous aide à récolter les avis de vos clients contents et à y répondre avec soin. ${hl("Vos futurs clients les lisent avant d'appeler.")}`],
        ["Un site rapide et propre", `Google préfère les sites rapides et bien construits. MetriKs soigne cette ${hl("technique invisible")} pour vous.`],
      ]),
    })}

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(seoFaq) })}

    ${reads(B, ["fiche-google-business-profile", "obtenir-avis-google"])}

    ${related(B, "referencement-local")}

    ${contactCta(B)}`,
});

/* ---------------- Identité visuelle ---------------- */
const idFaq = [
  ["Que contient une identité visuelle ?", "Un logo et ses variantes, une palette de couleurs, des typographies et les règles pour les utiliser. MetriKs y ajoute les supports dont vous avez besoin, comme vos cartes de visite."],
  ["Pouvez-vous moderniser mon logo actuel ?", "Oui. MetriKs peut faire évoluer votre logo sans perdre ce qui permet à vos clients de le reconnaître."],
  ["Mon site et mon identité peuvent-ils être faits ensemble ?", "Oui, et c'est le plus simple : votre site reprend votre identité dès sa conception, et tout parle d'une seule voix."],
];
pages.push({
  slug: "identite-visuelle",
  title: "Identité visuelle et logo Le Havre, Montivilliers · MetriKs",
  desc: "Logo, couleurs, typographies, cartes de visite : MetriKs crée des identités visuelles qu'on reconnaît au premier coup d'œil, pour entreprises et clubs.",
  schema: [crumbsLd("identite-visuelle", "Identité visuelle"), serviceLd("identite-visuelle", "Identité visuelle", "Création de logo, charte graphique et supports imprimés."), faqLd(idFaq)],
  main: (B) => `${phero({
    B, kind: "cards", kw: "Identité visuelle au Havre", crumb: "Identité visuelle",
    lines: ["Une image", "qu'on <em>reconnaît.</em>"],
    lead: `Votre logo sur la camionnette, votre carte posée sur un comptoir, votre page Instagram. Chaque fois qu'on croise votre nom, ${hl("on doit penser à vous et à personne d'autre.")}`,
    ctas: btn(B + "contact/", "Parler de mon identité") + btn(B + "clubs-sportifs/", "Voir les rebrandings", "line"),
    visual: visCards(B),
  })}

    ${band(["Logo", "Couleurs", "Typographies", "Cartes de visite", "Supports imprimés"])}

    ${feel({
      id: "confiance",
      title: "La confiance commence<br /><em>avant la rencontre.</em>",
      body: [
        `Un client qui voit une image soignée imagine un travail soigné. ${hl("Il vous choisit avant même de vous parler.")}`,
        "MetriKs construit votre identité à partir de votre histoire, de vos clients et de votre façon de travailler. Vous vous y reconnaissez dès le premier regard.",
      ],
    })}

    ${section({
      id: "contenu-identite", title: "Tout ce qui porte<br /><em>votre nom.</em>",
      content: offer([
        ["Un logo qui vous raconte", `Pensé pour rester lisible partout, ${hl("de l'enseigne à la photo de profil.")}`],
        ["Vos couleurs, vos typographies", "Une palette et des polices choisies pour votre métier, déclinées sur tous vos supports."],
        ["Des supports prêts à imprimer", `Cartes de visite, flyers, vitrine, véhicule : MetriKs livre ${hl("des fichiers prêts pour l'imprimeur.")}`],
        ["Un site dans la même lignée", `Votre identité et votre site ${hl("parlent d'une seule voix.")}`],
      ]),
    })}

    <section class="block" aria-labelledby="rebrand-title">
      <div class="wrap">
        <div class="block__head">
          <h2 class="h-xl split" id="rebrand-title">Des identités <em>complètes.</em></h2>
          <p>Pour les clubs sportifs, MetriKs a conçu des rebrandings entiers : couleurs, typographies et gabarits pour chaque publication.</p>
        </div>
        <ul class="trio">
${D.clubs.map((c) => `          <li><a href="${B}clubs-sportifs/"><figure class="poster">${img(B, `assets/img/clubs/${c.id}-${c.files[0]}-640.webp`, `Rebranding ${c.name}`, 640, 800, ' loading="lazy"')}</figure><span><b>${c.name}</b><small>${c.sport} · Rebranding</small></span></a></li>`).join("\n")}
        </ul>
      </div>
    </section>

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(idFaq) })}

    ${related(B, "identite-visuelle")}

    ${contactCta(B)}`,
});

/* ---------------- Logiciel sur mesure ---------------- */
const logFaq = [
  ["Un logiciel sur mesure, c'est réservé aux grandes entreprises ?", "Non. Un artisan, un commerce ou une PME y gagne autant : l'outil fait ce dont vous avez besoin, sans fonctions inutiles à payer ni à apprendre."],
  ["Pourquoi ne pas prendre un logiciel du marché ?", "Un logiciel du marché vous demande d'adopter sa façon de travailler. Un outil sur mesure part de la vôtre. Pendant le diagnostic offert, MetriKs vous dit franchement si un outil existant vous suffit."],
  ["Peut-on commencer petit ?", "Oui. MetriKs peut démarrer par l'essentiel, puis ajouter des fonctions au fil de vos besoins."],
  ["Combien de temps faut-il ?", "Tout dépend de l'outil. MetriKs vous donne un délai précis avec le devis, après le diagnostic."],
];
pages.push({
  slug: "logiciel-sur-mesure",
  title: "Logiciel sur mesure, CRM et portail client · MetriKs",
  desc: "CRM, portail client, outil interne : MetriKs transforme votre façon de travailler en logiciel sur mesure. Agence près du Havre, partout en France.",
  schema: [crumbsLd("logiciel-sur-mesure", "Logiciel sur mesure"), serviceLd("logiciel-sur-mesure", "Logiciel sur mesure", "Conception de logiciels métier sur mesure : CRM, portail client, outils internes, accessibles sur ordinateur, tablette et téléphone."), faqLd(logFaq)],
  main: (B) => `${phero({
    B, kind: "app", kw: "Logiciel sur mesure", crumb: "Logiciel sur mesure",
    lines: ["Votre méthode,", "<em>en logiciel.</em>"],
    lead: `Votre façon de suivre un chantier, un client ou une commande, vous l'avez inventée. Elle marche. Mais elle vit dans votre tête, un tableur et des post-it. MetriKs en fait ${hl("un outil que toute votre équipe utilise.")}`,
    ctas: btn(B + "contact/", "Parler de mon outil") + btn(B + "methode/", "Voir l'espace client MetriKs", "line"),
    visual: visApp(),
  })}

    ${band(["CRM", "Portail client", "Outil interne", "Suivi de dossiers", "Planning"])}

    ${feel({
      id: "absent",
      title: "Le jour où vous n'êtes pas là,<br /><em>tout continue.</em>",
      body: [
        `Aujourd'hui, la moindre question sur un dossier remonte jusqu'à vous. ${hl("Parce que tout est dans votre tête.")}`,
        "Un outil construit autour de votre méthode la rend visible et partagée. Votre équipe trouve la bonne information sans vous appeler. Vos clients savent où en est leur dossier. Et vous retrouvez des soirées.",
      ],
    })}

    ${section({
      id: "outils", title: "Ce que MetriKs<br /><em>construit pour vous.</em>",
      content: offer([
        ["Un CRM qui parle votre langue", `Vos clients, vos devis, vos relances, avec ${hl("vos étapes et vos mots")}, pas ceux d'un logiciel générique.`],
        ["Un portail pour vos clients", `Ils suivent leur dossier, envoient leurs documents et posent leurs questions ${hl("sans vous appeler.")}`],
        ["Les outils internes qui vous manquent", "Planning, suivi de chantier, bons d'intervention, stock : l'outil que vous cherchez depuis des années, fait pour votre équipe."],
        ["Sur tous les écrans", `Ordinateur, tablette ou téléphone : ${hl("au bureau comme sur le terrain.")}`],
      ]),
    })}

    ${feel({
      id: "preuve",
      title: "MetriKs s'en sert<br /><em>tous les jours.</em>",
      body: [
        `Chaque client de MetriKs suit son projet dans son propre espace : l'avancée en direct, les éléments à envoyer, les questions au même endroit. ${hl("C'est ce genre d'outil que MetriKs construit pour votre entreprise.")}`,
      ],
      aside: `<p><a class="ids__all" href="${B}methode/">Découvrir l'espace client</a></p>`,
    })}

    ${section({
      id: "etapes-logiciel", title: "Comment<br /><em>ça se passe.</em>",
      content: offer([
        ["Vous racontez votre méthode", `Pendant le diagnostic offert, MetriKs écoute comment vous travaillez vraiment, ${hl("avec vos astuces et vos exceptions.")}`],
        ["Vous validez les écrans", "Avant la moindre ligne de code, vous voyez votre futur outil et vous dites ce qui manque."],
        ["Vous testez au fil de l'eau", `MetriKs construit l'outil étape par étape. ${hl("Vous l'essayez avec votre équipe")} pendant qu'il prend forme.`],
        ["Vous travaillez avec", "Mise en service, prise en main avec votre équipe, puis MetriKs reste joignable depuis votre espace client."],
      ]),
    })}

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(logFaq) })}

    ${reads(B, ["crm-sur-mesure-ou-logiciel-du-marche", "portail-client-suivi-dossier"])}

    ${related(B, "logiciel-sur-mesure")}

    ${contactCta(B, `Racontez à MetriKs comment vous travaillez : ${hl("45 minutes offertes")} pour voir ce qu'un outil fait pour vous changerait. En rendez-vous près du Havre ou en visio. Sans engagement.`)}`,
});

/* ---------------- Automatisation ---------------- */
const autoFaq = [
  ["Faut-il changer mes outils ?", "Pas forcément. MetriKs part de ce que vous utilisez déjà quand c'est possible, et ne vous propose autre chose que si c'est plus simple pour vous."],
  ["Et si une automatisation se trompe ?", "Chaque automatisation est testée avec vous avant sa mise en route, et vous pouvez la suspendre à tout moment."],
  ["Par quoi commencer ?", "Par la tâche qui vous pèse le plus. Le diagnostic offert sert justement à la repérer."],
  ["Mes clients vont-ils recevoir des messages froids et robotiques ?", "Non. Les messages sont écrits avec vous, dans votre ton. Votre client reçoit une relance ou un rappel comme si vous l'aviez écrit vous-même."],
];
pages.push({
  slug: "automatisation",
  title: "Automatisation des tâches répétitives · MetriKs",
  desc: "Relances de devis, rappels de rendez-vous, saisies, avis Google : MetriKs automatise vos tâches répétitives. Agence près du Havre, partout en France.",
  schema: [crumbsLd("automatisation", "Automatisation"), serviceLd("automatisation", "Automatisation des tâches répétitives", "Automatisation des relances de devis, rappels de rendez-vous, saisies et demandes d'avis clients pour les entreprises."), faqLd(autoFaq)],
  main: (B) => `${phero({
    B, kind: "flow", kw: "Automatisation", crumb: "Automatisation",
    lines: ["Ce qui se répète", "<em>tourne tout seul.</em>"],
    lead: `Relancer un devis. Envoyer un rappel de rendez-vous. Recopier une commande. Vous le faites à la main, chaque semaine. MetriKs ${hl("rend ces heures à votre métier.")}`,
    ctas: btn(B + "contact/", "Gagner du temps") + btn(B + "#services", "Tous les services", "line"),
    visual: visFlow(),
  })}

    ${band(["Relances", "Rappels", "Saisies", "Avis Google", "Notifications"])}

    ${feel({
      id: "petits",
      title: "Pas réservé<br /><em>aux grandes entreprises.</em>",
      body: [
        `Une petite structure a justement ${hl("le plus à gagner.")} Chaque heure rendue retourne sur le chantier, en cabine ou au comptoir.`,
        "MetriKs repère avec vous les tâches qui reviennent chaque semaine, puis les fait tourner seules. Vous gardez la main sur tout.",
      ],
    })}

    ${section({
      id: "taches", title: "Ce qui peut<br /><em>tourner seul.</em>",
      content: offer([
        ["Les relances de devis", `Un devis reste sans réponse ? Votre client reçoit ${hl("une relance polie, au bon moment")}, sans que vous y pensiez.`],
        ["Les rappels de rendez-vous", "La veille, votre client reçoit un rappel. Moins d'oublis, moins de créneaux perdus."],
        ["Les saisies en double", `Une commande arrive par e-mail ou par formulaire ? Elle ${hl("se range toute seule")} au bon endroit.`],
        ["Les demandes d'avis", `Après chaque prestation, votre client reçoit le lien vers votre fiche Google. ${hl("Vos avis grandissent sans effort.")}`],
      ]),
    })}

    ${section({
      id: "etapes-auto", title: "Comment<br /><em>ça se passe.</em>",
      content: offer([
        ["Vous racontez votre semaine", `MetriKs repère ce qui revient sans cesse et ${hl("ce qui vous coûte le plus de temps.")}`],
        ["MetriKs met en place", "Les messages sont écrits avec vous, dans votre ton. Chaque automatisation est testée avant de tourner."],
        ["Vous gardez la main", `Vous voyez ce qui part et quand. ${hl("Une automatisation se suspend en un clic.")}`],
      ]),
    })}

    ${section({ id: "questions", title: "Vos <em>questions.</em>", content: faq(autoFaq) })}

    ${reads(B, ["taches-a-automatiser-artisan", "obtenir-avis-google"])}

    ${related(B, "automatisation")}

    ${contactCta(B, `Quelle tâche vous pèse le plus ? ${hl("45 minutes offertes")} pour la repérer et voir comment la faire tourner seule. En rendez-vous près du Havre ou en visio. Sans engagement.`)}`,
});

/* ---------------- Réalisations ---------------- */
const CASES = {
  "institut-beaute-montivilliers": {
    text: `L'institut accueille à la fois des clientes qui veulent réserver un soin et des professionnelles qui cherchent une formation. Le site sépare ces deux parcours dès l'accueil.`,
    detail: `Pour le Head Spa, on peut lire les rituels ou ${hl("ouvrir la réservation sur Planity")}. Les formations ont chacune leur page, à part des prestations du salon.`,
    service: ["creation-site-internet", "Créer un site avec réservation"],
    tags: ["Création de site", "Planity", "Pages de formation"],
  },
  "rmc-batiment": {
    text: `Des chantiers montrés en grand, des prestations claires et ${hl("un contact visible sur chaque page")} pour qu'une visite devienne une demande de devis.`,
    tags: ["Création de site", "Galerie de chantiers", "Demande de devis"],
  },
  "bayeux-fc": {
    text: `Où joue l'équipe ce week-end ? Les supporters ne devraient pas avoir à retrouver une publication pour le savoir. Le site officiel rassemble ${hl("le calendrier, les actualités et le classement")} aux couleurs du club.`,
    detail: "Les parents et supporters peuvent consulter le calendrier depuis l’accueil. Les partenaires disposent d’un espace dédié, distinct des actualités sportives.",
    service: ["clubs-sportifs", "Créer le site de mon club"],
    guide: "site-club-sportif-benevoles",
    tags: ["Site de club", "Calendrier et résultats", "Espace partenaires"],
  },
  "gilles-peinture": {
    text: `Pour un chantier de peinture, les clients veulent d'abord savoir si l'artisan se déplace chez eux et voir le résultat de son travail. Le site situe Gilles Peinture à Saint-Léonard, près de Fécamp, et présente ses prestations intérieures et extérieures.`,
    detail: `La galerie montre des chantiers réels. Depuis l'accueil, un prospect peut ${hl("voir les travaux, vérifier la zone d'intervention puis joindre l'artisan")} pour demander un devis.`,
    service: ["creation-site-internet", "Créer un site pour mon activité"],
    tags: ["Site d'artisan", "Galerie de chantiers", "Zone d'intervention"],
  },
};
pages.push({
  slug: "realisations",
  lastmod: "2026-12-14",
  title: "Réalisations : sites internet créés par MetriKs",
  desc: "Découvrez les sites créés pour Gilles Peinture, l’Institut de Beauté à Montivilliers et le Bayeux FC : chantiers, réservations et vie du club.",
  schema: [crumbsLd("realisations", "Réalisations")],
  main: (B) => `${phero({
    B, kind: "stack", kw: "Réalisations", crumb: "Réalisations",
    lines: ["Des sites qui font", "sonner le <em>téléphone.</em>"],
    lead: `Chaque site MetriKs part d'un métier, d'un lieu et de vrais clients. ${hl("Voici des projets en ligne")}, que vous pouvez visiter vous-même.`,
    ctas: btn(B + "contact/", "Démarrer mon projet") + btn("#projets", "Voir les projets", "line"),
    visual: visStack(B, ["institut-beaute-montivilliers-2.webp", "Page formations de l'Institut de Beauté de Montivilliers"], ["rmc-batiment-2.webp", "Page prestations de RMC Bâtiment"]),
  })}

    ${band(D.projects.map((p) => p.name).concat(["Clubs sportifs", "Identités visuelles"]))}

    <section class="cases" id="projets" aria-label="Projets">
${D.projects.map((p, i) => {
  const c = CASES[p.slug] || { text: "", tags: [] };
  const host = p.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  return `      <article class="case${i % 2 ? " case--flip" : ""}" aria-labelledby="case-${p.slug}">
        <div class="wrap case__grid">
          <div class="case__text">
            <p class="case__meta"><span>${p.sector}</span><span>${p.place}</span></p>
            <h2 class="case__name" id="case-${p.slug}">${p.name}</h2>
            <p>${c.text}</p>${c.detail ? `
            <p class="case__detail">${c.detail}</p>` : ""}
            <ul class="case__tags">${c.tags.map((t) => `<li>${t}</li>`).join("")}</ul>
            <a class="btn btn--line" href="${p.url}" target="_blank" rel="noopener"><span>Visiter ${host}</span>${ARROW}</a>${c.service ? `\n            <p class="case__links"><a class="prose-link" href="${B}${c.service[0]}/">${c.service[1]}</a><a class="prose-link" href="${B}contact/#${c.service[0] === "clubs-sportifs" ? "devis-sport" : "devis"}">Demander un devis</a>${c.guide ? `<a class="prose-link" href="${B}ressources/${c.guide}/">Lire le guide pour les clubs</a>` : ""}</p>` : ""}
          </div>
          <div class="case__shots${p.captures.length === 1 ? " case__shots--single" : ""}">
${p.captures.length ? p.captures.map((f, k) => `            <figure class="case__shot case__shot--${k}">${img(B, "assets/img/web/" + f, p.captures.length === 1 && p.previewAlt ? p.previewAlt : `${p.name} : capture ${k + 1} du site`, 1280, 800, ' loading="lazy"')}</figure>`).join("\n") : `            <figure class="case__shot case__shot--0" data-mock="${i}"></figure>`}
          </div>
        </div>
      </article>`;
}).join("\n")}
    </section>

    <section class="clubs" aria-labelledby="clubs-title">
      <div class="wrap clubs__head">
        <h2 class="h-xl split" id="clubs-title">Et côté <em>terrain.</em></h2>
        <p>Affiches jour de match, compositions, scores et rebrandings complets : ${hl("des visuels qui donnent envie d'aller au stade.")}</p>
      </div>
      <div class="reel" data-reel aria-label="Affiches sport réalisées par MetriKs">
        <div class="reel__track" data-reel-track></div>
      </div>
      <div class="wrap more">${btn(B + "clubs-sportifs/", "Voir le travail pour les clubs", "line")}</div>
    </section>

    ${contactCta(B, `Votre site pourrait être le prochain de cette page. ${hl("Le diagnostic offert")} dure 45 minutes, en rendez-vous près du Havre ou en visio, où que vous soyez. Sans engagement.`)}`,
});

/* ---------------- Méthode ---------------- */
pages.push({
  slug: "methode",
  title: "Méthode et espace client : suivez votre site · MetriKs",
  desc: "Diagnostic, maquette, développement, mise en ligne : suivez votre site en direct dans votre espace client MetriKs, envoyez vos éléments, posez vos questions.",
  schema: [crumbsLd("methode", "Méthode et espace client")],
  main: (B) => `${phero({
    B, kind: "portal", kw: "Méthode et espace client", crumb: "Méthode",
    lines: ["Vous savez toujours", "où en est <em>votre site.</em>"],
    lead: `Fini les e-mails pour savoir où en est votre site. Avec MetriKs, vous avez votre propre espace client : ${hl("vous suivez l'avancée en direct")}, vous envoyez vos photos et vous posez vos questions au même endroit.`,
    ctas: btn(B + "contact/", "Réserver mon diagnostic") + btn("#etapes", "Voir les étapes", "line"),
    visual: visPortal(),
  })}

    ${band(["Diagnostic offert", "Maquette", "Développement", "Mise en ligne", "Suivi"])}

    <section class="plan plan--page" id="etapes" aria-labelledby="plan-title">
      <div class="wrap">
        <div class="sites__head">
          <h2 class="h-xl split" id="plan-title">Quatre étapes,<br /><em>aucune surprise.</em></h2>
          <p>Vous savez à chaque instant ce qui est fait, ce qui arrive et ${hl("ce que MetriKs attend de vous.")}</p>
        </div>
        <div class="timeline">
          <div class="timeline__track" aria-hidden="true"><i data-timeline></i></div>
          <ol class="timeline__steps">
            <li class="step"><span class="step__min">Étape 1</span><h3>Diagnostic offert</h3><p>45 minutes, en rendez-vous ou en visio, pour parler de vous, de vos clients et de ce qui vous fait perdre des demandes. ${hl("Sans engagement.")}</p></li>
            <li class="step"><span class="step__min">Étape 2</span><h3>Maquette</h3><p>MetriKs dessine votre futur site. Vous le voyez, vous le commentez et vous le validez ${hl("avant la moindre ligne de code.")}</p></li>
            <li class="step"><span class="step__min">Étape 3</span><h3>Développement</h3><p>MetriKs construit le site page par page. Vous suivez chaque avancée ${hl("depuis votre espace client")} et vous validez au fur et à mesure.</p></li>
            <li class="step"><span class="step__min">Étape 4</span><h3>Mise en ligne et suivi</h3><p>Votre site part en ligne. Une question, une modification ? Vous écrivez depuis votre espace et ${hl("MetriKs vous répond.")}</p></li>
          </ol>
        </div>
      </div>
    </section>

    <section class="space" aria-labelledby="space-title">
      <div class="wrap space__grid">
        <div class="space__head">
          <h2 class="h-xl split" id="space-title">Votre espace client,<br /><em>ouvert dès le premier jour.</em></h2>
          <p>Vous gardez la main sur votre projet sans y passer vos soirées. ${hl("Tout se trouve au même endroit")}, de la première maquette au service après-vente.</p>
        </div>
        <ul class="space__list">
          <li><span class="space__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 18h16M6 14l4-4 3 3 5-6"/></svg></span><h3>L'avancée en direct</h3><p>Chaque étape de votre site, avec ce qui est fait et ce qui arrive ensuite.</p></li>
          <li><span class="space__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"/></svg></span><h3>Vos éléments au même endroit</h3><p>MetriKs a besoin d'un logo, de photos ou de textes ? ${hl("Vous les déposez en un clic.")}</p></li>
          <li><span class="space__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg></span><h3>Vos questions quand vous y pensez</h3><p>Vous écrivez au moment qui vous arrange. La réponse arrive dans votre espace, avec tout l'historique.</p></li>
          <li><span class="space__ico" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3l7 3v6c0 4-3 7.5-7 9-4-1.5-7-5-7-9V6z"/></svg></span><h3>Après la mise en ligne aussi</h3><p>Une modification, un souci : votre espace reste ouvert et ${hl("sert de service après-vente.")}</p></li>
        </ul>
      </div>
    </section>

    ${contactCta(B)}`,
});

/* ---------------- Clubs sportifs ---------------- */
pages.push({
  slug: "clubs-sportifs",
  lastmod: "2026-12-14",
  title: "Graphiste sportif : visuels football et sites de clubs | MetriKs",
  desc: "Affiches Matchday, visuels de joueurs et de coachs, identités et sites de clubs. MetriKs accompagne les clubs, les joueurs et les agences sportives.",
  schema: [crumbsLd("clubs-sportifs", "Clubs sportifs"), serviceLd("clubs-sportifs", "Graphisme sportif et sites de clubs", "Visuels de match pour clubs, joueurs, coachs et agences sportives, identités visuelles et sites de clubs.")],
  main: (B) => `${phero({
    B, kind: "fan", kw: "Graphisme et communication sportive", crumb: "Clubs sportifs",
    lines: ["Les clubs aussi", "ont leur <em>vitrine.</em>"],
    lead: `Affiche de match pour un joueur, série de visuels pour une agence, identité et site pour un club : MetriKs crée ${hl("des visuels pensés pour le football et ceux qui le font vivre.")}`,
    ctas: btn(B + "contact/#devis-sport", "Parler de mon projet sportif") + btn("#visuels-football", "Voir l’offre graphisme", "line"),
    visual: visPosters(B),
  })}

    ${band(["Jour de match", "Compositions", "Scores", "Rebranding", "Site du club"])}

    <section class="clubs clubs--page" aria-labelledby="reel-title">
      <div class="wrap clubs__head">
        <h2 class="h-xl split" id="reel-title">Le jour de match,<br /><em>en grand.</em></h2>
        <p>Annonce, composition, score, résultat : chaque publication ${hl("donne envie de venir encourager l'équipe.")} Cliquez sur un visuel pour l'agrandir.</p>
      </div>
      <div class="reel" data-reel aria-label="Affiches sport réalisées par MetriKs">
        <div class="reel__track" data-reel-track></div>
      </div>

      <div class="wrap ids" id="rebranding">
        <div class="block__head block__head--ids">
          <h2 class="h-xl split" id="ids-title">Rebranding :<br /><em>une identité complète.</em></h2>
          <p>Des couleurs, des typographies et des gabarits pour chaque temps fort. ${hl("Vos supporters reconnaissent le club")} avant même de lire son nom.</p>
        </div>
        <div class="ids__tabs" role="tablist" aria-label="Choisir un rebranding"></div>
        <div class="ids__stage">
          <aside class="ids__card" aria-live="polite">
            <img class="ids__logo" src="${B}assets/img/logos/hac.png" alt="" width="120" height="120" />
            <h3 class="ids__name" data-club-name>Le Havre AC</h3>
            <p class="ids__sport" data-club-sport>Football · Rebranding</p>
            <p class="ids__desc" data-club-desc></p>
            <dl class="ids__stats">
              <div><dt>Formats</dt><dd data-club-count>13</dd></div>
              <div><dt>Déclinaisons</dt><dd data-club-kinds>Post</dd></div>
            </dl>
            <button class="ids__all" type="button" data-club-all>Voir tous les formats</button>
          </aside>
          <div class="ids__grid" data-club-grid></div>
        </div>
      </div>
    </section>

    ${section({
      id: "offre-clubs", title: "Ce que MetriKs<br /><em>fait pour les clubs.</em>",
      content: offer([
        ["Affiches jour de match", `Annonce, composition, score, résultat : ${hl("un visuel prêt pour chaque temps fort")}, à vos couleurs.`],
        ["Rebranding complet", `Couleurs, typographies, gabarits : une identité que vos supporters ${hl("reconnaissent au premier coup d'œil.")}`],
        ["Le site du club", `Calendrier, résultats et partenaires en un seul endroit. Voyez comment cela se traduit sur <a class="prose-link" href="${B}realisations/#case-bayeux-fc">le site du Bayeux FC</a>. Pour préparer le vôtre, lisez <a class="prose-link" href="${B}ressources/site-club-sportif-benevoles/">le guide du site de club</a>.`],
      ]),
    })}

    ${section({
      id: "visuels-football", title: "Pour les joueurs, les coachs<br /><em>et les agences.</em>",
      intro: "Une affiche pour un match important ou des visuels chaque semaine : on définit les formats et le rythme selon votre calendrier.",
      content: offer([
        ["Joueurs et coachs", "Une affiche Matchday en story ou en publication, un visuel de signature ou un cap de carrière : choisissez les moments que vous voulez raconter."],
        ["Agences de joueurs", "Une série de visuels cohérente pour plusieurs joueurs, avec des déclinaisons en story et en post. Le rythme peut être régulier, selon vos échéances."],
      ]),
    })}

    ${contactCta(B, `Vous avez un match, une série de visuels ou un site de club en tête ? ${hl("Parlons des formats et du calendrier")}, près du Havre ou en visio. Sans engagement.`)}`,
});

/* ---------------- Contact ---------------- */
const quoteMail = (subject, lines) => 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&amp;body=' + encodeURIComponent(lines.join('\r\n'));
const quoteLinks = [
  {
    id: "devis-site", title: "Un site internet",
    intro: "Création ou refonte : dites-nous ce que vous faites et ce que vous voulez que votre site vous apporte.",
    label: "Écrire pour un devis de site",
    mail: quoteMail("Demande de devis : création ou refonte de site", [
      "Bonjour,", "", "Je voudrais un devis pour mon site internet.", "",
      "Mon activité et ma ville : ", "Mon site actuel (si j’en ai un) : ",
      "Ce que j’attends du site : ", "Ma période souhaitée (facultatif) : ", "", "Merci !",
    ]),
  },
  {
    id: "devis-sport", title: "Un projet sportif",
    intro: "Une affiche, des visuels récurrents ou un site de club : précisez ce dont vous avez besoin et quand.",
    label: "Écrire pour un devis sportif",
    mail: quoteMail("Demande de devis : projet sportif", [
      "Bonjour,", "", "Je voudrais un devis pour un projet sportif.", "",
      "Club, joueur, coach ou agence : ", "Visuels ou site dont j’ai besoin : ",
      "Date du match ou de livraison (si connue) : ", "", "Merci !",
    ]),
  },
];
const quoteSection = () => section({
  id: "devis", cls: "devis", title: "Demander <em>un devis.</em>",
  intro: "Choisissez votre type de projet : le bouton ouvre un e-mail avec les informations utiles à compléter. Rien ne part avant que vous l’envoyiez.",
  content: '<div class="devis__grid">' + quoteLinks.map((q) =>
    '<div class="devis__card" id="' + q.id + '"><h3>' + q.title + '</h3><p>' + q.intro + '</p>' + btn(q.mail, q.label, "line") + '</div>'
  ).join('') + '</div><p class="devis__fallback">Vous préférez appeler ? Joignez MetriKs au <a class="prose-link" href="' + TEL + '">' + PHONE + '</a>. Vous pouvez aussi écrire directement à <a class="prose-link" href="mailto:' + EMAIL + '">' + EMAIL + '</a>.</p>',
});
pages.push({
  slug: "contact",
  lastmod: "2026-12-14",
  title: "Contact et diagnostic offert · MetriKs, agence web",
  desc: "Réservez votre diagnostic offert de 45 minutes avec MetriKs, agence web à Montivilliers près du Havre. Sur place ou en visio, partout en France.",
  schema: [crumbsLd("contact", "Contact"), { "@type": "ContactPage", url: SITE + "contact/", about: { "@id": SITE + "#organization" } }],
  main: (B) => `${phero({
    B, kind: "ticket", kw: "Contact et diagnostic offert", crumb: "Contact",
    lines: ["Parlons de", "<em>votre projet.</em>"],
    lead: `En rendez-vous près du Havre ou en visio depuis chez vous : 45 minutes pour parler de votre métier, de vos clients et de ce qui vous freine aujourd'hui. ${hl("Vous repartez avec des idées claires")}, sans engagement.`,
    ctas: `<a class="btn btn--signal" href="${TEL}"><span>Appeler le ${PHONE}</span>${PHONE_ICO}</a>
            <a class="btn btn--line" href="${MAILTO}"><span>Réserver par e-mail</span></a>`,
    visual: visTicket(),
  })}

    ${quoteSection()}

    ${quiz(B)}

    ${section({
      id: "deroulement", title: "Pendant ces<br /><em>45 minutes.</em>",
      intro: "Vous parlez de votre métier. MetriKs écoute, pose des questions et regarde votre présence en ligne avec vous.",
      content: offer([
        ["Un regard neuf sur votre site", `Ce qui donne confiance, ce qui fait fuir, et ${hl("ce que vos clients voient vraiment")} sur leur téléphone.`],
        ["Vos priorités, dans l'ordre", "Site, référencement, image : vous savez par quoi commencer pour recevoir plus de demandes."],
        ["Une proposition claire", `Si vous souhaitez aller plus loin, MetriKs vous envoie ${hl("un devis simple et détaillé.")} Sinon, vous gardez les conseils.`],
      ]),
    })}

    <section class="reach" aria-labelledby="reach-title">
      <div class="wrap reach__grid">
        <h2 class="h-xl split" id="reach-title">Montivilliers,<br /><em>et partout ailleurs.</em></h2>
        <div class="reach__body">
          <p>MetriKs est basé à Montivilliers (76290), à côté du Havre. Les rendez-vous ont lieu sur place pour les entreprises de la région, ${hl("et en visio partout en France.")}</p>
          <p>Pour réserver, appelez le <a class="reach__mail" href="${TEL}">${PHONE}</a> ou écrivez à <a class="reach__mail" href="${MAILTO}">${EMAIL}</a> avec quelques mots sur votre activité. MetriKs vous répond pour fixer un créneau.</p>
        </div>
      </div>
    </section>`,
});

/* ---------------- Ressources ---------------- */
const RES = ["ressources/", "Ressources"];
const quizCard = (B) => `<a class="testcard" href="${B}contact/#autodiagnostic">
          <span class="testcard__kw">Autodiagnostic</span>
          <strong>Votre présence en ligne, en une minute.</strong>
          <span>Cinq questions, un score sur dix et vos trois priorités. Sans inscription.</span>
          <span class="testcard__go">Faire le test ${ARROW}</span>
        </a>`;

pages.push({
  slug: "ressources",
  lastmod: "2026-12-14",
  title: "Conseils web pour artisans et commerçants · MetriKs",
  desc: "Prix d'un site, fiche Google, avis clients, refonte : les conseils de MetriKs, agence web près du Havre, pour être trouvé et choisi sur internet.",
  schema: [
    crumbsLd("ressources", "Ressources"),
    { "@type": "Blog", "@id": SITE + "ressources/#blog", url: SITE + "ressources/", name: "Ressources MetriKs", inLanguage: "fr-FR", publisher: { "@id": SITE + "#organization" },
      blogPost: ARTICLES.map((a) => ({ "@type": "BlogPosting", headline: a.title, url: SITE + "ressources/" + a.slug + "/", datePublished: a.date })) },
  ],
  main: (B) => `${phero({
    B, kind: "post", kw: "Ressources et conseils", crumb: "Ressources",
    lines: ["Ce qu'il faut savoir,", "<em>sans jargon.</em>"],
    lead: `Vous n'avez pas à devenir expert du web pour être trouvé. Ces articles répondent aux questions que les artisans et commerçants posent à MetriKs chaque semaine, ${hl("avec des conseils que vous pouvez appliquer seul.")}`,
    ctas: `<a class="btn btn--signal" href="#articles"><span>Lire les articles</span>${ARROW}</a>
            <a class="btn btn--line" href="${B}contact/#autodiagnostic"><span>Faire l'autodiagnostic</span></a>`,
    visual: quizCard(B),
  })}

    ${section({
      id: "articles", title: "Les <em>articles.</em>",
      intro: "Budget, fiche Google, avis, refonte, contenu du site : choisissez par où commencer.",
      content: postCards(B, [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date))),
    })}

    ${contactCta(B, `Un article ne remplace pas un regard sur votre situation. ${hl("Le diagnostic offert")} dure 45 minutes, en rendez-vous près du Havre ou en visio. Sans engagement.`)}`,
});

for (const a of ARTICLES) {
  const others = a.relatedSlugs ? a.relatedSlugs.map(art) : ARTICLES
    .filter((x) => x.slug !== a.slug && (!x.relatedInCategoryOnly || x.cat === a.cat))
    .sort((x, y) => (y.cat === a.cat) - (x.cat === a.cat) || y.date.localeCompare(x.date)).slice(0, 3);
  pages.push({
    slug: "ressources/" + a.slug,
    current: "ressources",
    title: a.seoTitle,
    desc: a.desc,
    ogType: "article",
    lastmod: a.date,
    schema: [
      crumbsLd("ressources/" + a.slug, a.title, [RES]),
      { "@type": "BlogPosting", headline: a.title, description: a.desc, url: SITE + "ressources/" + a.slug + "/",
        mainEntityOfPage: SITE + "ressources/" + a.slug + "/", datePublished: a.date, dateModified: a.date, inLanguage: "fr-FR",
        image: SITE + "assets/img/og-image.jpg", articleSection: a.cat,
        author: { "@id": SITE + "#organization" }, publisher: { "@id": SITE + "#organization" }, isPartOf: { "@id": SITE + "ressources/#blog" } },
    ],
    main: (B) => {
      const { html, toc } = md(B, a.md);
      return `${phero({
    B, kind: "post", kw: `${a.cat} · ${a.read} min de lecture`, crumb: a.cat, trail: [RES],
    lines: titleLines(a.title),
    lead: a.intro,
    ctas: `<p class="post__date">Publié le <time datetime="${a.date}">${DATE_FR(a.date)}</time> par MetriKs</p>`,
    visual: `<nav class="toc" aria-label="Sommaire">
          <p class="toc__kw">Au sommaire</p>
          <ol>
${toc.map(([id, t], i) => `            <li><a href="#${id}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(t)}</a></li>`).join("\n")}
          </ol>
        </nav>`,
  })}

    <article class="post" aria-labelledby="page-title">
      <div class="wrap post__grid">
        <div class="post__body">
          ${html}
        </div>
        <aside class="post__aside" aria-label="Aller plus loin">
          ${quizCard(B)}
          <a class="post__call" href="${TEL}">${PHONE_ICO}<span>Une question ? <strong>${PHONE}</strong></span></a>
        </aside>
      </div>
    </article>

    ${reads(B, others.map((o) => o.slug), "Continuer <em>la lecture.</em>", "")}

    ${contactCta(B)}`;
    },
  });
}

/* ------------------------------------------------------------------ */
/* Écriture                                                            */
/* ------------------------------------------------------------------ */
for (const p of pages) {
  const html = page(p);
  const out = p.slug ? path.join(ROOT, p.slug, "index.html") : path.join(ROOT, "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log("écrit", path.relative(ROOT, out));
}

// Sitemap
const sm = pages.map((p) => `  <url>
    <loc>${SITE}${p.slug ? p.slug + "/" : ""}</loc>
    <lastmod>${p.lastmod || SITE_REVISION}</lastmod>
  </url>`).join("\n");
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sm}
</urlset>
`);
console.log("écrit sitemap.xml");

// Autorise les ressources nécessaires au rendu et indique le sitemap.
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /_src/\nSitemap: ${SITE}sitemap.xml\n`);
