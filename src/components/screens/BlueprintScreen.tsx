import { appActions, blueprintState$ } from '@/state/store';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistCard } from '@/ui/BrutalistCard';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { Checkbox } from '@/ui/Checkbox';
import { EmptyState } from '@/ui/EmptyState';
import { ProgressBar } from '@/ui/ProgressBar';
import { ScreenHeader } from '@/ui/ScreenHeader';
import { SectionLabel } from '@/ui/SectionLabel';
import { triggerHaptic } from '@/ui/haptics';
import { Typography } from '@/ui/Typography';
import { observer } from '@legendapp/state/react';
import { router } from 'expo-router';
import { PressableScale } from '@/ui/PressableScale';
import { useRef, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';
import { Milestone } from '@/state/types';

const MilestoneItem = ({ m, projectId }: { m: Milestone; projectId: string }) => {
  const { theme } = useUnistyles();

  // The stored title is trimmed, so typing needs its own copy to allow spaces and an empty field
  const [draftTitle, setDraftTitle] = useState(m.title);
  const titleBeforeEdit = useRef(m.title);

  return (
    <View style={stylesheet.milestoneItemContainer}>
      <PressableScale
        onPress={() => {
          triggerHaptic('light');
          appActions.toggleMilestone(projectId, m.id);
        }}
        style={stylesheet.milestoneToggle}
      >
        <Checkbox checked={m.completed} />
      </PressableScale>

      <TextInput
        value={draftTitle}
        onChangeText={(text) => {
          setDraftTitle(text);
          appActions.editMilestone(projectId, m.id, text);
        }}
        onFocus={() => {
          titleBeforeEdit.current = m.title;
        }}
        onBlur={() => {
          const finalTitle = draftTitle.trim() || titleBeforeEdit.current;
          setDraftTitle(finalTitle);
          appActions.editMilestone(projectId, m.id, finalTitle);
        }}
        style={[stylesheet.milestoneInput, m.completed && stylesheet.milestoneInputDone]}
        editable={!m.completed}
        placeholderTextColor={theme.colors.textMuted}
      />

      <PressableScale
        onPress={() => {
          triggerHaptic('heavy');
          appActions.deleteMilestone(projectId, m.id);
        }}
        accessibilityLabel={`Delete ${m.title}`}
        style={stylesheet.deleteMilestoneButton}
      >
        <Typography variant="mono" color={theme.colors.textMuted}>
          ✕
        </Typography>
      </PressableScale>
    </View>
  );
};

const ProjectCard = observer(({ projectId }: { projectId: string }) => {
  const { theme } = useUnistyles();
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const project$ = blueprintState$.find((p) => p.id.get() === projectId);
  if (!project$) return null;

  const neglected = project$.neglected.get();
  const category = project$.category.get();
  const title = project$.title.get();
  const rawMilestones = project$.milestones?.get() || [];
  const milestones = rawMilestones.filter((m) => m !== null && m !== undefined);

  const completedCount = milestones.filter((m) => m.completed).length;
  const totalCount = milestones.length;

  const handleAddMilestone = () => {
    if (newMilestoneTitle.trim()) {
      triggerHaptic('success');
      appActions.addMilestone(projectId, newMilestoneTitle);
      setNewMilestoneTitle('');
    }
  };

  return (
    <BrutalistCard neglected={neglected}>
      <View style={stylesheet.cardHeader}>
        <Typography variant="mono" style={stylesheet.category} numberOfLines={1}>
          {category}
        </Typography>
        <View style={stylesheet.status}>
          <View
            style={[
              stylesheet.statusDot,
              { backgroundColor: neglected ? theme.colors.danger : theme.colors.success },
            ]}
          />
          <Typography variant="mono" style={stylesheet.statusText}>
            {neglected ? 'IGNORED' : 'ACTIVE'}
          </Typography>
        </View>
      </View>

      <Typography variant="h3">{title}</Typography>

      {/* Milestones Progress */}
      {totalCount > 0 && (
        <View style={stylesheet.progressContainer}>
          <ProgressBar
            value={completedCount / totalCount}
            steps={totalCount}
            color={theme.colors.success}
          />
          <Typography variant="mono" style={stylesheet.progressText}>
            {completedCount}/{totalCount} MILESTONES SECURED
          </Typography>

          <View style={stylesheet.milestonesList}>
            {milestones.map((m) => (
              <MilestoneItem key={m.id} m={m} projectId={projectId} />
            ))}
          </View>
        </View>
      )}

      {/* Add Milestone Input */}
      <BrutalistInput
        placeholder="+ NEW MILESTONE"
        value={newMilestoneTitle}
        onChangeText={setNewMilestoneTitle}
        onSubmitEditing={handleAddMilestone}
        returnKeyType="done"
        style={stylesheet.addMilestoneInput}
      />

      {/* Accountability trigger toggle button */}
      <View style={stylesheet.cardFooter}>
        <Typography variant="caption" style={stylesheet.encouragement}>
          {neglected ? "⚠️ You haven't worked on this recently." : 'Doing great. Keep it up!'}
        </Typography>
        <BrutalistButton
          onPress={() => appActions.toggleProjectNeglect(projectId)}
          backgroundColor={neglected ? theme.colors.success : theme.colors.control}
          size="sm"
          style={stylesheet.neglectButton}
        >
          {neglected ? 'WORK ON IT' : 'IGNORE'}
        </BrutalistButton>
      </View>
    </BrutalistCard>
  );
});

export const BlueprintScreen = observer(function BlueprintScreen() {
  const projects = blueprintState$.get();
  const { theme } = useUnistyles();

  // Separate active vs decaying projects for a kanban feel
  const activeProjects = projects.filter((p) => !p.neglected);
  const neglectedProjects = projects.filter((p) => p.neglected);

  return (
    <ScrollView
      style={stylesheet.container}
      contentContainerStyle={stylesheet.scrollContent}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      <ScreenHeader
        title="PROJECTS"
        subtitle="YOUR PROJECTS AND TASKS"
        actionLabel="MANAGE"
        onActionPress={() => router.push('/editor?tab=blueprint')}
      />

      {projects.length === 0 ? (
        <EmptyState
          emoji="🧱"
          title="No Projects Yet"
          description="Track your side-projects, set milestones, and stay accountable. Every big thing starts with a single brick."
          ctaLabel="CREATE A PROJECT ➔"
          onCtaPress={() => router.push('/editor?tab=blueprint')}
        />
      ) : (
        <View style={stylesheet.kanbanLayout}>
          {/* Column 1: Neglected / Decaying */}
          {neglectedProjects.length > 0 && (
            <View style={stylesheet.column}>
              <SectionLabel
                label={`IGNORED PROJECTS (${neglectedProjects.length})`}
                color={theme.colors.danger}
              />
              {neglectedProjects.map((p) => (
                <ProjectCard key={p.id} projectId={p.id} />
              ))}
            </View>
          )}

          {/* Column 2: Operational */}
          <View style={stylesheet.column}>
            <SectionLabel
              label={`ACTIVE PROJECTS (${activeProjects.length})`}
              color={theme.colors.success}
            />
            {activeProjects.map((p) => (
              <ProjectCard key={p.id} projectId={p.id} />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
});

const stylesheet = StyleSheet.create((theme) => ({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  kanbanLayout: {
    gap: 12,
  },
  column: {
    width: '100%',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  category: {
    flex: 1,
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 12,
  },
  progressContainer: {
    marginTop: 12,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 12,
    marginTop: 6,
    marginBottom: 4,
  },
  milestonesList: {
    marginRight: -8, // Lines the ✕ glyphs up with the card's right edge
  },
  milestoneItemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 40,
  },
  milestoneToggle: {
    paddingVertical: 6,
  },
  milestoneInput: {
    flex: 1,
    fontFamily: theme.fonts.body,
    fontSize: 15,
    padding: 0, // Reset default padding
    color: theme.colors.text,
  },
  milestoneInputDone: {
    textDecorationLine: 'line-through',
    color: theme.colors.textMuted,
  },
  deleteMilestoneButton: {
    width: 32,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addMilestoneInput: {
    fontSize: 13,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  encouragement: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  neglectButton: {
    alignSelf: 'center',
  },
}));
