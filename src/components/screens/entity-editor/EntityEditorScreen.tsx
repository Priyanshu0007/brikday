import React, { useState, useRef } from 'react';
import { View, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/ui/Screen';
import { goBack } from '@/utils/navigation';
import { observer } from '@legendapp/state/react';
import { PagerView, type PagerViewHandle } from '@/ui/PagerView';
import { useUnistyles } from 'react-native-unistyles';
import { Typography } from '@/ui/Typography';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { SegmentedControl } from '@/ui/SegmentedControl';
import { EngineEditor } from './EngineEditor';
import { VaultEditor } from './VaultEditor';
import { BlueprintEditor } from './BlueprintEditor';
import { stylesheet } from './styles';

const TABS = [
  { value: 'engine', label: 'HABITS' },
  { value: 'vault', label: 'SAVINGS' },
  { value: 'blueprint', label: 'PROJECTS' },
] as const;
type EditorTab = (typeof TABS)[number]['value'];
const getTabIndex = (tab?: string) => TABS.findIndex((t) => t.value === tab);

export const EntityEditorScreen = observer(() => {
  const { theme } = useUnistyles();
  // Opened from a screen's MANAGE button, this starts on that screen's list
  const { tab } = useLocalSearchParams<{ tab?: EditorTab }>();
  const [initialIndex] = useState(() => Math.max(0, getTabIndex(tab)));
  const [activeTab, setActiveTab] = useState<EditorTab>(TABS[initialIndex].value);
  const pagerRef = useRef<PagerViewHandle>(null);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={stylesheet.header}>
        <Typography variant="h2">YOUR DATA</Typography>
        <BrutalistButton onPress={() => goBack()} size="sm" backgroundColor={theme.colors.control}>
          CLOSE
        </BrutalistButton>
      </View>

      <SegmentedControl
        options={TABS}
        value={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          pagerRef.current?.setPage(getTabIndex(tab));
        }}
        style={stylesheet.tabs}
      />

      <PagerView
        style={stylesheet.content}
        initialPage={initialIndex}
        ref={pagerRef}
        scrollEnabled={false}
        onPageSelected={(e) => setActiveTab(TABS[e.nativeEvent.position].value)}
      >
        <View key="engine" style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={stylesheet.scrollContent}>
            <EngineEditor />
          </ScrollView>
        </View>
        <View key="vault" style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={stylesheet.scrollContent}>
            <VaultEditor />
          </ScrollView>
        </View>
        <View key="blueprint" style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={stylesheet.scrollContent}>
            <BlueprintEditor />
          </ScrollView>
        </View>
      </PagerView>
    </Screen>
  );
});
