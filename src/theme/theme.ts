export type ThemeName =
  | 'pink'
  | 'blue'
  | 'green'
  | 'purple'
  | 'yellow';

export type AppTheme = {
  name: ThemeName;
  label: string;

  primary: string;
  pastel: string;
  soft: string;

  background: string;
  card: string;

  text: string;
  mutedText: string;

  border: string;

  danger: string;
};

export const themes: Record<
  ThemeName,
  AppTheme
> = {
  pink: {
    name: 'pink',
    label: 'Rosa',

    primary: '#E96A9D',
    pastel: '#F8C8DB',
    soft: '#FDEAF1',

    background: '#F9F9F9',
    card: '#FFFFFF',

    text: '#222222',
    mutedText: '#777777',

    border: '#EEEEEE',

    danger: '#C84D5D',
  },

  blue: {
    name: 'blue',
    label: 'Azul',

    primary: '#6A9EE9',
    pastel: '#C8DDF8',
    soft: '#EAF2FD',

    background: '#F9F9F9',
    card: '#FFFFFF',

    text: '#222222',
    mutedText: '#777777',

    border: '#EEEEEE',

    danger: '#C84D5D',
  },

  green: {
    name: 'green',
    label: 'Verde',

    primary: '#70B983',
    pastel: '#CDE8D3',
    soft: '#EDF7EF',

    background: '#F9F9F9',
    card: '#FFFFFF',

    text: '#222222',
    mutedText: '#777777',

    border: '#EEEEEE',

    danger: '#C84D5D',
  },

  purple: {
    name: 'purple',
    label: 'Morado',

    primary: '#9A7BD8',
    pastel: '#DCD0F3',
    soft: '#F1ECFA',

    background: '#F9F9F9',
    card: '#FFFFFF',

    text: '#222222',
    mutedText: '#777777',

    border: '#EEEEEE',

    danger: '#C84D5D',
  },

  yellow: {
    name: 'yellow',
    label: 'Amarillo',

    primary: '#D8AC4C',
    pastel: '#F3E3AF',
    soft: '#FBF5DF',

    background: '#F9F9F9',
    card: '#FFFFFF',

    text: '#222222',
    mutedText: '#777777',

    border: '#EEEEEE',

    danger: '#C84D5D',
  },
};

export const DEFAULT_THEME:
  ThemeName = 'pink';