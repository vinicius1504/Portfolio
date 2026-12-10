import type { Lang } from "./types";

export type StopId = "welcome" | "about" | "tech" | "exp" | "edu" | "projects" | "contact";

export type WorldText = {
  metaTitle: string;
  metaDescription: string;
  classic: string;
  skip: string;
  hint: string;
  hintTouch: string;
  loading: string;
  close: string;
  noWebgl: string;
  stops: Record<StopId, string>;
  welcomeTitle: string;
  welcomeText: string;
  start: string;
  stopsLabel: string;
  flipLabel: string;
  flipCta: string;
  flipPill: string;
};

export const worldText: Record<Lang, WorldText> = {
  pt: {
    metaTitle: "Vinicius Leite — Ilha 3D",
    metaDescription: "Explore o portfólio do Vinicius Leite em uma ilha 3D: chegue de barco e visite cada casinha.",
    classic: "Modo clássico",
    skip: "Pular chegada",
    hint: "Arraste para girar · role para aproximar · clique nas casinhas com a bolinha",
    hintTouch: "Arraste para girar · pinça para aproximar · toque nas casinhas com a bolinha",
    loading: "Preparando a ilha…",
    close: "Fechar",
    noWebgl: "Seu navegador não conseguiu abrir o modo 3D.",
    stops: {
      welcome: "Porto",
      about: "Sobre",
      tech: "Tecnologias",
      exp: "Experiência",
      edu: "Formação",
      projects: "Projetos",
      contact: "Contato",
    },
    welcomeTitle: "Bem-vindo à ilha!",
    welcomeText:
      "Cada casinha com uma bolinha brilhante é uma parte do meu portfólio. Clique nelas para visitar — ou use a lista de paradas.",
    start: "Começar pelo Sobre",
    stopsLabel: "Paradas",
    flipLabel: "Modo 3D",
    flipCta: "Entrar no modo 3D",
    flipPill: "Ver em 3D",
  },
  en: {
    metaTitle: "Vinicius Leite — 3D Island",
    metaDescription: "Explore Vinicius Leite's portfolio on a 3D island: arrive by boat and visit each little house.",
    classic: "Classic mode",
    skip: "Skip arrival",
    hint: "Drag to rotate · scroll to zoom · click the houses with the glowing orb",
    hintTouch: "Drag to rotate · pinch to zoom · tap the houses with the glowing orb",
    loading: "Preparing the island…",
    close: "Close",
    noWebgl: "Your browser couldn't open the 3D mode.",
    stops: {
      welcome: "Harbor",
      about: "About",
      tech: "Tech",
      exp: "Experience",
      edu: "Education",
      projects: "Projects",
      contact: "Contact",
    },
    welcomeTitle: "Welcome to the island!",
    welcomeText:
      "Every little house with a glowing orb is a part of my portfolio. Click them to visit — or use the stops list.",
    start: "Start with About",
    stopsLabel: "Stops",
    flipLabel: "3D mode",
    flipCta: "Enter 3D mode",
    flipPill: "View in 3D",
  },
};
