import { ThemeName } from "../../types/portfolio";
import { Text } from "../../data/text";
import { themeNames, themes } from "../../data/themes";

interface ThemeStepProps {
  current: ThemeName;
  available?: ThemeName[];
  ready?: boolean;
  labels: Text["builder"]["theme"];
  names: Text["themes"]["items"];
  onChange: (theme: ThemeName) => void;
}

export default function ThemeStep({ current, labels, names, onChange, available = themeNames, ready = true }: ThemeStepProps) {
  return (
    <div>
      <p className="step-label">{labels.label}</p>
      <div className="theme-picker">
        {available.map((name) => { const index=themeNames.indexOf(name); return (
          <button
            type="button"
            key={name}
            className={`theme-option ${current === name ? "active" : ""}`}
            disabled={!ready}
            onClick={() => onChange(name)}
            aria-pressed={current === name}
          >
            <span
              className="swatch"
              style={{ background: `linear-gradient(135deg, ${themes[name].accent}, ${themes[name].accent2})` }}
            />
            <strong>{names[index].name}</strong>
            <small>{names[index].text}</small>
          </button>
        ); })}
      </div>
      <p className="ready-note">{labels.ready}</p>
    </div>
  );
}
