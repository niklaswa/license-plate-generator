'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import {
  GermanPlateConfig,
  GermanState,
  STATE_NAMES,
  AustrianState,
  AUSTRIAN_STATE_NAMES,
  SwissCanton,
  SWISS_CANTON_NAMES,
  PlateWidth,
  PlateSuffix,
  PlateStyle,
  PlateType,
  Country,
  DanishVariant,
  DanishPlateType,
} from '@/types/plate';
import LicensePlate from './LicensePlate';
import { useTranslation, Language, LANGUAGE_NAMES, LANGUAGE_FLAGS, SUPPORTED_LANGUAGES } from '@/i18n';
import { COUNTRY_PLATE_FONTS, PLATE_FONT_DEFINITIONS, PlateFontId } from '@/lib/plateFonts';
import {
  COUNTRY_FLAGS,
  COUNTRY_TEXT_FIELDS,
  RIGHT_BAND_COUNTRIES,
  COAT_OF_ARMS_COUNTRIES,
  AUSTRIA_GREEN,
  getCountrySwitchPatch,
} from '@/lib/countryConfig';
import { DEFAULT_CONFIG, CURRENT_YEAR, parseConfigFromHash, configToHash } from '@/lib/plateSerialization';
import { exportPlateAsPng } from '@/lib/exportPlate';
import { TextField, SelectField, ColorField, CheckboxField, CollapsibleSection, Field } from './controls';

const upperSlice = (max: number) => (raw: string) => raw.toUpperCase().slice(0, max);

export default function PlateGenerator() {
  const { t, language, changeLanguage } = useTranslation();
  const [config, setConfig] = useState<GermanPlateConfig>(DEFAULT_CONFIG);
  const [showGermanOptions, setShowGermanOptions] = useState(true);
  const [showAustrianOptions, setShowAustrianOptions] = useState(true);
  const [showSwissOptions, setShowSwissOptions] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const plateRef = useRef<HTMLDivElement>(null);

  // Initialize from hash on mount (client-side only) and follow back/forward.
  useEffect(() => {
    const apply = () => {
      const next = parseConfigFromHash();
      setConfig(next);
      setShowGermanOptions(next.country === 'D');
    };
    apply();
    setIsInitialized(true);
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  // Reflect config into the URL hash (replaceState avoids polluting history).
  useEffect(() => {
    if (!isInitialized) return;
    window.history.replaceState(null, '', `#${configToHash(config)}`);
  }, [config, isInitialized]);

  // Country/plate-type driven text & colour defaults.
  useEffect(() => {
    if (!isInitialized) return;
    setConfig(prev => {
      const next = { ...prev };

      // Austrian plates default to the EV-green font colour.
      if (prev.country === 'A') {
        next.fontColor = AUSTRIA_GREEN;
      } else if (prev.fontColor === AUSTRIA_GREEN) {
        next.fontColor = '#000000';
      }

      // Sweden / Denmark seed a format-appropriate default text.
      if (prev.country === 'S') {
        if (prev.plateType === 'normal') next.plateText = 'ABC123';
      } else if (prev.country === 'DK') {
        if (prev.plateType === 'normal') next.plateText = 'AB12345';
      } else if (prev.plateText === 'ABC123' || prev.plateText === 'AB12345') {
        next.plateText = DEFAULT_CONFIG.plateText;
      }

      return next;
    });
  }, [config.country, config.plateType, isInitialized]);

  const handleChange = useCallback((field: keyof GermanPlateConfig, value: string | boolean | number) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  }, []);

  // Firefox has known gaps rendering foreignObject/SVG during export.
  const isFirefox = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('firefox');

  const exportAsPNG = useCallback(async () => {
    if (!plateRef.current) return;
    setIsExporting(true);
    try {
      await exportPlateAsPng(plateRef.current, config);
    } catch (error) {
      console.debug('[Export] Export failed:', error);
      alert(t.exportFailed);
    } finally {
      setIsExporting(false);
    }
  }, [config, t]);

  const { country } = config;
  const isDenmarkOrSweden = country === 'S' || country === 'DK';

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 dark:from-gray-900 dark:via-purple-950 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header with Language Selector and Links */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/niklaswa/license-plate-generator"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-sm font-medium rounded-xl border border-white/20 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-purple-500/25"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              GitHub
            </a>
            <a
              href="https://ts.la/niklas82130"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-red-500/80 hover:bg-red-500 backdrop-blur-sm text-white text-sm font-medium rounded-xl border border-red-400/30 transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-red-500/25"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="-38.0376 -63.1255 329.6592 378.753"><path d="M126.806 252.502l35.476-199.519c33.815 0 44.481 3.708 46.021 18.843 0 0 22.684-8.458 34.125-25.636-44.646-20.688-89.505-21.621-89.505-21.621l-26.176 31.882.059-.004-26.176-31.883s-44.86.934-89.5 21.622c11.431 17.178 34.124 25.636 34.124 25.636 1.549-15.136 12.202-18.844 45.79-18.868l35.762 199.548"/><path d="M126.792 15.36c36.09-.276 77.399 5.583 119.687 24.014 5.652-10.173 7.105-14.669 7.105-14.669C207.357 6.416 164.066.157 126.787 0 89.51.157 46.221 6.417 0 24.705c0 0 2.062 5.538 7.1 14.669 42.28-18.431 83.596-24.29 119.687-24.014h.005"/></svg>
              Tesla
            </a>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
            <span>🌐</span>
            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value as Language)}
              aria-label="Language"
              className="bg-transparent text-white text-sm focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang} value={lang} className="bg-gray-800 text-white">
                  {LANGUAGE_FLAGS[lang]} {LANGUAGE_NAMES[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-center mb-8 text-white drop-shadow-lg">
          {t.pageTitle}
        </h1>

        {/* Controls */}
        <div className="glass-card rounded-2xl shadow-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-white">
            {t.configureTitle}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Country Selection */}
            <SelectField
              label={t.country}
              value={country}
              onChange={(newCountry: Country) => {
                setConfig(prev => ({ ...prev, ...getCountrySwitchPatch(prev, newCountry, DEFAULT_CONFIG) }));
                setShowGermanOptions(newCountry === 'D');
                setShowAustrianOptions(newCountry === 'A');
              }}
            >
              {Object.keys(t.countries).map((code) => (
                <option key={code} value={code}>
                  {COUNTRY_FLAGS[code as Country]} {t.countries[code as keyof typeof t.countries]} ({code})
                </option>
              ))}
            </SelectField>

            {/* Plate Text - for countries without coat of arms */}
            {!COAT_OF_ARMS_COUNTRIES.includes(country) && (
              <TextField
                className="md:col-span-2"
                label={isDenmarkOrSweden ? (config.plateType === 'normal' ? t.lettersAndNumbers : t.personalizedText) : t.plateText}
                value={config.plateText}
                transform={(raw) => {
                  const up = raw.toUpperCase();
                  if (country === 'DK') return up.replace(/Q/g, '').replace(/[^A-Z0-9]/g, '').slice(0, 7);
                  return up.slice(0, country === 'S' ? (config.plateType === 'normal' ? 6 : 7) : undefined);
                }}
                onChange={(v) => handleChange('plateText', v)}
                maxLength={country === 'S' ? (config.plateType === 'normal' ? 6 : 7) : country === 'DK' ? 7 : undefined}
                placeholder={
                  country === 'S'
                    ? (config.plateType === 'normal' ? 'ABC123' : 'MYPLATE')
                    : country === 'DK'
                      ? (config.plateType === 'normal' ? 'AB12345' : 'ELON')
                      : 'AB 123 CD'
                }
              />
            )}

            {/* Right band text - for France, Italy, Portugal */}
            {RIGHT_BAND_COUNTRIES.includes(country) && (
              <TextField
                label={t.rightBandText || 'Region/Code'}
                value={config.rightBandText}
                transform={upperSlice(3)}
                onChange={(v) => handleChange('rightBandText', v)}
                maxLength={3}
                placeholder={country === 'F' ? '75' : country === 'I' ? 'RM' : ''}
              />
            )}

            {/* German plate inputs - City Code */}
            {country === 'D' && (
              <TextField
                label={config.cityCode === 'Y' ? '🪖 Kennbuchstabe' : t.cityCode}
                value={config.cityCode}
                transform={upperSlice(3)}
                onChange={(v) => handleChange('cityCode', v)}
                maxLength={3}
                placeholder={config.cityCode === 'Y' ? 'Y' : 'M, B, HH...'}
              />
            )}

            {/* Letters input - only for German plates (not military Y) */}
            {country === 'D' && config.cityCode !== 'Y' && (
              <TextField
                label={t.letters}
                value={config.letters}
                transform={upperSlice(2)}
                onChange={(v) => handleChange('letters', v)}
                maxLength={2}
                placeholder="AB"
              />
            )}

            {/* Declarative free-text inputs (Austria, Croatia, Hungary, Slovakia, Liechtenstein) */}
            {COUNTRY_TEXT_FIELDS[country]?.map((spec) => (
              <TextField
                key={spec.field}
                label={spec.label}
                value={config[spec.field]}
                transform={upperSlice(spec.maxLength)}
                onChange={(v) => handleChange(spec.field, v)}
                maxLength={spec.maxLength}
                placeholder={spec.placeholder}
              />
            ))}

            {/* Swiss plate inputs - Canton + Number */}
            {country === 'CH' && (
              <>
                <SelectField
                  label="Kanton"
                  value={config.state as SwissCanton}
                  onChange={(canton: SwissCanton) => setConfig(prev => ({ ...prev, state: canton, cityCode: canton }))}
                >
                  {Object.entries(SWISS_CANTON_NAMES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {code} - {name}
                    </option>
                  ))}
                </SelectField>
                <TextField
                  label="Nummer"
                  value={config.numbers}
                  transform={(raw) => raw.replace(/\D/g, '').slice(0, 6)}
                  onChange={(v) => handleChange('numbers', v)}
                  maxLength={6}
                  placeholder="123456"
                />
              </>
            )}

            {/* Numbers input - only for German plates */}
            {country === 'D' && (
              <TextField
                label={config.cityCode === 'Y' ? 'Ziffernfolge' : t.numbers}
                value={config.numbers}
                transform={config.cityCode === 'Y' ? upperSlice(6) : (raw) => raw.replace(/\D/g, '').slice(0, 4)}
                onChange={(v) => handleChange('numbers', v)}
                maxLength={config.cityCode === 'Y' ? 6 : 4}
                placeholder={config.cityCode === 'Y' ? '12-AB4' : '1234'}
              />
            )}

            {/* Width Selection */}
            <SelectField label={t.plateWidth} value={config.width} onChange={(v: PlateWidth) => handleChange('width', v)}>
              <option value="standard">{t.widthStandard}</option>
              <option value="compact">{t.widthCompact}</option>
            </SelectField>

            {/* Plate Style Selection */}
            <SelectField label={t.plateStyle} value={config.plateStyle} onChange={(v: PlateStyle) => handleChange('plateStyle', v)}>
              <option value="normal">{t.styleNormal}</option>
              <option value="acrylic">{t.styleAcrylic}</option>
              <option value="3d-black-glossy">{t.style3DBlack}</option>
              <option value="3d-carbon-glossy">{t.style3DCarbon}</option>
              <option value="3d-black-matte">{t.style3DBlackMatte}</option>
              <option value="3d-carbon-matte">{t.style3DCarbonMatte}</option>
            </SelectField>

            {/* Danish options */}
            {country === 'DK' && (
              <>
                <SelectField label={t.danishStyle} value={config.danishVariant} onChange={(v: DanishVariant) => handleChange('danishVariant', v)}>
                  <option value="classic">{t.danishClassic}</option>
                  <option value="eu">{t.danishEuro}</option>
                </SelectField>
                <SelectField label={t.danishPlateType} value={config.danishPlateType} onChange={(v: DanishPlateType) => handleChange('danishPlateType', v)}>
                  <option value="type1">{t.danishType1}</option>
                  <option value="type3">{t.danishType3}</option>
                </SelectField>
                <SelectField label={t.plateType} value={config.plateType} onChange={(v: PlateType) => handleChange('plateType', v)}>
                  <option value="normal">{t.plateTypeNormal}</option>
                  <option value="personalized">{t.plateTypePersonalized}</option>
                </SelectField>
              </>
            )}

            {/* Plate Type Selection - only for Sweden */}
            {country === 'S' && (
              <SelectField label={t.plateType} value={config.plateType} onChange={(v: PlateType) => handleChange('plateType', v)}>
                <option value="normal">{t.plateTypeNormal}</option>
                <option value="personalized">{t.plateTypePersonalized}</option>
              </SelectField>
            )}

            {/* Font Color */}
            <ColorField label={t.fontColor} value={config.fontColor} onChange={(v) => handleChange('fontColor', v)} placeholder="#000000" />

            {/* Plate Font Type */}
            <Field label={t.plateFontType} className="md:col-span-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <select
                  value={config.plateFont}
                  onChange={(e) => handleChange('plateFont', e.target.value as PlateFontId)}
                  aria-label={t.plateFontType}
                  className="modern-select"
                >
                  <option value="auto">
                    {t.plateFontAuto} ({COUNTRY_PLATE_FONTS[country].officialFont})
                  </option>
                  {Object.entries(PLATE_FONT_DEFINITIONS).map(([id, def]) => (
                    <option key={id} value={id}>
                      {def.label}
                    </option>
                  ))}
                </select>
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2 text-xs text-gray-600 dark:text-gray-300">
                  {t.plateFontOfficialFor} {country}: {COUNTRY_PLATE_FONTS[country].officialFont}
                  <br />
                  {COUNTRY_PLATE_FONTS[country].sourceNote}
                </div>
              </div>
            </Field>

            {/* Background Color */}
            <ColorField label={t.backgroundColor} value={config.backgroundColor} onChange={(v) => handleChange('backgroundColor', v)} placeholder="#FFFFFF" />

            {/* Suffix Selection (E/H) - for Germany (including military) */}
            {country === 'D' && (
              <SelectField label={t.suffix} value={config.suffix} onChange={(v: PlateSuffix) => handleChange('suffix', v)}>
                <option value="">Normal</option>
                <option value="E">E (Elektro)</option>
                <option value="H">H (Oldtimer)</option>
              </SelectField>
            )}

            {/* UK Options */}
            {country === 'GB' && (
              <div className="flex flex-col gap-3">
                <CheckboxField
                  accent="blue"
                  checked={config.showUKFlag}
                  onChange={(checked) => handleChange('showUKFlag', checked)}
                  label="🇬🇧 Show UK Flag + Text"
                />
                <CheckboxField
                  accent="green"
                  checked={config.isEV}
                  onChange={(checked) => handleChange('isEV', checked)}
                  label="⚡ Electric Vehicle (Green Strip)"
                />
              </div>
            )}
          </div>

          {/* German-specific options - collapsible */}
          {country === 'D' && config.cityCode !== 'Y' && (
            <CollapsibleSection
              open={showGermanOptions}
              onToggle={() => setShowGermanOptions(!showGermanOptions)}
              flag="🇩🇪"
              title={`${t.state} / ${t.city} / Saisonkennzeichen`}
            >
              {/* State Selection */}
              <SelectField label={t.state} value={config.state as GermanState} onChange={(v: GermanState) => handleChange('state', v)}>
                {Object.entries(STATE_NAMES).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </SelectField>

              {/* City Name */}
              <TextField
                label={t.city}
                value={config.city}
                transform={(raw) => raw.slice(0, 35)}
                onChange={(v) => handleChange('city', v)}
                maxLength={35}
                placeholder="München, Düsseldorf..."
              />

              {/* HU Year */}
              <SelectField label={t.huYear} value={String(config.huYear)} onChange={(v) => handleChange('huYear', parseInt(v))}>
                {Array.from({ length: 21 }, (_, i) => CURRENT_YEAR - 10 + i).map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </SelectField>

              {/* HU Month */}
              <SelectField label={t.huMonth} value={String(config.huMonth)} onChange={(v) => handleChange('huMonth', parseInt(v))}>
                {t.months.map((monthName, index) => (
                  <option key={index + 1} value={index + 1}>{monthName}</option>
                ))}
              </SelectField>

              {/* Checkboxes */}
              <div className="flex flex-col gap-3">
                <CheckboxField
                  checked={config.showStatePlakette}
                  onChange={(checked) => handleChange('showStatePlakette', checked)}
                  label={t.showStatePlakette}
                />
                <CheckboxField
                  checked={config.showHUPlakette}
                  onChange={(checked) => handleChange('showHUPlakette', checked)}
                  label={t.showHUPlakette}
                />
                <CheckboxField
                  checked={config.seasonalPlate !== null}
                  onChange={(checked) =>
                    setConfig(prev => ({ ...prev, seasonalPlate: checked ? { startMonth: 3, endMonth: 10 } : null }))
                  }
                  label="Saisonkennzeichen"
                />
              </div>

              {/* Seasonal Plate Month Selection */}
              {config.seasonalPlate && (
                <>
                  <SelectField
                    label="Saison Start"
                    value={String(config.seasonalPlate.startMonth)}
                    onChange={(v) => setConfig(prev => ({
                      ...prev,
                      seasonalPlate: prev.seasonalPlate ? { ...prev.seasonalPlate, startMonth: parseInt(v) } : null,
                    }))}
                  >
                    {t.months.map((monthName, index) => (
                      <option key={index + 1} value={index + 1}>{monthName}</option>
                    ))}
                  </SelectField>
                  <SelectField
                    label="Saison Ende"
                    value={String(config.seasonalPlate.endMonth)}
                    onChange={(v) => setConfig(prev => ({
                      ...prev,
                      seasonalPlate: prev.seasonalPlate ? { ...prev.seasonalPlate, endMonth: parseInt(v) } : null,
                    }))}
                  >
                    {t.months.map((monthName, index) => (
                      <option key={index + 1} value={index + 1}>{monthName}</option>
                    ))}
                  </SelectField>
                </>
              )}
            </CollapsibleSection>
          )}

          {/* Austrian-specific options - collapsible */}
          {country === 'A' && (
            <CollapsibleSection
              open={showAustrianOptions}
              onToggle={() => setShowAustrianOptions(!showAustrianOptions)}
              flag="🇦🇹"
              title="Bundesland"
            >
              <SelectField label="Bundesland" value={config.state as AustrianState} onChange={(v: AustrianState) => handleChange('state', v)}>
                {Object.entries(AUSTRIAN_STATE_NAMES).map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </SelectField>
            </CollapsibleSection>
          )}

          {/* Swiss-specific options - collapsible */}
          {country === 'CH' && (
            <CollapsibleSection
              open={showSwissOptions}
              onToggle={() => setShowSwissOptions(!showSwissOptions)}
              flag="🇨🇭"
              title="Wappen anzeigen"
            >
              <div className="flex flex-col gap-3">
                <CheckboxField
                  checked={config.showStatePlakette}
                  onChange={(checked) => handleChange('showStatePlakette', checked)}
                  label="Schweizer & Kantonswappen anzeigen"
                />
              </div>
            </CollapsibleSection>
          )}
        </div>

        {/* Preview */}
        <div className="glass-card rounded-2xl shadow-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-white">
            {t.previewTitle}
          </h2>
          <div className="p-8 bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-xl overflow-x-auto overflow-y-hidden [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:bg-purple-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent shadow-inner">
            <div className="flex justify-center min-w-fit">
              <LicensePlate ref={plateRef} config={config} scale={1.5} />
            </div>
          </div>
        </div>

        {/* Export Button */}
        <div className="text-center pb-8">
          <button
            onClick={exportAsPNG}
            disabled={isExporting}
            className="px-10 py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-2xl shadow-lg shadow-purple-500/30 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/40 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center gap-2 mx-auto"
          >
            {isExporting ? (
              <>
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Exportiere...
              </>
            ) : (
              <>
                📥 {t.exportPNG}
              </>
            )}
          </button>
          <p className="mt-3 text-sm text-white/70">
            Export: 420 × dynamisch px
          </p>
          {isFirefox && (
            <div className="mt-4 p-3 bg-orange-500/20 border border-orange-400/50 rounded-xl max-w-md mx-auto">
              <p className="text-sm text-orange-200 flex items-start gap-2">
                <span className="text-lg">⚠️</span>
                <span>{t.firefoxWarning}</span>
              </p>
            </div>
          )}
        </div>

        {/* USB Installation Guide */}
        <div className="glass-card rounded-2xl shadow-2xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white flex items-center gap-2">
            {t.usbInstallTitle}
          </h2>
          <div className="space-y-3 text-gray-700 dark:text-gray-300">
            {[t.usbInstallStep1, t.usbInstallStep2, t.usbInstallStep3, t.usbInstallStep4].map((step, i) => (
              <div key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold">{i + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
