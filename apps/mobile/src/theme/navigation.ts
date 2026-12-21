import { DarkTheme, DefaultTheme } from 'expo-router';

// A navegação não lê classes: repete valores de src/global.css.
export const lightTheme = {
  ...DefaultTheme,
  colors: {
    primary: '#2D2DA0',
    background: '#F2F2F5',
    card: '#FFFFFF',
    text: '#0F1020',
    border: '#E6E6EE',
    notification: '#F0524A',
  },
};

export const darkTheme = {
  ...DarkTheme,
  colors: {
    primary: '#D7F75B',
    background: '#09090F',
    card: '#15151F',
    text: '#F4F4F8',
    border: '#2A2A38',
    notification: '#FF7A70',
  },
};
