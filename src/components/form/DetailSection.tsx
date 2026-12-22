import type { ReactNode } from 'react';
import { Checkbox, Segmented, Select, TextInput } from '@/components/ui/fields';
import type { UpdatePlate } from '@/hooks/usePlateConfig';
import type { Language, Translations } from '@/i18n';
import { COUNTRIES, isMilitary } from '@/lib/plate/countries';
import { MAX_CITY_LENGTH } from '@/lib/plate/hash';
import { REGIONS } from '@/lib/plate/regions';
import type { PlateConfig } from '@/lib/plate/types';
import { Section } from './Section';

interface Props {
  config: PlateConfig;
  update: UpdatePlate;
  t: Translations;
  language: Language;
}

/** Seals, emblems and other extras. Many countries have none. */
export function DetailSection({ config, update, t, language }: Props) {
  const content = details({ config, update, t, language });
  return content && <Section title={t.sectionDetails}>{content}</Section>;
}

function details({ config, update, t, language }: Props): ReactNode {
  switch (config.country) {
    case 'D':
      return isMilitary(config) ? null : <GermanDetails {...{ config, update, t, language }} />;
    case 'GB':
      return (
        <div>
          <Checkbox label={t.ukFlag} checked={config.ukFlag} onChange={(ukFlag) => update({ ukFlag })} />
          <Checkbox label={t.evStrip} checked={config.evStrip} onChange={(evStrip) => update({ evStrip })} />
        </div>
      );
    case 'DK':
      return (
        <>
          <Segmented
            label={t.danishBand}
            value={config.danishClassic ? 'classic' : 'euro'}
            options={[{ value: 'euro', label: t.danishEuro }, { value: 'classic', label: t.danishClassic }]}
            onChange={(value) => update({ danishClassic: value === 'classic' })}
          />
          <Segmented
            label={t.danishSize}
            value={config.danishSize}
            options={[{ value: 'type1', label: t.danishType1 }, { value: 'type3', label: t.danishType3 }]}
            onChange={(danishSize) => update({ danishSize })}
          />
        </>
      );
    default: {
      const { emblem } = COUNTRIES[config.country];
      if (!emblem) return null;
      return (
        <>
          <Checkbox
            label={emblem === 'seal' ? t.showSeal : t.showEmblem}
            checked={config.showEmblem}
            onChange={(showEmblem) => update({ showEmblem })}
          />
          {config.country === 'A' && config.showEmblem && <RegionSelect {...{ config, update, t }} />}
        </>
      );
    }
  }
}

function RegionSelect({ config, update, t }: Omit<Props, 'language'>) {
  const options = Object.entries(REGIONS[config.country]!).map(([value, { name }]) => ({ value, label: name }));
  return <Select label={t.state} value={config.region} options={options} onChange={(region) => update({ region })} />;
}

const YEARS_AHEAD = 4;

function GermanDetails({ config, update, t, language }: Props) {
  const { season } = config;
  const thisYear = new Date().getFullYear();
  // A shared link may contain a year outside the usual range.
  const years = new Set([config.inspectionYear, ...Array.from({ length: YEARS_AHEAD + 1 }, (_, i) => thisYear + i)]);
  const months = monthOptions(language);

  return (
    <>
      <div>
        <Checkbox label={t.showEmblem} checked={config.showEmblem} onChange={(showEmblem) => update({ showEmblem })} />
        {config.showEmblem && (
          <Row>
            <RegionSelect {...{ config, update, t }} />
            <TextInput label={t.city} value={config.city} maxLength={MAX_CITY_LENGTH} onChange={(city) => update({ city })} />
          </Row>
        )}
      </div>
      <div>
        <Checkbox label={t.showInspection} checked={config.showInspection} onChange={(showInspection) => update({ showInspection })} />
        {config.showInspection && (
          <Row>
            <Select label={t.inspectionMonth} value={config.inspectionMonth} options={months} onChange={(inspectionMonth) => update({ inspectionMonth })} />
            <Select
              label={t.inspectionYear}
              value={config.inspectionYear}
              options={[...years].sort().map((year) => ({ value: year, label: String(year) }))}
              onChange={(inspectionYear) => update({ inspectionYear })}
            />
          </Row>
        )}
      </div>
      <div>
        <Checkbox label={t.season} checked={season !== null} onChange={(checked) => update({ season: checked ? { start: 4, end: 10 } : null })} />
        {season && (
          <Row>
            <Select label={t.seasonFrom} value={season.start} options={months} onChange={(start) => update({ season: { ...season, start } })} />
            <Select label={t.seasonTo} value={season.end} options={months} onChange={(end) => update({ season: { ...season, end } })} />
          </Row>
        )}
      </div>
    </>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="mt-1 grid grid-cols-2 gap-3">{children}</div>;
}

function monthOptions(language: Language) {
  const format = new Intl.DateTimeFormat(language, { month: 'long' });
  return Array.from({ length: 12 }, (_, index) => ({ value: index + 1, label: format.format(new Date(2000, index)) }));
}
