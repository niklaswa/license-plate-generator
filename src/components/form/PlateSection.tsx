import { Segmented, Select, TextInput } from '@/components/ui/fields';
import type { UpdatePlate } from '@/hooks/usePlateConfig';
import type { Language, Translations } from '@/i18n';
import { COUNTRIES, isMilitary, sanitizeText } from '@/lib/plate/countries';
import { REGIONS } from '@/lib/plate/regions';
import { COUNTRY_CODES, SUFFIXES, type CountryCode, type PlateConfig } from '@/lib/plate/types';
import { Section } from './Section';

interface Props {
  config: PlateConfig;
  update: UpdatePlate;
  selectCountry: (country: CountryCode) => void;
  reset: () => void;
  t: Translations;
  language: Language;
}

/** Country and everything written on the plate. */
export function PlateSection({ config, update, selectCountry, reset, t, language }: Props) {
  const { country } = config;
  const suffixLabels = { '': t.suffixNone, E: t.suffixElectric, H: t.suffixHistoric };
  const cantons = Object.entries(REGIONS.CH!).map(([value, { name }]) => ({ value, label: `${value} – ${name}` }));

  return (
    <Section
      title={t.sectionPlate}
      action={
        <button type="button" onClick={reset} className="cursor-pointer text-sm text-muted underline underline-offset-4 transition-colors duration-200 hover:text-ink">
          {t.reset}
        </button>
      }
    >
      <Select label={t.country} value={country} options={countryOptions(language)} onChange={selectCountry} />

      {(country === 'S' || country === 'DK') && (
        <Segmented
          label={t.plateType}
          value={config.personalized ? 'personalized' : 'normal'}
          options={[
            { value: 'normal', label: t.plateTypeNormal },
            { value: 'personalized', label: t.plateTypePersonalized },
          ]}
          onChange={(value) => update({ personalized: value === 'personalized' })}
        />
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-3">
        {country === 'CH' && (
          <Select label={t.canton} value={config.region} options={cantons} onChange={(region) => update({ region })} />
        )}
        {COUNTRIES[country].fields(config).map((field) => (
          <TextInput
            key={field.key}
            label={t[field.label]}
            value={config[field.key]}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            numeric={field.allow === 'digits'}
            capitals
            onChange={(value) => update({ [field.key]: sanitizeText(field, value) })}
          />
        ))}
      </div>

      {country === 'D' && !isMilitary(config) && (
        <Segmented
          label={t.suffix}
          value={config.suffix}
          options={SUFFIXES.map((value) => ({ value, label: suffixLabels[value] }))}
          onChange={(suffix) => update({ suffix })}
        />
      )}
    </Section>
  );
}

/** Flag and name in the visitor's language, sorted by name. */
function countryOptions(language: Language): { value: CountryCode; label: string }[] {
  const names = new Intl.DisplayNames([language], { type: 'region' });
  return COUNTRY_CODES
    .map((value) => ({ value, iso: COUNTRIES[value].iso, name: names.of(COUNTRIES[value].iso)! }))
    .sort((a, b) => a.name.localeCompare(b.name, language))
    .map(({ value, iso, name }) => ({ value, label: `${flagEmoji(iso)} ${name}` }));
}

const flagEmoji = (iso: string) =>
  String.fromCodePoint(...Array.from(iso, (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65));
