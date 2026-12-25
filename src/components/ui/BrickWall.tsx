import React, { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { observer } from '@legendapp/state/react';
import { todayLog$ } from '@/state/store';
import { triggerHaptic } from '@/ui/haptics';
import { Typography } from '@/ui/Typography';

const DROP_HEIGHT = 140;

const Brick = ({ isLaid }: { isLaid: boolean }) => {
  const translateY = useSharedValue(isLaid ? 0 : -DROP_HEIGHT);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (isLaid) {
      // Falls like something heavy, then lands with a tap
      translateY.set(
        withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }, (finished) => {
          if (finished) runOnJS(triggerHaptic)('rigid');
        }),
      );
    } else {
      translateY.set(-DROP_HEIGHT);
    }
  }, [isLaid, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <View style={styles.slot}>
      <View style={styles.outline} />
      <Animated.View style={[styles.brick, animatedStyle]} />
    </View>
  );
};

/** Today's habits as a wall: every finished habit lays the next brick, from the bottom up. */
export const BrickWall = observer(() => {
  const log = todayLog$.get();
  if (!log || log.entries.length === 0) return null;

  const total = log.entries.length;
  const done = log.entries.filter((entry) => entry.completed).length;
  const isComplete = done === total;

  // One course for a few habits, then courses of up to four (or six when there are many)
  const perRow = total <= 4 ? total : total <= 6 ? 3 : total <= 12 ? 4 : 6;
  const rowCount = Math.ceil(total / perRow);

  return (
    <View
      style={styles.panel}
      pointerEvents="none"
      accessible
      accessibilityLabel={`${done} of ${total} habits done today`}
    >
      <View style={[styles.count, isComplete && styles.countComplete]}>
        <Typography variant="h1" style={isComplete && styles.countTextComplete}>
          {done}/{total}
        </Typography>
        <Typography variant="mono" style={[styles.label, isComplete && styles.countTextComplete]}>
          DONE
        </Typography>
      </View>
      <View style={styles.wall}>
        {Array.from({ length: rowCount }, (_, row) => {
          const isShifted = row % 2 === 1;
          const bricks = Array.from({ length: perRow }, (_, i) => {
            const index = row * perRow + i;
            return (
              <View key={index} style={styles.cell}>
                {index < total ? <Brick isLaid={index < done} /> : null}
              </View>
            );
          });
          // Every second row is shifted by half a brick, like real brickwork
          const halfBrick =
            rowCount > 1 ? (
              <View key="half" style={[styles.cell, styles.halfCell]}>
                <View style={styles.halfBrick} />
              </View>
            ) : null;
          return (
            <View key={row} style={styles.row}>
              {isShifted ? [halfBrick, ...bricks] : [...bricks, halfBrick]}
            </View>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create((theme) => ({
  panel: {
    flexDirection: 'row',
    marginBottom: 12,
    marginRight: 4,
    borderWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius,
    backgroundColor: theme.colors.paper,
    boxShadow: theme.shadows.lg,
  },
  count: {
    minWidth: 92,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: theme.borderWidth,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  countComplete: {
    backgroundColor: theme.colors.success,
  },
  countTextComplete: {
    color: theme.colors.onAccent,
  },
  label: {
    fontSize: 12,
  },
  wall: {
    flex: 1,
    flexDirection: 'column-reverse',
    justifyContent: 'center',
    padding: 10,
    overflow: 'hidden', // Bricks drop in from above the panel
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 2,
    padding: 1.5,
  },
  halfCell: {
    flex: 1,
  },
  halfBrick: {
    height: 24,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
    backgroundColor: theme.colors.control,
  },
  slot: {
    height: 24,
  },
  outline: {
    position: 'absolute',
    inset: 0,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: theme.colors.textMuted,
    borderRadius: 2,
  },
  brick: {
    flex: 1,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: 2,
    backgroundColor: theme.colors.success,
  },
}));
