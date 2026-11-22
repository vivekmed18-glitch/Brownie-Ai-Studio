export interface ColorTheme {
  id: string;
  name: string;
  emoji: string;
  bgName: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  styleMood: string;
}

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'black-cherry',
    name: 'Black Cherry (Default)',
    emoji: '🍒',
    bgName: 'Black Cherry (#430D1C)',
    bgColor: '#430D1C',
    textColor: '#FFF0D5',
    accentColor: '#FF493D',
    styleMood: 'Bespoke high-contrast editorial'
  },
  {
    id: 'sovereign-gold',
    name: 'Sovereign Gold',
    emoji: '🏛️',
    bgName: 'Deep Obsidian (#0B0D13)',
    bgColor: '#0B0D13',
    textColor: '#F3F4F6',
    accentColor: '#F59E0B',
    styleMood: 'Swiss institutional private wealth'
  },
  {
    id: 'phosphor-matrix',
    name: 'Phosphor Matrix',
    emoji: '⚡',
    bgName: 'Pitch Black (#05080E)',
    bgColor: '#05080E',
    textColor: '#E0F2FE',
    accentColor: '#00FF9D',
    styleMood: 'Modernized Bloomberg CRT terminal'
  },
  {
    id: 'citadel-ocean',
    name: 'Citadel Ocean',
    emoji: '🌊',
    bgName: 'Deep Abyssal Navy (#080E1A)',
    bgColor: '#080E1A',
    textColor: '#E2E8F0',
    accentColor: '#00F2FE',
    styleMood: 'Citadel / Jane Street quant desk'
  },
  {
    id: 'espresso-cream',
    name: 'Espresso & Cream',
    emoji: '☕',
    bgName: 'Smoked Espresso (#161210)',
    bgColor: '#161210',
    textColor: '#F7EFE5',
    accentColor: '#FF6B4A',
    styleMood: 'Warm Scandinavian stealth'
  },
  {
    id: 'deep-blue',
    name: 'Deep Blue & Electric Yellow',
    emoji: '⚡',
    bgName: 'Deep Blue (#07518A)',
    bgColor: '#07518A',
    textColor: '#FFF0D5',
    accentColor: '#F5E500',
    styleMood: 'High-contrast studio precision'
  }
];

export function getActiveTheme(): string {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('theme');
    if (q && COLOR_THEMES.some(t => t.id === q)) return q;
    const saved = localStorage.getItem('brownie_theme');
    if (saved && COLOR_THEMES.some(t => t.id === saved)) return saved;
  } catch (e) {}
  return 'black-cherry';
}

export function applyTheme(themeId: string): void {
  const theme = COLOR_THEMES.find(t => t.id === themeId) || COLOR_THEMES[0];
  COLOR_THEMES.forEach(t => {
    document.documentElement.classList.remove('theme-' + t.id);
    if (document.body) {
      document.body.classList.remove('theme-' + t.id);
    }
  });
  document.documentElement.classList.add('theme-' + theme.id);
  if (document.body) {
    document.body.classList.add('theme-' + theme.id);
  }
  try {
    localStorage.setItem('brownie_theme', theme.id);
  } catch (e) {}

  // Sync meta theme-color tag
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme.bgColor);
  }
}
