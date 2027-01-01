import type { Child } from 'hono/jsx'

export type Lang = 'ja' | 'en'

export const parseLang = (value: string | undefined): Lang => (value === 'en' ? 'en' : 'ja')

// The links work without JavaScript (?lang=en is rendered on the server);
// src/js/main.js switches panels in place and remembers the choice.
export const LanguageSelector = ({ lang }: { lang: Lang }) => (
  <nav id="lang" aria-label="Language selector">
    <a id="lang-ja" data-lang="ja" href="?lang=ja" hreflang="ja" lang="ja" class={lang === 'ja' ? 'font-bold' : undefined} aria-current={lang === 'ja' ? 'true' : undefined}>日本語</a>
    <span>/</span>
    <a id="lang-en" data-lang="en" href="?lang=en" hreflang="en" lang="en" class={lang === 'en' ? 'font-bold' : undefined} aria-current={lang === 'en' ? 'true' : undefined}>English</a>
  </nav>
)

interface LanguageSectionProps {
  title: string
  lang: Lang
  ja: Child
  en: Child
}

export const LanguageSection = ({ title, lang, ja, en }: LanguageSectionProps) => (
  <section data-lang-root data-active-lang={lang}>
    <h2>{title}</h2>
    <LanguageSelector lang={lang} />
    <div data-lang-panel="ja" lang="ja" hidden={lang !== 'ja'}>
      {ja}
    </div>
    <div data-lang-panel="en" lang="en" hidden={lang !== 'en'}>
      {en}
    </div>
  </section>
)
