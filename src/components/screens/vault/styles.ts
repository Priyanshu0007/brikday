import { StyleSheet } from 'react-native-unistyles';

export const stylesheet = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: theme.colors.background,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 32,
  },
  cardSpacing: {
    marginVertical: 8,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  goalTitle: {
    flex: 1,
  },
  percentBadge: {
    backgroundColor: theme.colors.text,
    color: theme.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
    overflow: 'hidden',
  },
  percentBadgeReached: {
    backgroundColor: theme.colors.success,
    color: theme.colors.onAccent,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 10,
  },
  amountSaved: {
    flexShrink: 1,
    fontFamily: theme.fonts.heading,
    fontSize: 24,
    lineHeight: 30,
    fontVariant: ['tabular-nums'],
  },
  amountTarget: {
    fontFamily: theme.fonts.mono,
    fontSize: 13,
    color: theme.colors.textMuted,
  },
  currencyMuted: {
    fontFamily: theme.fonts.body,
  },
  currency: {
    fontFamily: theme.fonts.bodyBold,
  },
  formContent: {
    paddingBottom: 4,
  },
  submitBtn: {
    marginTop: 16,
  },
  historyListContent: {
    paddingBottom: 4,
  },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontFamily: theme.fonts.mono,
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  txnItem: {
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.card,
    padding: 12,
    marginBottom: 12,
    marginRight: 3,
    boxShadow: theme.shadows.md,
  },
  txnHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  txnAmountTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.success,
  },
  txnAmount: {
    color: theme.colors.onAccent,
  },
  txnDate: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  txnSource: {
    fontSize: 12,
    color: theme.colors.text,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  txnComment: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted,
  },
  // --- Simulator Styles ---
  simulatorContent: {
    paddingBottom: 16,
  },
  projectionContainer: {
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 12,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
  },
  projectionDate: {
    fontSize: 28,
    lineHeight: 34,
  },
  projectionWeeks: {
    fontSize: 14,
    color: theme.colors.textMuted,
  },
  sliderGroup: {
    marginBottom: 16,
  },
  sliderLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sliderValueBadge: {
    backgroundColor: theme.colors.text,
    color: theme.colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 2,
    overflow: 'hidden',
  },
  customSliderTrack: {
    height: 44,
    justifyContent: 'center',
  },
  sliderRail: {
    height: 16,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
    backgroundColor: theme.colors.background,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: theme.colors.warning,
  },
  customSliderThumb: {
    position: 'absolute',
    left: 0,
    width: 36,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.control,
    boxShadow: theme.shadows.sm,
  },
  sliderGrip: {
    width: 2,
    height: 14,
    backgroundColor: theme.colors.text,
  },
  chartContainer: {
    height: 120,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    marginTop: 28,
    position: 'relative',
  },
  chartTargetLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    borderTopWidth: theme.borderWidth,
    borderColor: theme.colors.textMuted,
    borderStyle: 'dashed',
    zIndex: -1,
  },
  chartTargetText: {
    position: 'absolute',
    top: -18,
    right: 8,
    fontSize: 12,
    lineHeight: 16,
    color: theme.colors.textMuted,
  },
  chartBarWrapper: {
    flex: 1,
    marginHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
  },
  chartBar: {
    width: '100%',
    backgroundColor: theme.colors.success,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderBottomWidth: 0,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  chartBarFuture: {
    backgroundColor: theme.colors.warning,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 12,
  },
  detailTitle: {
    flex: 1,
  },
  detailProgressContainer: {
    paddingHorizontal: 16,
  },
  detailAmountRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailAmount: {
    flex: 1,
  },
  detailTabs: {
    marginTop: 16,
  },
  detailContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  stickyFooter: {
    padding: 16,
    borderTopWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background,
  },
}));
