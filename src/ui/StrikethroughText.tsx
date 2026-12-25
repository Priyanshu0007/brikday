import React from 'react';
import { View, type TextLayoutEvent } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { StyleSheet } from 'react-native-unistyles';

interface StrikethroughTextProps {
  children: string;
  struck: boolean;
  color: string;
}

/** Bold title with a line that sweeps across the text, one per row when the title wraps. */
export function StrikethroughText({ children, struck, color }: StrikethroughTextProps) {
  const [lines, setLines] = React.useState<TextLayoutEvent['nativeEvent']['lines']>([]);

  const textStyle = useAnimatedStyle(() => ({
    color: withTiming(color, { duration: 200 }),
    opacity: withTiming(struck ? 0.75 : 1, { duration: 200 }),
  }));

  const strikeStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(color, { duration: 200 }),
    transform: [{ scaleX: withTiming(struck ? 1 : 0, { duration: 300 }) }],
  }));

  return (
    <View>
      <Animated.Text
        style={[stylesheet.text, textStyle]}
        onTextLayout={(event: TextLayoutEvent) => setLines(event.nativeEvent.lines)}
      >
        {children}
      </Animated.Text>
      {lines.map((line, index) => (
        <Animated.View
          key={index}
          pointerEvents="none"
          style={[
            stylesheet.strike,
            { left: line.x, top: (index + 0.5) * LINE_HEIGHT - 1, width: line.width },
            strikeStyle,
          ]}
        />
      ))}
    </View>
  );
}

const LINE_HEIGHT = 20;

const stylesheet = StyleSheet.create((theme) => ({
  text: {
    fontFamily: theme.fonts.bodyBold,
    fontSize: 15,
    lineHeight: LINE_HEIGHT,
    fontWeight: 'bold',
  },
  strike: {
    position: 'absolute',
    height: 2,
    transformOrigin: 'left',
  },
}));
