export const HABIT_CATEGORIES = [
  { name: 'HEALTH', emoji: '💪', color: '#4ADE80' },
  { name: 'WORK', emoji: '💼', color: '#FB923C' },
  { name: 'LEARNING', emoji: '📚', color: '#38BDF8' },
  { name: 'MINDFULNESS', emoji: '🧘', color: '#E879F9' },
  { name: 'FITNESS', emoji: '🏃', color: '#FBBF24' },
  { name: 'CREATIVE', emoji: '🎨', color: '#A78BFA' },
  { name: 'FINANCE', emoji: '💰', color: '#F472B6' },
  { name: 'OTHER', emoji: '⚡', color: '#94A3B8' },
] as const;

export const DEFAULT_CATEGORY_COLOR = '#94A3B8';

// En space: the bold font's own space nearly disappears next to an emoji
export const withEmoji = (emoji: string, label: string) => `${emoji}\u2002${label}`;

export const getCategoryLabel = (name: string) => {
  const upper = name.toUpperCase();
  const known = HABIT_CATEGORIES.find((c) => c.name === upper);
  return known ? withEmoji(known.emoji, upper) : upper;
};
