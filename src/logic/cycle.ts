import { CyclePhase } from '../types';

/**
 * Calculates the current day of the cycle based on the period start date.
 * @param periodStartDate The start date of the last period (ISO string).
 * @returns The current day of the cycle (1-indexed).
 */
export const calculateCurrentCycleDay = (periodStartDate: string): number => {
  const start = new Date(periodStartDate);
  const today = new Date();
  
  // Reset hours to compare dates only
  start.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays + 1; // Day 1 is the start date
};

/**
 * Determines the cycle phase based on the current day and average cycle length.
 * @param day The current day of the cycle.
 * @param cycleLength The average cycle length (default 28).
 * @returns The CyclePhase.
 */
export const getCyclePhase = (day: number, cycleLength: number = 28): CyclePhase => {
  // Standard 28-day cycle estimation
  // Menstrual: 1-5
  // Follicular: 6-13
  // Ovulation: 14
  // Luteal: 15-28
  
  // Adjusting for different cycle lengths (proportional scaling)
  const ratio = cycleLength / 28;
  
  if (day <= Math.round(5 * ratio)) return 'menstrual';
  if (day <= Math.round(13 * ratio)) return 'follicular';
  if (day <= Math.round(14 * ratio)) return 'ovulation';
  return 'luteal';
};

/**
 * Gets a supportive message for the current phase.
 */
export const getPhaseSupportMessage = (phase: CyclePhase, language: string = 'en'): string => {
  const MESSAGES: Record<string, Record<CyclePhase, string>> = {
    en: {
      menstrual: "Focus on rest and warm, nourishing foods.",
      follicular: "Your energy is rising. Great time for new projects!",
      ovulation: "You're at your peak. Stay hydrated and social.",
      luteal: "Slow down and focus on calming activities."
    },
    pt: {
      menstrual: "Foque no descanso e em alimentos quentes e nutritivos.",
      follicular: "Sua energia está subindo. Ótimo momento para novos projetos!",
      ovulation: "Você está no seu auge. Mantenha-se hidratada e social.",
      luteal: "Desacelere e foque em atividades calmantes."
    },
    es: {
      menstrual: "Céntrate en el descanso y en alimentos calientes y nutritivos.",
      follicular: "Tu energía está aumentando. ¡Buen momento para nuevos projetos!",
      ovulation: "Estás en tu punto máximo. Mantente hidratada y social.",
      luteal: "Baja el ritmo y céntrate en actividades relajantes."
    }
  };
  
  return MESSAGES[language]?.[phase] || MESSAGES['en'][phase];
};
