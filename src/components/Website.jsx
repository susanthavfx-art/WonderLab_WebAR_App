import React, { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  ScanLine,
  Copy,
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Menu,
  MousePointer2,
  QrCode,
  Sparkles,
  X,
} from "lucide-react";
import { Logo } from "./UI";
import { publicUrl } from "../lib/deployment";
import {
  STARTERS,
  useStarter,
  useCardCategory,
  duplicateCardTemplate,
} from "../lib/starter-templates";
import { CARD_CATEGORIES, stickerPath } from "../lib/card-catalog";
import { findShape } from "../lib/shapes";
import BodyARPreview from "./BodyARPreview";
import { BODY_EFFECTS } from "../lib/body-effects";
import "./Website.css";

const link = (page) => `#page=${page}`;
const nav = ["Home", "Templates", "How it works", "Pricing", "Contact"];
const slug = (name) => name.toLowerCase().replaceAll(" ", "-");
const categories = ["All", "Education", "Events", "Business", "Play"];

export default function Website({ page }) {
  const [menu, setMenu] = useState(false);
  const [category, setCategory] = useState("All");
  const [error, setError] = useState("");
  const [faq, setFaq] = useState(-1);
  const templateId =
    page === "template"
      ? new URLSearchParams(window.location.hash.slice(1)).get("template")
      : null;
  const starter = STARTERS.find((item) => item.id === templateId);
  const card = CARD_CATEGORIES.find((item) => `card-${item.id}` === templateId);
  const template = card || starter;
  const duplicateTemplate = () => {
    try {
      if (card) duplicateCardTemplate(card.id);
      else if (starter) useStarter(starter.id);
      else throw new Error("Template not found.");
      window.location.hash = "page=studio";
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const goCardCategory = (id) => {
    const reuseSelected =
      new URLSearchParams(window.location.hash.slice(1)).get("mode") ===
      "existing";
    if (!reuseSelected) {
      window.location.hash = `page=template&template=card-${id}`;
      return;
    }
    try {
      useCardCategory(id, { reuseSelected: true });
      window.location.hash = "page=studio";
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const title =
    page === "how-it-works"
      ? "How it works"
      : page[0].toUpperCase() + page.slice(1);
  return (
    <div className="site">
      <header className="site-header">
        <div className="site-header-inner">
          <a
            href={link("home")}
            aria-label="WonderLab home"
            className="site-logo"
          >
            <Logo />
            <span className="site-logo-tag">WEBAR STUDIO</span>
          </a>
          <button
            className="site-menu-button"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
          <nav
            className={menu ? "site-nav open" : "site-nav"}
            aria-label="Website navigation"
          >
            {nav.map((item) => (
              <a
                key={item}
                href={link(slug(item))}
                onClick={() => setMenu(false)}
                aria-current={
                  page === slug(item) ||
                  (item === "Templates" &&
                    ["card-categories", "template", "body-ar"].includes(page))
                    ? "page"
                    : undefined
                }
              >
                {item}
              </a>
            ))}
            <a
              className="site-nav-create"
              href={link("studio")}
              onClick={() => setMenu(false)}
            >
              Open studio <ArrowUpRight size={16} />
            </a>
          </nav>
        </div>
      </header>
      {error && (
        <div className="site-error" role="alert">
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss error">
            <X size={16} />
          </button>
        </div>
      )}
      {page === "home" && (
        <>
          <section className="site-hero">
            <div className="site-hero-inner">
              <div className="site-hero-copy">
                <div className="site-pill">
                  <span className="site-pill-dot" /> THE CREATIVE WEBAR STUDIO
                </div>
                <h1>
                  Ideas into <em>reality.</em>
                  <br />
                  No app required.
                </h1>
                <p>
                  Make cards, lessons and celebrations come alive in your
                  browser. Pick a template, build your scene and invite everyone
                  in with one QR code — no coding required.
                </p>
                <div className="site-hero-actions">
                  <a
                    className="site-button site-button-dark"
                    href={link("studio")}
                  >
                    Open WonderLab studio <ArrowUpRight size={18} />
                  </a>
                  <a
                    className="site-button site-button-light"
                    href={link("templates")}
                  >
                    Explore templates <ArrowRight size={18} />
                  </a>
                </div>
                <div className="site-hero-proof">
                  <span className="site-avatar-stack">
                    <span>✦</span>
                    <span>✿</span>
                    <span>◈</span>
                  </span>
                  <span>
                    Make in your browser. Share anywhere. Explore in AR.
                  </span>
                </div>
              </div>
              <div className="site-hero-art">
                <div className="site-art-orbit orbit-one" />
                <div className="site-art-orbit orbit-two" />
                <div className="site-art-badge badge-top">
                  <Sparkles size={16} /> Create it
                </div>
                <div className="site-hero-screen">
                  <div className="site-screen-top">
                    <span>● &nbsp; ● &nbsp; ●</span>
                    <span>WONDERLAB / SCENE CONCEPT</span>
                  </div>
                  <img
                    src={publicUrl("brand/mini-project-hero.png")}
                    alt="Illustration of augmented reality flashcards and a 3D character on a phone"
                  />
                  <div className="site-screen-bottom">
                    <ScanLine size={15} /> YOUR WORLD, NOW INTERACTIVE{" "}
                    <span>↗</span>
                  </div>
                </div>
                <div className="site-art-badge badge-bottom">
                  <span>●</span> See it come alive
                </div>
              </div>
            </div>
          </section>
          <div className="site-strip">
            <span>ONE QR CODE</span>
            <span>✳</span>
            <span>ENDLESS POSSIBILITIES</span>
            <span>✳</span>
            <span>MADE FOR CURIOUS MINDS</span>
            <span>✳</span>
            <span>RIGHT IN YOUR BROWSER</span>
          </div>
          <HomeInspiration />
          <HomeJourney />
          <HomeCapabilities />
          <HomeUses />
          <section className="site-section home-body-intro">
            <div>
              <span className="site-kicker">NEW / EXPERIMENTAL</span>
              <h2>
                Meet your <em>moving canvas.</em>
              </h2>
              <p>
                Three original Body AR looks that follow your movement in a live
                camera preview. No marker required.
              </p>
              <a
                className="site-button site-button-dark"
                href={link("body-ar")}
              >
                Try Body AR effects <ArrowUpRight size={18} />
              </a>
            </div>
            <img
              src={publicUrl(stickerPath("birthday"))}
              alt="WonderLab original celebration illustration"
              loading="lazy"
            />
          </section>
          <section className="site-section site-featured">
            <div className="site-section-head">
              <div>
                <span className="site-kicker">A HEAD START FOR YOUR IDEAS</span>
                <h2>Start with a spark.</h2>
              </div>
              <a className="site-text-link" href={link("templates")}>
                See all templates <ArrowUpRight size={18} />
              </a>
            </div>
            <TemplateGrid items={STARTERS.slice(0, 3)} />
          </section>
          <HomePricing />
          <HomeCustomBanner />
          <HomeResources />
        </>
      )}
      {page === "templates" && (
        <main className="site-section site-inner-page">
          <span className="site-kicker">THE IDEA LIBRARY</span>
          <h1>
            Something wonderful
            <br />
            <em>starts here.</em>
          </h1>
          <p className="site-lead">
            Browse the collection, choose a template and inspect its preview.
            Duplicate it into your own editable studio scene when you are ready.
          </p>
          <a className="card-library-hero" href={link("card-categories")}>
            <span className="card-library-hero-icon">✦</span>
            <span>
              <small>EXPLORE BY OCCASION</small>
              <strong>Web AR Cards</strong>
              <span>
                Christmas, New Year, Vesak, birthdays, weddings and more. Choose
                a category to see only its matching 3D models and PNG stickers
                in the studio.
              </span>
            </span>
            <ArrowUpRight size={28} />
          </a>
          <section
            className="body-ar-catalog"
            aria-labelledby="body-ar-catalog-title"
          >
            <div className="site-section-head">
              <div>
                <span className="site-kicker">LIVE CAMERA / EXPERIMENTAL</span>
                <h2 id="body-ar-catalog-title">Body AR effects</h2>
                <p>
                  Step in front of your camera and try an original
                  motion-following look. Live previews only; not
                  Studio-duplicable or publishable yet.
                </p>
              </div>
              <a className="site-text-link" href={link("body-ar")}>
                Try the effects <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="body-ar-catalog-grid">
              {BODY_EFFECTS.map((effect) => (
                <a
                  key={effect.id}
                  href={`#page=body-ar&effect=${effect.id}`}
                  style={{ "--effect-accent": effect.accent }}
                >
                  <img
                    src={publicUrl(stickerPath(effect.sticker))}
                    alt=""
                    loading="lazy"
                  />
                  <strong>{effect.title}</strong>
                  <small>{effect.description}</small>
                  <span>
                    Live preview <ArrowUpRight size={16} />
                  </span>
                </a>
              ))}
            </div>
          </section>
          <h2 className="starter-heading">More starting points</h2>
          <div className="site-filters" aria-label="Filter templates">
            {categories.map((cat) => (
              <button
                key={cat}
                aria-pressed={category === cat}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <TemplateGrid
            items={STARTERS.filter(
              (t) => category === "All" || t.category === category,
            )}
          />
          <p className="site-template-note">
            Duplicates are saved on this device. To preview or publish in AR,
            upload your own marker image and create its .mind tracking file in
            the studio.
          </p>
        </main>
      )}
      {page === "body-ar" && <BodyARPreview />}
      {page === "card-categories" && (
        <main className="site-section site-inner-page">
          <a className="site-text-link" href={link("templates")}>
            ← Back to Templates
          </a>
          <span className="site-kicker">
            WEB AR CARDS · CHOOSE YOUR OCCASION
          </span>
          <h1>
            Find the right <em>card theme.</em>
          </h1>
          <p className="site-lead">
            Pick a card occasion to preview its design. Click Duplicate template
            to copy an editable scene with matching 3D objects and a PNG sticker
            into your Studio; your existing cards stay untouched.
          </p>
          <div className="card-category-grid">
            {CARD_CATEGORIES.map((item) => (
              <button
                type="button"
                className="card-category-card"
                key={item.id}
                onClick={() => goCardCategory(item.id)}
              >
                <span
                  className="card-category-art"
                  style={{
                    background: `linear-gradient(135deg, ${item.colors.join(", ")})`,
                  }}
                >
                  <img
                    src={publicUrl(stickerPath(item.id))}
                    alt=""
                    loading="lazy"
                  />
                </span>
                <span className="card-category-body">
                  <strong>{item.title}</strong>
                  <small>{item.models.length} 3D models + PNG sticker</small>
                </span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
        </main>
      )}
      {page === "template" && (
        <main className="site-section site-inner-page template-detail-page">
          {template ? (
            <>
              <a
                className="site-text-link template-back"
                href={link(card ? "card-categories" : "templates")}
              >
                <ArrowLeft size={16} /> Back to{" "}
                {card ? "Web AR Cards" : "Templates"}
              </a>
              <div className="template-detail-layout">
                <div
                  className="template-detail-preview"
                  style={{
                    "--preview-first": template.colors[0],
                    "--preview-last": template.colors[1],
                  }}
                >
                  <div className="template-preview-toolbar">
                    <span>● &nbsp; ● &nbsp; ●</span>
                    <span>WONDERLAB / TEMPLATE PREVIEW</span>
                  </div>
                  <div className="template-preview-stage">
                    <span className="template-preview-ring" />
                    {card ? (
                      <img
                        src={publicUrl(stickerPath(card.id))}
                        alt={`${card.title} illustration`}
                      />
                    ) : (
                      <span
                        className="template-preview-symbol"
                        aria-hidden="true"
                      >
                        {starter.icon}
                      </span>
                    )}
                    <span className="template-preview-glow" />
                  </div>
                  <div className="template-preview-caption">
                    <ScanLine size={16} /> ILLUSTRATIVE PREVIEW · EDIT THE SCENE
                    IN STUDIO
                  </div>
                </div>
                <div className="template-detail-info">
                  <span className="site-kicker">
                    {card
                      ? "WEB AR CARDS"
                      : `${starter.category.toUpperCase()} STARTER`}
                  </span>
                  <h1>{template.title}</h1>
                  <p className="site-lead">
                    {card
                      ? `A ready-to-edit ${card.title.toLowerCase()} scene. Start with themed models and an original PNG sticker, then make the moment your own.`
                      : starter.description}
                  </p>
                  <div className="template-detail-includes">
                    <strong>Inside this template</strong>
                    <ul>
                      {(card
                        ? [...card.models.slice(0, 2), `sticker:${card.id}`]
                        : starter.objects.map(([id]) => id)
                      ).map((id, index) => (
                        <li key={`${id}-${index}`}>
                          <Check size={15} />{" "}
                          {id.startsWith("sticker:")
                            ? "Theme PNG sticker"
                            : findShape(id)?.name || "3D object"}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    className="site-button site-button-dark template-duplicate"
                    onClick={duplicateTemplate}
                  >
                    <Copy size={18} /> Duplicate template &amp; design{" "}
                    <ArrowUpRight size={18} />
                  </button>
                  <p className="template-detail-note">
                    Creates a new independent card in your browser. Your
                    existing scenes are not replaced. Add your own marker image
                    and create its .mind file before AR preview or publishing.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="template-not-found">
              <h1>Template not found.</h1>
              <p>
                The template may have moved. Browse our available starters
                instead.
              </p>
              <a
                className="site-button site-button-dark"
                href={link("templates")}
              >
                Browse templates <ArrowRight size={18} />
              </a>
            </div>
          )}
        </main>
      )}
      {page === "how-it-works" && (
        <main className="site-section site-inner-page">
          <span className="site-kicker">YOUR CREATIVE JOURNEY</span>
          <h1>
            AR, made <em>approachable.</em>
          </h1>
          <p className="site-lead">
            From a simple idea to a phone-ready experience, all from your
            browser.
          </p>
          <div className="site-guide">
            {[
              [
                "01",
                "Pick a starting point",
                "Choose a Web AR Cards category or an editable starter; add its themed 3D assets. GLB uploads require creator access.",
              ],
              [
                "02",
                "Connect the real world",
                "Upload a clear marker image, then click Create .mind file to generate tracking on your device. Add more cards to create a multi-marker collection.",
              ],
              [
                "03",
                "Preview and polish",
                "Use your camera to test tracking, then adjust placement, scale, animation and interactions in the studio.",
              ],
              [
                "04",
                "Publish and share",
                "Generate one QR code and a printable PDF for your complete collection. Online publishing needs configured cloud storage; a ZIP download is also available.",
              ],
            ].map(([number, head, text]) => (
              <article key={number}>
                <b>{number}</b>
                <div>
                  <h2>{head}</h2>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
          <a className="site-button site-button-dark" href={link("studio")}>
            Open the studio <ArrowUpRight size={18} />
          </a>
        </main>
      )}
      {page === "pricing" && (
        <main className="site-section site-inner-page">
          <span className="site-kicker">CLEAR & SIMPLE</span>
          <h1>
            A plan for every idea.
            <br />
            <em>Coming soon.</em>
          </h1>
          <p className="site-lead">
            Monthly subscriptions are planned, but payments and subscriber
            access are not available yet. The studio is currently in open
            preview.
          </p>
          <div className="site-pricing">
            <div className="price-card">
              <span className="site-kicker">CURRENT ACCESS</span>
              <h2>Open preview</h2>
              <div className="price">
                $0 <small>/ during preview</small>
              </div>
              <p>
                Try the studio today. This is not a subscription or a promise of
                a permanent free plan.
              </p>
              <ul>
                {[
                  "Visual 3D scene editor",
                  "Themed 3D assets & starter templates",
                  "Multi-card, single-QR publishing tools",
                  "Downloadable publication ZIP & printable PDF",
                ].map((v) => (
                  <li key={v}>
                    <Check size={17} />
                    {v}
                  </li>
                ))}
              </ul>
              <a className="site-button site-button-dark" href={link("studio")}>
                Start creating <ArrowUpRight size={18} />
              </a>
            </div>
            <div className="price-aside">
              <Box size={32} />
              <h2>About online storage</h2>
              <p>
                Online publishing depends on external storage. Provider free
                tiers have limits, and charges may apply if you exceed them.
                Browser project data is saved on your device, not synced to an
                account.
              </p>
              <a className="site-text-link" href={link("contact")}>
                Questions? Get in touch <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
          <div className="site-faq">
            <h2>Good to know</h2>
            {[
              [
                "Do I need to download an app?",
                "No. The studio runs in your browser. Visitors can open published AR with a link or QR code on a compatible phone browser.",
              ],
              [
                "Is cloud storage included?",
                "No. Online publishing currently uses a configured Supabase bucket; storage free-tier limits still apply. ZIP export is available without online storage.",
              ],
              [
                "Can I sell access to my AR projects?",
                "Not yet. Published assets are publicly accessible; the current visitor gate is not a secure paywall.",
              ],
            ].map(([q, a], i) => (
              <div className="faq-row" key={q}>
                <button
                  aria-expanded={faq === i}
                  onClick={() => setFaq(faq === i ? -1 : i)}
                >
                  {q}
                  <ChevronDown size={18} />
                </button>
                {faq === i && <p>{a}</p>}
              </div>
            ))}
          </div>
        </main>
      )}
      {page === "contact" && (
        <main className="site-section site-inner-page">
          <span className="site-kicker">LET'S TALK</span>
          <h1>
            Have a question?
            <br />
            <em>We're listening.</em>
          </h1>
          <p className="site-lead">
            Need help with a project, want to share an idea, or found a bug?
            Reach us through the WonderLab repository.
          </p>
          <div className="site-contact">
            <div>
              <span className="feature-icon lilac">
                <Sparkles />
              </span>
              <h2>Ideas, questions & feedback</h2>
              <p>
                Open an issue on GitHub. Describe what you’re trying to do, your
                browser and device, and what happened. Please don’t share
                private keys or personal information.
              </p>
              <a
                className="site-button site-button-dark"
                href="https://github.com/susanthavfx-art/WonderLab_WebAR_App/issues/new"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open a GitHub issue <ArrowUpRight size={18} />
              </a>
            </div>
            <div>
              <span className="feature-icon mint">
                <Box />
              </span>
              <h2>Ready to explore?</h2>
              <p>
                Start with a template, then build something uniquely yours in
                the WonderLab studio.
              </p>
              <a
                className="site-button site-button-light"
                href={link("templates")}
              >
                Explore templates <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </main>
      )}
      <section className="site-bottom-cta">
        <div>
          <span className="site-kicker">YOUR NEXT IDEA IS WAITING</span>
          <h2>
            Let's make some <em>magic.</em>
          </h2>
          <p>A whole new world is just one click away.</p>
        </div>
        <a className="site-button site-button-dark" href={link("studio")}>
          Open the studio <ArrowUpRight size={18} />
        </a>
      </section>
      <footer className="site-footer">
        <div>
          <Logo />
          <p>Small ideas. Big wonder. Made for the curious.</p>
        </div>
        <nav aria-label="Footer navigation">
          {nav.map((item) => (
            <a key={item} href={link(slug(item))}>
              {item}
            </a>
          ))}
          <a href={link("studio")}>Studio</a>
        </nav>
        <div className="site-footer-line">
          <span>
            © {new Date().getFullYear()} WonderLab. Create your own kind of
            wonderful.
          </span>
          <span>Made for the web, and beyond ✳</span>
        </div>
      </footer>
    </div>
  );
}

function TemplateGrid({ items }) {
  return (
    <div className="site-template-grid">
      {items.map((item) => (
        <article className="template-card" key={item.id}>
          <div
            className="template-art"
            style={{
              background: `linear-gradient(145deg, ${item.colors[0]}, ${item.colors[1]})`,
            }}
          >
            <div className="template-art-ring" />
            <span aria-hidden="true">{item.icon}</span>
            <div className="template-art-corner">
              <Sparkles size={16} />
            </div>
          </div>
          <div className="template-body">
            <span className="template-category">{item.category}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <a
              href={`#page=template&template=${item.id}`}
              className="site-text-link"
            >
              Preview template <ArrowUpRight size={17} />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}

// Homepage showcases WonderLab's own starter art and real editor workflow.
// The illustrations are conceptual, not recordings of a published AR experience.
const showcase = [
  { id: "christmas", title: "A festive little world", label: "HOLIDAY CARDS" },
  { id: "birthday", title: "Make their day", label: "BIRTHDAY CARDS" },
  { id: "vesak", title: "A moment of light", label: "VESAK CARDS" },
  {
    id: "wedding-invitation",
    title: "A lovely invitation",
    label: "WEDDING CARDS",
  },
  {
    id: "sinhala-hindu-new-year",
    title: "Celebrate together",
    label: "NEW YEAR CARDS",
  },
];

function HomeInspiration() {
  const [selected, setSelected] = useState(2);
  return (
    <section
      className="site-section home-showcase"
      aria-labelledby="home-showcase-heading"
    >
      <div className="home-centered-heading">
        <span className="site-kicker">THE WONDERLAB COLLECTION</span>
        <h2 id="home-showcase-heading">
          Find your next <em>AR moment.</em>
        </h2>
        <p>
          Explore our original card themes, then duplicate one to make it your
          own.
        </p>
      </div>
      <div className="home-showcase-carousel">
        <button
          type="button"
          className="showcase-arrow"
          aria-label="Previous theme"
          onClick={() =>
            setSelected((selected + showcase.length - 1) % showcase.length)
          }
        >
          <ArrowLeft />
        </button>
        <div className="home-showcase-track">
          {showcase.map((item, index) => (
            <a
              key={item.id}
              className={`showcase-card ${index === selected ? "is-selected" : ""}`}
              href={`#page=template&template=card-${item.id}`}
              data-offset={
                (index - selected + 2 + showcase.length) % showcase.length
              }
            >
              <span className="showcase-art">
                <img
                  src={publicUrl(stickerPath(item.id))}
                  alt=""
                  loading="lazy"
                />
              </span>
              <span className="showcase-label">
                <small>{item.label}</small>
                <strong>{item.title}</strong>
              </span>
            </a>
          ))}
        </div>
        <button
          type="button"
          className="showcase-arrow"
          aria-label="Next theme"
          onClick={() => setSelected((selected + 1) % showcase.length)}
        >
          <ArrowRight />
        </button>
      </div>
      <div className="home-showcase-actions">
        <a
          className="site-button site-button-light"
          href={link("card-categories")}
        >
          View all card themes <ArrowUpRight size={17} />
        </a>
        <a className="site-button site-button-dark" href={link("templates")}>
          Explore templates <ArrowUpRight size={17} />
        </a>
      </div>
    </section>
  );
}

const journey = [
  {
    number: "01",
    icon: Layers3,
    title: "Pick a starting point",
    detail: "Explore starters or choose from 15 Web AR Card themes.",
  },
  {
    number: "02",
    icon: MousePointer2,
    title: "Make it yours",
    detail:
      "Duplicate a template, arrange assets and add your own marker image.",
  },
  {
    number: "03",
    icon: QrCode,
    title: "Publish & invite",
    detail:
      "When your marker is ready, publish and share a browser-based AR link or QR code.",
  },
];
function HomeJourney() {
  return (
    <section
      className="site-section home-journey"
      aria-labelledby="home-journey-heading"
    >
      <div className="home-centered-heading">
        <span className="site-kicker">FROM IDEA TO INTERACTIVE</span>
        <h2 id="home-journey-heading">
          Make your own AR in <em>three steps.</em>
        </h2>
        <p>No code required. Your design stays yours to edit.</p>
      </div>
      <div className="home-journey-grid">
        {journey.map(({ number, icon: Icon, title, detail }) => (
          <article className="home-journey-card" key={number}>
            <span className="journey-icon">
              <Icon size={29} strokeWidth={1.7} />
            </span>
            <small>STEP {number}</small>
            <h3>{title}</h3>
            <p>{detail}</p>
          </article>
        ))}
      </div>
      <a className="site-text-link" href={link("how-it-works")}>
        How WonderLab works <ArrowUpRight size={18} />
      </a>
    </section>
  );
}

const capabilities = [
  {
    title: "A visual scene editor",
    detail:
      "Place, rotate and scale 3D shapes and occasion stickers in Studio. Preview your composition before publishing.",
    image: "brand/mini-project-hero.png",
  },
  {
    title: "Themes with their own assets",
    detail:
      "The selected Web AR Card category shows only its relevant models and original PNG sticker, so your palette stays focused.",
    image: "template-stickers/birthday.png",
  },
  {
    title: "Image-marker AR",
    detail:
      "Bring your own marker artwork and click Create .mind file. Use that tracking file to test your scene in a supported browser.",
    image: "template-stickers/vesak.png",
  },
];
function HomeCapabilities() {
  const [active, setActive] = useState(0);
  return (
    <section
      className="site-section home-capabilities"
      aria-labelledby="home-capabilities-heading"
    >
      <div className="home-capability-art" key={active}>
        <span className="site-kicker">WONDERLAB / STUDIO</span>
        <img
          src={publicUrl(capabilities[active].image)}
          alt={
            active === 0
              ? "WonderLab's illustrated AR scene on a phone"
              : `WonderLab original ${capabilities[active].title.toLowerCase()} illustration`
          }
          loading="lazy"
        />
        <span className="home-art-foot">
          <ScanLine size={16} /> YOUR CANVAS, YOUR STORY
        </span>
      </div>
      <div className="home-capability-copy">
        <span className="site-kicker">CREATIVE TOOLS</span>
        <h2 id="home-capabilities-heading">
          A simpler way to <em>build wonder.</em>
        </h2>
        <div className="home-accordion">
          {capabilities.map((item, index) => (
            <div className="home-accordion-item" key={item.title}>
              <button
                type="button"
                aria-expanded={active === index}
                onClick={() => setActive(index)}
              >
                {item.title}
                <ChevronDown size={20} />
              </button>
              {active === index && <p>{item.detail}</p>}
            </div>
          ))}
        </div>
        <a className="site-button site-button-dark" href={link("studio")}>
          Open Studio <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}

const useCases = [
  {
    title: "Celebrations",
    subtitle: "Bring a greeting to life",
    description:
      "Turn a printed birthday, wedding or festive card into an editable AR scene with themed 3D objects and stickers.",
    image: "birthday",
    href: "#page=template&template=card-birthday",
  },
  {
    title: "Education",
    subtitle: "Make learning feel tangible",
    description:
      "Start with a garden or space scene and let a printed card open a playful little world.",
    image: "vesak",
    href: "#page=template&template=nature",
  },
  {
    title: "Showcase",
    subtitle: "Give an idea a stage",
    description:
      "Build a compact product or portfolio scene around your own marker image and share it with a QR code.",
    image: "wedding-invitation",
    href: "#page=template&template=product",
  },
];
function HomeUses() {
  const [active, setActive] = useState(0);
  const item = useCases[active];
  return (
    <section
      className="site-section home-uses"
      aria-labelledby="home-uses-heading"
    >
      <div className="home-centered-heading">
        <span className="site-kicker">MADE FOR YOUR MOMENTS</span>
        <h2 id="home-uses-heading">
          One studio. <em>Many stories.</em>
        </h2>
      </div>
      <div
        className="home-use-tabs"
        role="tablist"
        aria-label="Explore ways to use WonderLab"
      >
        {useCases.map((caseItem, index) => (
          <button
            key={caseItem.title}
            type="button"
            role="tab"
            id={`use-tab-${index}`}
            aria-selected={active === index}
            aria-controls="home-use-panel"
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => {
              const next =
                event.key === "ArrowRight"
                  ? (index + 1) % useCases.length
                  : event.key === "ArrowLeft"
                    ? (index + useCases.length - 1) % useCases.length
                    : event.key === "Home"
                      ? 0
                      : event.key === "End"
                        ? useCases.length - 1
                        : null;
              if (next !== null) {
                event.preventDefault();
                setActive(next);
                document.getElementById(`use-tab-${next}`)?.focus();
              }
            }}
          >
            {caseItem.title}
          </button>
        ))}
      </div>
      <div
        className="home-use-panel"
        role="tabpanel"
        id="home-use-panel"
        aria-labelledby={`use-tab-${active}`}
      >
        <div className="home-use-visual">
          <img src={publicUrl(stickerPath(item.image))} alt="" loading="lazy" />
          <span>WONDERLAB / {item.title.toUpperCase()}</span>
        </div>
        <div>
          <span className="site-kicker">IDEAS TO EXPLORE</span>
          <h3>{item.subtitle}</h3>
          <p>{item.description}</p>
          <a className="site-text-link" href={item.href}>
            Explore this starting point <ArrowUpRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}

function HomePricing() {
  return (
    <section className="site-section home-pricing">
      <div>
        <span className="site-kicker">CREATE AT YOUR OWN PACE</span>
        <h2>
          Begin for free. <em>Grow when you're ready.</em>
        </h2>
        <p>
          Explore the built-in templates and editor. Custom GLB uploads require
          a WonderLab-issued paid access key; subscriptions and online billing
          are not available yet.
        </p>
      </div>
      <a className="site-button site-button-dark" href={link("pricing")}>
        See access details <ArrowUpRight size={18} />
      </a>
    </section>
  );
}

function HomeCustomBanner() {
  return (
    <section
      className="site-section home-custom-banner"
      aria-label="Create with WonderLab"
    >
      <div>
        <span className="site-kicker">YOUR BRAND, YOUR IMAGINATION</span>
        <h2>
          Something special in mind? <em>Let's build it together.</em>
        </h2>
        <p>
          Have a custom AR card or campaign idea? Talk to WonderLab about a
          creation made for your project.
        </p>
        <a className="site-button site-button-dark" href={link("contact")}>
          Contact WonderLab <ArrowUpRight size={18} />
        </a>
      </div>
      <img
        src={publicUrl("brand/mini-project-hero.png")}
        alt="WonderLab's illustrated augmented reality experience"
        loading="lazy"
      />
    </section>
  );
}

const resources = [
  {
    number: "01",
    title: "Choose a template",
    description: "Browse WonderLab's original starters and card themes.",
    image: "christmas",
    href: "#page=templates",
  },
  {
    number: "02",
    title: "Duplicate & design",
    description: "Open an independent copy and arrange its objects in Studio.",
    image: "birthday",
    href: "#page=template&template=card-birthday",
  },
  {
    number: "03",
    title: "Create your marker",
    description: "Add your marker image and create its .mind tracking file.",
    image: "vesak",
    href: "#page=how-it-works",
  },
];
function HomeResources() {
  return (
    <section className="site-section home-resources">
      <div className="home-centered-heading">
        <span className="site-kicker">YOUR FIRST CREATION</span>
        <h2>
          A friendly guide to <em>getting started.</em>
        </h2>
        <p>Three useful places to begin, all in WonderLab.</p>
      </div>
      <div className="home-resources-grid">
        {resources.map((item) => (
          <a key={item.number} href={item.href} className="home-resource-card">
            <span className="home-resource-art">
              <img
                src={publicUrl(stickerPath(item.image))}
                alt=""
                loading="lazy"
              />
              <b>{item.number}</b>
            </span>
            <strong>
              {item.title} <ArrowUpRight size={17} />
            </strong>
            <p>{item.description}</p>
          </a>
        ))}
      </div>
    </section>
  );
}
