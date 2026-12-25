import React from 'react';
import { BrutalistInput } from '@/ui/BrutalistInput';

interface TimeInputProps {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

const format = (value: number) => String(value).padStart(2, '0');

/** Two-digit number field. Valid values are saved while typing; anything else reverts on blur. */
export function TimeInput({ label, value, max, onChange }: TimeInputProps) {
  // Editing needs its own text: a reformatted value could never be cleared or retyped
  const [draft, setDraft] = React.useState<string | null>(null);

  const handleChangeText = (text: string) => {
    setDraft(text);
    if (/^\d{1,2}$/.test(text) && Number(text) <= max) onChange(Number(text));
  };

  return (
    <BrutalistInput
      label={label}
      value={draft ?? format(value)}
      onChangeText={handleChangeText}
      onBlur={() => setDraft(null)}
      keyboardType="number-pad"
      maxLength={2}
      selectTextOnFocus
    />
  );
}
