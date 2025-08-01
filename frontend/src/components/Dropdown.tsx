import React from 'react';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';

interface DropdownProps {
  label: string;
  options: { id: number | string; name: string }[];
  value: number | string | '';
  onChange: (value: number | string | '') => void;
}

export default function Dropdown({ label, options, value, onChange }: DropdownProps) {
  return (
    <FormControl fullWidth sx={{ mb: 3 }}>
      <InputLabel>{label}</InputLabel>
      <Select
        value={value}
        label={label}
        onChange={(e) => onChange(e.target.value)}
      >
        <MenuItem value="">Tous</MenuItem>
        {options.map(opt => (
          <MenuItem key={opt.id} value={opt.id}>
            {opt.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
