import { StyleSheet } from 'react-native-unistyles';

export const stylesheet = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabs: {
    alignSelf: 'auto',
    marginHorizontal: 16,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  formContainer: {
    paddingTop: 8,
    paddingBottom: 28,
  },
  fieldLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 13,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  formAction: {
    flex: 1,
  },
  dayPickerContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  dayButton: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.card,
  },
  dayButtonSelected: {
    backgroundColor: theme.colors.warning,
  },
  dayText: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 12,
  },
  dayTextSelected: {
    color: theme.colors.onAccent,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    minHeight: 40,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.card,
  },
  categoryChipText: {
    fontSize: 13,
  },
  categoryChipTextSelected: {
    color: theme.colors.onAccent,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  colorOption: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    marginTop: 6,
  },
  categoryBadgeText: {
    fontSize: 11,
    color: theme.colors.onAccent,
  },
}));
