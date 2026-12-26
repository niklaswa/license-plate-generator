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
          {config.ukFlag && <RegionSelect {...{ config, update }} label={t.flag} none="United Kingdom" />}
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
    case 'FIN':
      return <RegionSelect {...{ config, update }} label={t.plateType} none={t.plateTypeNormal} />;
    default:
      return hasDetails(config) && <CountryDetails {...{ config, update, t, language }} />;
  }
}

/** Swedish vanity plates have no place for the sticker. */
const hasYearSticker = (config: PlateConfig) =>
  COUNTRIES[config.country].yearSticker !== undefined && !(config.country === 'S' && config.personalized);
const hasDetails = (config: PlateConfig) => COUNTRIES[config.country].emblem !== null || hasYearSticker(config);

function CountryDetails({ config, update, t, language }: Props) {
  const { emblem, yearSticker } = COUNTRIES[config.country];
  const lastYear = yearSticker?.years?.[1];
  return (
    <>
      {emblem && (
        <div>
          <Checkbox
            label={emblem === 'seal' ? t.showSeal : t.showEmblem}
            checked={config.showEmblem}
            onChange={(showEmblem) => update({ showEmblem })}
          />
          {config.showEmblem && <CountryRegion {...{ config, update, t }} />}
        </div>
      )}
      {hasYearSticker(config) && (
        <StickerSettings
          {...{ config, update, language }}
          label={lastYear ? t.showOldSticker.replace('{year}', String(lastYear)) : t.showSticker}
          monthLabel={t.stickerMonth}
          yearLabel={t.stickerYear}
        />
      )}
    </>
  );
}

function CountryRegion({ config, update, t }: Omit<Props, 'language'>) {
  switch (config.country) {
    case 'A':
      return <RegionSelect {...{ config, update }} label={t.state} />;
    case 'F':
    case 'SLO':
      // Older links and unknown codes have no region.
      return <RegionSelect {...{ config, update }} label={t.region} none={config.region ? undefined : '–'} />;
    case 'I':
      return <RegionSelect {...{ config, update }} label={t.plateType} none={t.plateTypeNormal} />;
    default:
      return null;
  }
}

interface RegionSelectProps extends Pick<Props, 'config' | 'update'> {
  label: string;
  /** Name of the choice without a region, if there is one. */
  none?: string;
}

function RegionSelect({ config, update, label, none }: RegionSelectProps) {
  const options = Object.entries(REGIONS[config.country]!).map(([value, { name }]) => ({ value, label: name }));
  if (none !== undefined) options.unshift({ value: '', label: none });
  return <Select label={label} value={config.region} options={options} onChange={(region) => update({ region })} />;
}

const YEARS_AHEAD = 4;

function StickerSettings({ config, update, language, label, monthLabel, yearLabel }: Omit<Props, 't'> & Record<'label' | 'monthLabel' | 'yearLabel', string>) {
  const { years: range, hasMonth } = COUNTRIES[config.country].yearSticker!;
  const [first, last] = range ?? [new Date().getFullYear(), new Date().getFullYear() + YEARS_AHEAD];
  // A shared link may contain a year outside the usual range.
  const years = new Set([config.inspectionYear, ...Array.from({ length: last - first + 1 }, (_, i) => first + i)]);
  return (
    <div>
      <Checkbox label={label} checked={config.showInspection} onChange={(showInspection) => update({ showInspection })} />
      {config.showInspection && (
        <Row>
          {hasMonth && (
            <Select label={monthLabel} value={config.inspectionMonth} options={monthOptions(language)} onChange={(inspectionMonth) => update({ inspectionMonth })} />
          )}
          <Select
            label={yearLabel}
            value={config.inspectionYear}
            options={[...years].sort().map((year) => ({ value: year, label: String(year) }))}
            onChange={(inspectionYear) => update({ inspectionYear })}
          />
        </Row>
      )}
    </div>
  );
}

function GermanDetails({ config, update, t, language }: Props) {
  const { season } = config;
  const months = monthOptions(language);

  return (
    <>
      <div>
        <Checkbox label={t.showEmblem} checked={config.showEmblem} onChange={(showEmblem) => update({ showEmblem })} />
        {config.showEmblem && (
          <Row>
            <RegionSelect {...{ config, update }} label={t.state} />
            <TextInput label={t.city} value={config.city} maxLength={MAX_CITY_LENGTH} onChange={(city) => update({ city })} />
          </Row>
        )}
      </div>
      <StickerSettings
        {...{ config, update, language }}
        label={t.showInspection}
        monthLabel={t.inspectionMonth}
        yearLabel={t.inspectionYear}
      />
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
