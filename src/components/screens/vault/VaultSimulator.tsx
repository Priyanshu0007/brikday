import React, { useState, useMemo, useEffect } from 'react';
import { View, LayoutChangeEvent, Text } from 'react-native';
import { observer } from '@legendapp/state/react';
import { useUnistyles } from 'react-native-unistyles';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { vaultState$, userState$ } from '@/state/store';
import { getCurrencySymbol } from '@/constants/currency';
import { projectSavings } from '@/utils/savings';
import { Typography } from '@/ui/Typography';
import { stylesheet } from './styles';

interface VaultSimulatorProps {
  goalId: string | null;
}

const AnimatedBar = ({ heightPercent, isFuture }: { heightPercent: number; isFuture: boolean }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(`${heightPercent}%`, { duration: 300 }),
  }));

  return (
    <View style={stylesheet.chartBarWrapper}>
      <Animated.View
        style={[stylesheet.chartBar, animatedStyle, isFuture && stylesheet.chartBarFuture]}
      />
    </View>
  );
};

const CustomSlider = ({
  min,
  max,
  value,
  onChange,
  label,
  prefix = '',
  suffix = '',
}: {
  min: number;
  max: number;
  value: number;
  onChange: (val: number) => void;
  label: string;
  prefix?: string;
  suffix?: string;
}) => {
  const { theme } = useUnistyles();
  const [trackWidth, setTrackWidth] = useState(0);
  const thumbSize = 40;

  const translateX = useSharedValue(0);
  const isDragging = useSharedValue(false);
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    if (!isDragging.value) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInternalValue(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  useEffect(() => {
    if (trackWidth > 0 && !isDragging.value) {
      const percentage = (value - min) / (max - min);
      translateX.value = percentage * (trackWidth - thumbSize);
    }
     
  }, [value, min, max, trackWidth, translateX, isDragging]);

  const updateInternalValue = (pos: number) => {
    const percentage = Math.max(0, Math.min(1, pos / (trackWidth - thumbSize)));
    const newValue = min + percentage * (max - min);
    setInternalValue(Math.round(newValue));
  };

  const commitValue = (pos: number) => {
    const percentage = Math.max(0, Math.min(1, pos / (trackWidth - thumbSize)));
    const newValue = min + percentage * (max - min);
    onChange(Math.round(newValue));
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onBegin(() => {
      // eslint-disable-next-line react-hooks/immutability
      isDragging.value = true;
    })
    .onChange((event) => {
      const newX = translateX.value + event.changeX;
      // eslint-disable-next-line react-hooks/immutability
      translateX.value = Math.max(0, Math.min(newX, trackWidth - thumbSize));
      runOnJS(updateInternalValue)(translateX.value);
    })
    .onFinalize(() => {
      // eslint-disable-next-line react-hooks/immutability
      isDragging.value = false;
      runOnJS(commitValue)(translateX.value);
    });

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  };

  return (
    <View style={stylesheet.sliderGroup}>
      <View style={stylesheet.sliderLabelRow}>
        <Typography variant="bodyBold">{label}</Typography>
        <Typography variant="mono" style={stylesheet.sliderValueBadge}>
          {prefix ? <Text style={{ fontFamily: theme.fonts.body }}>{prefix}</Text> : null}
          {internalValue}
          {suffix}
        </Typography>
      </View>
      <View style={stylesheet.customSliderTrack} onLayout={handleTrackLayout}>
        <GestureDetector gesture={panGesture}>
          <Animated.View style={[stylesheet.customSliderThumb, animatedThumbStyle]} />
        </GestureDetector>
      </View>
    </View>
  );
};

export const VaultSimulator = observer(({ goalId }: VaultSimulatorProps) => {
  const goal$ = vaultState$.find((g) => g.id.get() === goalId);

  const currencyCode = userState$.currencyCode.get() || 'USD';
  const currencySymbol = getCurrencySymbol(currencyCode);

  const [weeklySavings, setWeeklySavings] = useState(50);
  const [interestRate, setInterestRate] = useState(5);

  const saved = goal$?.saved?.get() ?? 0;
  const target = goal$?.target?.get() ?? 0;

  const { weeks, chartData } = useMemo(
    () => projectSavings({ saved, target, weekly: weeklySavings, apr: interestRate }),
    [saved, target, weeklySavings, interestRate],
  );

  const completionDate = weeks === Infinity ? null : new Date();
  completionDate?.setDate(completionDate.getDate() + weeks * 7);

  const formatDate = (d: Date | null) => {
    if (!d) return 'NEVER';
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  };

  if (!goal$ || !goalId) return null;

  return (
    <View style={stylesheet.simulatorContent}>
      {/* Projection Display */}
      <View style={stylesheet.projectionContainer}>
        <Typography variant="mono" style={stylesheet.projectionDate}>
          {formatDate(completionDate)}
        </Typography>
        <Typography variant="bodyBold" style={stylesheet.projectionWeeks}>
          IN {weeks === Infinity ? '∞' : weeks} WEEKS
        </Typography>

        {/* Dynamic Chart */}
        <View style={stylesheet.chartContainer}>
          <View style={stylesheet.chartTargetLine} />
          <Typography variant="mono" style={stylesheet.chartTargetText}>
            TARGET
          </Typography>

          {chartData.map((val, index) => {
            const heightPercent = target > 0 ? (val / target) * 100 : 0;
            const isFuture = val > saved;
            return <AnimatedBar key={index} heightPercent={heightPercent} isFuture={isFuture} />;
          })}
        </View>
      </View>

      {/* Sliders */}
      <CustomSlider
        label="WEEKLY SAVINGS"
        min={0}
        max={1000}
        value={weeklySavings}
        onChange={setWeeklySavings}
        prefix={currencySymbol}
      />

      <CustomSlider
        label="INTEREST RATE (APY)"
        min={0}
        max={20}
        value={interestRate}
        onChange={setInterestRate}
        suffix="%"
      />
    </View>
  );
});
