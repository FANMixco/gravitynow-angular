import { DestroyRef, Injectable, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';

type LanguagePreference = 'browser' | 'en' | 'es';
type ThemePreference = 'system' | 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class DisplaySettingsService {
  private readonly metric = signal(localStorage.getItem('isMetric') !== 'false');
  private readonly theme = signal<ThemePreference>('system');
  private readonly systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly compactMode = signal<boolean | null>(null);
  private readonly language = signal<LanguagePreference>(this.readLanguagePreference());
  private readonly loadingLanguage = signal(false);
  private readonly failedLanguage = signal(false);
  private languageRequest = 0;
  readonly isMetric = this.metric.asReadonly();
  readonly themePreference = this.theme.asReadonly();
  readonly compact = this.compactMode.asReadonly();
  readonly languagePreference = this.language.asReadonly();
  readonly languageLoading = this.loadingLanguage.asReadonly();
  readonly languageFailed = this.failedLanguage.asReadonly();

  constructor(private translate: TranslateService, destroyRef: DestroyRef) {
    const updateSystemTheme = () => this.applyTheme();
    const updateBrowserLanguage = () => {
      if (this.compactMode() || this.language() === 'browser') this.applyLanguage('browser', false);
    };
    this.systemTheme.addEventListener('change', updateSystemTheme);
    window.addEventListener('languagechange', updateBrowserLanguage);
    destroyRef.onDestroy(() => {
      this.systemTheme.removeEventListener('change', updateSystemTheme);
      window.removeEventListener('languagechange', updateBrowserLanguage);
    });
    this.applyAppearance();
  }

  setCompact(compact: boolean) {
    if (this.compactMode() === compact) return;
    this.compactMode.set(compact);
    if (!compact) {
      const saved = localStorage.getItem('darkMode');
      this.theme.set(saved === 'true' ? 'dark' : saved === 'false' ? 'light' : 'system');
    }
    this.applyTheme();
    this.applyLanguage(compact ? 'browser' : this.language(), false);
  }

  setLanguage(preference: string) {
    if (this.compactMode() || this.loadingLanguage()) return;
    if (preference === 'browser' || preference === 'en' || preference === 'es') {
      this.applyLanguage(preference, true);
    }
  }

  setMetric(isMetric: boolean) {
    this.metric.set(isMetric);
    localStorage.setItem('isMetric', String(isMetric));
    localStorage.setItem('defaultUnits', isMetric ? 'm/s²' : 'ft/s²');
    this.applyAppearance();
  }

  setTheme(preference: string) {
    if (this.compactMode() !== false) return;
    if (preference === 'system' || preference === 'light' || preference === 'dark') {
      this.theme.set(preference);
      if (preference === 'system') localStorage.removeItem('darkMode');
      else localStorage.setItem('darkMode', String(preference === 'dark'));
      this.applyTheme();
    }
  }

  private applyAppearance() {
    this.applyTheme();
    document.documentElement.dataset['gravityUnits'] = this.metric() ? 'metric' : 'imperial';
  }

  private applyTheme() {
    const preference = this.compactMode() ? 'system' : this.theme();
    document.documentElement.dataset['bsTheme'] = preference === 'system'
      ? (this.systemTheme.matches ? 'dark' : 'light')
      : preference;
  }

  private readLanguagePreference(): LanguagePreference {
    const saved = localStorage.getItem('language');
    return saved === 'en' || saved === 'es' ? saved : 'browser';
  }

  private applyLanguage(preference: LanguagePreference, save: boolean) {
    const lang = preference === 'browser' ? (this.translate.getBrowserLang() === 'es' ? 'es' : 'en') : preference;
    const request = ++this.languageRequest;
    this.loadingLanguage.set(true);
    this.failedLanguage.set(false);

    // Load before switching so an earlier request cannot activate after a route change.
    const translations = this.translate.getLangs().includes(lang) ? of(null) : this.translate.getTranslation(lang);
    translations.subscribe({
      next: () => {
        if (request !== this.languageRequest) return;
        this.translate.use(lang);
        document.documentElement.lang = lang;
        if (save) {
          this.language.set(preference);
          localStorage.setItem('language', preference);
        }
        this.loadingLanguage.set(false);
      },
      error: () => {
        if (request !== this.languageRequest) return;
        this.failedLanguage.set(true);
        this.loadingLanguage.set(false);
      }
    });
  }
}
