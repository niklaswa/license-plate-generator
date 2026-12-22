import { useDeferredValue, useId } from 'react';
import { ColorField, Segmented, Select } from '@/components/ui/fields';
import type { UpdatePlate } from '@/hooks/usePlateConfig';
import type { Translations } from '@/i18n';
import { COUNTRIES, FONTS } from '@/lib/plate/countries';
import { FONT_CHOICES, PLATE_EFFECTS, PLATE_STYLES, type PlateConfig, type PlateEffect } from '@/lib/plate/types';
import { PreviewOption } from './PreviewOption';
import { Section } from './Section';

interface Props {
  config: PlateConfig;
  update: UpdatePlate;
  t: Translations;
}

export function LookSection({ config, update, t }: Props) {
  const spec = COUNTRIES[config.country];
  const name = useId();
  const thumbnail = useDeferredValue(config);
  const styleLabels = {
    normal: t.styleNormal,
    acrylic: t.styleAcrylic,
    '3d-black-glossy': t.styleBlackGlossy,
    '3d-black-matte': t.styleBlackMatte,
    '3d-carbon-glossy': t.styleCarbonGlossy,
    '3d-carbon-matte': t.styleCarbonMatte,
  };

  const effectLabels = {
    scratches: t.effectScratches,
    dirt: t.effectDirt,
    bugs: t.effectBugs,
    droppings: t.effectDroppings,
    rain: t.effectRain,
    snow: t.effectSnow,
    leaf: t.effectLeaf,
  };
  const ownFont = Object.values(FONTS).find(({ font }) => font === spec.font)!;
  const fontOptions = FONT_CHOICES.map((value) => ({
    value,
    label: value === 'auto' ? `${t.fontAuto} (${ownFont.name})` : FONTS[value].name,
  }));
  const toggleEffect = (effect: PlateEffect, on: boolean) =>
    update({ effects: PLATE_EFFECTS.filter((other) => (other === effect ? on : config.effects.includes(other))) });

  return (
    <Section title={t.sectionLook}>
      <fieldset>
        <legend className="mb-1.5 text-sm text-muted">{t.plateStyle}</legend>
        <div className="grid grid-cols-2 gap-3">
          {PLATE_STYLES.map((style) => (
            <PreviewOption
              key={style}
              type="radio"
              name={name}
              label={styleLabels[style]}
              checked={config.style === style}
              onChange={() => update({ style })}
              preview={{ ...thumbnail, style, effects: [] }}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1.5 text-sm text-muted">{t.effects}</legend>
        <div className="grid grid-cols-2 gap-3">
          {PLATE_EFFECTS.map((effect) => (
            <PreviewOption
              key={effect}
              type="checkbox"
              label={effectLabels[effect]}
              checked={config.effects.includes(effect)}
              onChange={(checked) => toggleEffect(effect, checked)}
              preview={{ ...thumbnail, effects: [effect] }}
              zoomed
            />
          ))}
        </div>
      </fieldset>

      <Select label={t.font} value={config.font} options={fontOptions} onChange={(font) => update({ font })} />

      <Segmented
        label={t.plateWidth}
        value={config.width}
        options={[{ value: 'standard', label: t.widthStandard }, { value: 'compact', label: t.widthCompact }]}
        onChange={(width) => update({ width })}
      />

      <div className="grid grid-cols-2 gap-3">
        <ColorField
          label={t.textColor}
          value={config.textColor}
          presets={[spec.textColor, ...(spec.textAlternatives ?? [])]}
          onChange={(textColor) => update({ textColor })}
        />
        <ColorField
          label={t.backgroundColor}
          value={config.backgroundColor}
          presets={[spec.backgroundColor, ...(spec.backgroundAlternatives ?? [])]}
          onChange={(backgroundColor) => update({ backgroundColor })}
        />
      </div>
    </Section>
  );
}
