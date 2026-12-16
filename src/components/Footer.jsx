import { Link } from "react-router-dom";
import Icon from "./Icon";
import LanguageSwitcher from "./LanguageSwitcher";
import Wordmark from "./Wordmark";
import { useLocale } from "../hooks/useLocale";
import { SHOW_WORDS_PAGE } from "../lib/features";
import { blogUrl, deleteAccountUrl, guideUrl } from "../lib/staticPages";

// Worked out once when the app loads, not while rendering (React purity rule)
const YEAR = new Date().getFullYear();

const learnLinks = [
  { to: "/courses", key: "nav.courses" },
  ...(SHOW_WORDS_PAGE ? [{ to: "/words", key: "nav.words" }] : []),
  { to: "/practice", key: "nav.practice" },
  { to: "/quiz", key: "nav.quiz" },
];

// The guide and the blog are separate static pages (src/lib/staticPages.js),
// so they use href, in the learner's content language
function staticLinks(contentLocale) {
  return [
    { href: guideUrl(contentLocale), key: "nav.guide" },
    { href: blogUrl(contentLocale), key: "footer.articles" },
  ];
}

function aboutLinks(contentLocale) {
  return [
    { to: "/account", key: "footer.feedback" },
    { to: "/privacy", key: "footer.privacy" },
    { to: "/terms", key: "footer.terms" },
    // A separate static page (public/<lang>/delete-account/), so it uses href, not to
    { href: deleteAccountUrl(contentLocale), key: "footer.deleteAccount" },
  ];
}

// How learners can reach us when they have a problem.
// wa.me links open a WhatsApp chat (number without "+" or spaces).
const CONTACT = {
  whatsappUrl: "https://wa.me/966567506579",
  whatsappLabel: "+966 56 750 6579",
  email: "lahjioapp@gmail.com",
};

const WHATSAPP_ICON =
  "M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3zm-3 5c.4 0 .6 0 .8.5l.7 1.6c.1.3 0 .5-.2.7l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.3.7-.2l1.6.7c.5.2.5.4.5.8 0 1-1 2-2 2-3.6 0-7-3.4-7-7 0-1 1-2 2-2z";

// Social pages. Paste each page's full link into `url` (e.g.
// "https://facebook.com/lahjio"). Without a link the icon shows faded and
// doesn't click, so nobody lands on a broken page.
const socialLinks = [
  {
    name: "Facebook",
    url: "https://facebook.com/lahjioapp",
    path: "M14 8h2V5h-2.5C11 5 10 6.6 10 8.7V10H8v3h2v7h3v-7h2.4l.6-3h-3V9c0-.6.4-1 1-1z",
  },
  {
    name: "YouTube",
    url: "https://youtube.com/@lahjio",
    path: "M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zm4 4v6l5-3z",
  },
  {
    name: "Instagram",
    url: "https://www.instagram.com/lahjioapp",
    path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm5 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm5.5-3.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z",
  },
  {
    name: "WhatsApp",
    url: CONTACT.whatsappUrl,
    path: WHATSAPP_ICON,
  },
  {
    name: "TikTok",
    url: "https://www.tiktok.com/@lahjio",
    path: "M14 3h3a4 4 0 0 0 4 4v3a7 7 0 0 1-4-1.3V15a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3z",
  },
];

// Round social icons; faded until a link is added above
function SocialLinks() {
  const { t } = useLocale();
  return (
    <ul className="flex gap-2">
      {socialLinks.map((social) => {
        const icon = (
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="currentColor" fillRule="evenodd">
            <path d={social.path} />
          </svg>
        );
        const round = "flex size-11 items-center justify-center rounded-full bg-white/10";
        return (
          <li key={social.name}>
            {social.url ? (
              <a
                href={social.url}
                target="_blank"
                rel="noreferrer"
                aria-label={social.name}
                className={`${round} text-lime hover:bg-white/20`}
              >
                {icon}
              </a>
            ) : (
              <span title={`${social.name}: ${t("footer.soon")}`} className={`${round} text-white/30`}>
                {icon}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// A titled list of links, used for the "Learn" and "Lahjio" columns
function LinkColumn({ title, links }) {
  const { t } = useLocale();
  return (
    <div>
      <p className="font-display text-base font-bold text-white">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.key}>
            {/* "href" links go to a plain page outside the app; "to" links stay inside it */}
            {link.href ? (
              <a href={link.href} className="hover:text-lime">
                {t(link.key)}
              </a>
            ) : (
              <Link to={link.to} className="hover:text-lime">
                {t(link.key)}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// "Need help?" box: learners can message us on WhatsApp or by email
function ContactBox() {
  const { t } = useLocale();
  const button =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-2xl border border-ink px-5 py-2.5 text-sm font-bold transition";
  return (
    <div className="mt-10 flex flex-col gap-4 rounded-3xl bg-lime p-6 text-ink sm:flex-row sm:items-center">
      <div className="flex-1">
        <p className="font-display text-xl font-extrabold">{t("footer.helpTitle")}</p>
        <p className="mt-1 text-slate-800">{t("footer.helpText")}</p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={CONTACT.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className={`${button} bg-ink text-white hover:bg-slate-800`}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5" fill="currentColor" fillRule="evenodd">
            <path d={WHATSAPP_ICON} />
          </svg>
          {t("footer.whatsapp")}
          {/* The number always reads left to right, even in Urdu */}
          <span dir="ltr" className="font-normal">{CONTACT.whatsappLabel}</span>
        </a>
        <a
          href={`mailto:${CONTACT.email}`}
          className={`${button} bg-white text-ink hover:bg-slate-100`}
        >
          <Icon name="mail" className="size-5 text-emerald-600" />
          <span dir="ltr">{CONTACT.email}</span>
        </a>
      </div>
    </div>
  );
}

// Site footer: logo, links, notes and copyright, on a dark ink background (Bold design).
// Extra bottom padding on phones so the tab bar never covers it.
// roomForTabs: leave space at the bottom for the phone tab bar
export default function Footer({ roomForTabs = true }) {
  const { t, num, contentLocale } = useLocale();

  return (
    <footer className={`bg-ink text-sm text-slate-300 lg:pb-0 ${roomForTabs ? "pb-24" : "pb-[env(safe-area-inset-bottom)]"}`}>
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-[2fr_1fr_1fr]">
          <div className="space-y-3">
            <Wordmark light className="text-[44px]" />
            <p>{t("footer.tagline")}</p>
            <p>{t("footer.madeFor")}</p>
            <SocialLinks />
            <LanguageSwitcher onDark />
          </div>
          <LinkColumn title={t("footer.learn")} links={[...learnLinks, ...staticLinks(contentLocale)]} />
          <LinkColumn title="Lahjio" links={aboutLinks(contentLocale)} />
        </div>

        <ContactBox />

        <div className="mt-8 space-y-1 rounded-2xl bg-white/5 p-4 text-xs text-slate-400">
          <p>{t("footer.install")}</p>
          <p>{t("footer.beta")}</p>
        </div>

        <p className="mt-6 text-xs text-slate-400">{t("footer.copyright", { year: num(YEAR) })}</p>
      </div>
    </footer>
  );
}
