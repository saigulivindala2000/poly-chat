import { LANGUAGES } from '../services/translationService';

export default function LanguageSelector({ selectedLanguage, onLanguageChange, label, id }) {
  return (
    <div className="language-selector">
      {label && <label className="language-label" htmlFor={id}>{label}</label>}
      <div className="language-select-wrapper">
        <span className="language-flag">
          {LANGUAGES.find(l => l.code === selectedLanguage)?.flag || '🌐'}
        </span>
        <select
          id={id}
          className="language-select"
          value={selectedLanguage}
          onChange={(e) => onLanguageChange(e.target.value)}
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.flag} {lang.name} ({lang.nativeName})
            </option>
          ))}
        </select>
        <svg className="select-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  );
}
