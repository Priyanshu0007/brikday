import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export interface PagerViewHandle {
  setPage: (index: number) => void;
}

export interface PagerViewOnPageScrollEvent {
  nativeEvent: { position: number; offset: number };
}

export interface PagerViewOnPageSelectedEvent {
  nativeEvent: { position: number };
}

interface PagerViewProps {
  ref?: React.Ref<PagerViewHandle>;
  children: React.ReactNode;
  initialPage?: number;
  style?: StyleProp<ViewStyle>;
  onPageScroll?: (event: PagerViewOnPageScrollEvent) => void;
  onPageSelected?: (event: PagerViewOnPageSelectedEvent) => void;
}

/** react-native-pager-view has no web version; this shows one page at a time without swiping. */
export function PagerView({
  ref,
  children,
  initialPage = 0,
  style,
  onPageScroll,
  onPageSelected,
}: PagerViewProps) {
  const [page, setPageState] = React.useState(initialPage);

  React.useImperativeHandle(ref, () => ({
    setPage: (index) => {
      setPageState(index);
      onPageScroll?.({ nativeEvent: { position: index, offset: 0 } });
      onPageSelected?.({ nativeEvent: { position: index } });
    },
  }));

  return (
    <View style={style}>
      {React.Children.map(children, (child, index) => (
        <View style={{ flex: 1, display: index === page ? 'flex' : 'none' }}>{child}</View>
      ))}
    </View>
  );
}
