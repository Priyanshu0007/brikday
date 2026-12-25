import React, { useState } from 'react';
import { Alert, View } from 'react-native';
import { observer } from '@legendapp/state/react';
import { blueprintState$, appActions } from '@/state/store';
import { useUnistyles } from 'react-native-unistyles';
import { BrutalistButton } from '@/ui/BrutalistButton';
import { BrutalistInput } from '@/ui/BrutalistInput';
import { BrutalistBottomSheet } from '@/ui/BrutalistBottomSheet';
import { ConfirmDeleteSheet } from './ConfirmDeleteSheet';
import { EntityRow } from './EntityRow';

export const BlueprintEditor = observer(() => {
  const { theme } = useUnistyles();
  const projects = blueprintState$.get();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');

  const handleEdit = (id: string) => {
    const project = projects.find((p) => p.id === id);
    if (project) {
      setTitle(project.title);
      setCategory(project.category);
      setEditingId(id);
      setIsAdding(false);
    }
  };

  const handleAdd = () => {
    setTitle('');
    setCategory('');
    setEditingId(null);
    setIsAdding(true);
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Name Needed', 'Please give this project a name.');
      return;
    }

    if (isAdding) {
      appActions.addProject(title, category);
    } else if (editingId) {
      appActions.updateProject(editingId, { title, category });
    }
    setEditingId(null);
    setIsAdding(false);
  };

  const confirmDelete = (id: string) => {
    appActions.deleteProject(id);
    setDeletingId(null);
  };

  return (
    <View style={{ flex: 1 }}>
      <BrutalistButton
        onPress={handleAdd}
        backgroundColor={theme.colors.success}
        style={{ marginBottom: 16 }}
      >
        + NEW PROJECT
      </BrutalistButton>
      {projects.map((project) => (
        <EntityRow
          key={project.id}
          title={project.title}
          detail={`CATEGORY: ${project.category}`}
          onEdit={() => handleEdit(project.id)}
          onDelete={() => setDeletingId(project.id)}
        />
      ))}

      <BrutalistBottomSheet
        visible={isAdding || editingId !== null}
        onClose={() => {
          setEditingId(null);
          setIsAdding(false);
        }}
        title={isAdding ? 'NEW PROJECT' : 'EDIT PROJECT'}
      >
        <View>
          <BrutalistInput
            label="PROJECT TITLE"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. VeloCity App"
          />
          <BrutalistInput
            label="CATEGORY"
            value={category}
            onChangeText={setCategory}
            placeholder="e.g. WORK"
          />
          <BrutalistButton
            onPress={handleSave}
            backgroundColor={theme.colors.success}
            style={{ marginTop: 20 }}
          >
            SAVE
          </BrutalistButton>
        </View>
      </BrutalistBottomSheet>

      <ConfirmDeleteSheet
        visible={deletingId !== null}
        message="Are you sure you want to delete this project?"
        onCancel={() => setDeletingId(null)}
        onConfirm={() => deletingId && confirmDelete(deletingId)}
      />
    </View>
  );
});
