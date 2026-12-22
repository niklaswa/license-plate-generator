import { LANGUAGE_CODES, LANGUAGES, type Language } from '@/i18n/languages';
import { LanguageLink } from './LanguageLink';

const MENU_ID = 'languages';

/** Plain links in a popover, so it works without JavaScript and for crawlers. */
export function LanguageMenu({ label, language }: { label: string; language: Language }) {
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        popoverTarget={MENU_ID}
        aria-label={`${label}: ${LANGUAGES[language].name}`}
        className="select-arrow h-11 cursor-pointer rounded-lg border border-line bg-field pr-9 pl-3 transition-colors duration-200 hover:border-muted"
      >
        {LANGUAGES[language].name}
      </button>
      <nav
        id={MENU_ID}
        popover="auto"
        aria-label={label}
        className="absolute top-19 right-4 left-auto m-0 w-44 rounded-lg border border-line bg-field p-1 text-ink shadow-lg lg:right-[calc(50vw-31rem)]"
      >
        <ul>
          {LANGUAGE_CODES.map((code) => (
            <li key={code}>
              <LanguageLink
                language={code}
                current={code === language}
                className="block rounded-md px-3 py-2 hover:bg-track aria-[current]:font-bold aria-[current]:text-accent"
              >
                {LANGUAGES[code].name}
              </LanguageLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
