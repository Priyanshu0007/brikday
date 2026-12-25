import { StyleSheet } from 'react-native-unistyles';

export const styles = StyleSheet.create((theme) => ({
  wrapper: {
    flex: 1,
    justifyContent: 'space-between',
  },

  // Header
  header: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 12,
  },
  brandTitle: {
    fontSize: 36,
    lineHeight: 40,
    color: theme.colors.text,
    letterSpacing: -1,
  },

  // Pager
  pager: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  slideOuter: {
    flex: 1,
    justifyContent: 'center',
  },
  slideInner: {
    paddingHorizontal: 24,
  },

  // Welcome Slide
  welcomeEmoji: {
    alignSelf: 'center',
    marginBottom: 8,
  },
  emojiText: {
    fontSize: 48,
  },

  // Slide Content
  slideTitle: {
    marginBottom: 6,
    color: theme.colors.text,
  },
  slideDescription: {
    color: theme.colors.textMuted,
    marginBottom: 16,
  },

  // Concept Cards (Slide 0)
  conceptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  conceptText: {
    flex: 1,
  },

  // Tip box
  tipBox: {
    marginTop: 16,
    backgroundColor: theme.colors.paper,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  tipText: {
    fontSize: 12,
    textAlign: 'center',
    color: theme.colors.textMuted,
  },

  // Footer
  footer: {
    borderTopWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 10,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 2,
  },
  pageCounter: {
    textAlign: 'center',
    fontSize: 12,
    color: theme.colors.textMuted,
  },

  // ── Profile Slide ──────────────────────
  profileSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  avatarChip: {
    width: 48,
    height: 48,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarChipSelected: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.border,
  },
  avatarChipEmoji: {
    fontSize: 22,
  },
  currencyScroll: {
    marginHorizontal: -24, // Scrolls edge to edge instead of being cut off at the page margin
  },
  currencyRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 24,
  },
  currencyChip: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.paper,
    borderRadius: theme.borderRadius,
  },
  currencyChipSelected: {
    backgroundColor: theme.colors.warning,
  },

  // ── Habit Picker Slide ─────────────────
  habitPickerScroll: {
    flex: 1,
  },
  habitPickerContent: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 24,
  },
  habitCounterContainer: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    backgroundColor: theme.colors.paper,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  habitCounterReady: {
    backgroundColor: theme.colors.success,
  },
  categorySection: {
    marginBottom: 16,
  },
  categoryLabel: {
    marginBottom: 8,
  },
  habitChipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  habitChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
  },
  habitChipSelected: {
    backgroundColor: theme.colors.success,
  },
  habitChipEmoji: {
    fontSize: 16,
  },
  habitChipTitle: {
    fontSize: 13,
    color: theme.colors.text,
  },
  habitChipCheck: {
    fontSize: 12,
    marginLeft: 2,
  },
  customHabitSection: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  customHabitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customHabitInput: {
    flex: 1,
  },
  customHabitField: {
    marginVertical: 0,
  },
  customHabitAdd: {
    alignSelf: 'center',
  },
  customEmojiRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  customEmojiChip: {
    flex: 1,
    width: undefined,
    height: 40,
  },
  addedCustomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.success,
    marginTop: 8,
  },

  // ── Theme Slide ────────────────────────
  themeOptionsContainer: {
    gap: 12,
  },
  themeCard: {
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    overflow: 'hidden',
  },
  themeCardSelected: {
    boxShadow: theme.shadows.lg,
  },
  themeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  themeCardTitle: {
    fontSize: 14,
    letterSpacing: 1,
  },
  themeCheckBadge: {
    width: 28,
    height: 28,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.success,
    borderWidth: 2,
    borderColor: theme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themePreview: {
    padding: 16,
    gap: 6,
  },
  themePreviewBar: {
    height: 12,
    borderRadius: 2,
    borderWidth: 1.5,
  },

  // ── Notification Slide ─────────────────
  notifContainer: {
    gap: 16,
  },
  notifToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
  },
  notifToggleLabel: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  notifToggleEmoji: {
    fontSize: 20,
  },
  motivationBox: {
    marginTop: 16,
    borderTopWidth: 2,
    borderTopColor: theme.colors.border,
    paddingTop: 12,
  },
  motivationText: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    color: theme.colors.textMuted,
  },

  // ── Final Slide ────────────────────────
  finalEmoji: {
    alignSelf: 'center',
    marginBottom: 4,
  },
  emojiTextLarge: {
    fontSize: 56,
    lineHeight: 72,
  },

  // Validation error
  validationError: {
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.danger,
    color: theme.colors.onAccent,
    overflow: 'hidden',
  },
}));
