'use client'

import {
  DatePicker as MuiDatePicker,
  type DatePickerProps as MuiDatePickerProps,
} from '@mui/x-date-pickers/DatePicker'
import { FieldLabel } from './field-label'

export type DatePickerSize = 'sm' | 'md'

export interface DatePickerProps extends Omit<MuiDatePickerProps, 'slotProps'> {
  size?: DatePickerSize
  fullWidth?: boolean
  /** Static label above the field. `label` instead renders inside it, like a placeholder */
  topLabel?: string
  required?: boolean
  error?: boolean
  helperText?: string
}

const sizeMap: Record<DatePickerSize, 'small' | 'medium'> = {
  sm: 'small',
  md: 'medium',
}

export function DatePicker({
  size = 'md',
  fullWidth = true,
  topLabel,
  required,
  error,
  helperText,
  ...props
}: DatePickerProps) {
  const picker = (
    <MuiDatePicker
      slotProps={{
        textField: {
          variant: 'outlined',
          size: sizeMap[size],
          fullWidth,
          // Only set when there is an error, so the picker's own invalid-date state still shows
          ...(error && { error: true }),
          helperText,
          // Label behaves like a placeholder: no float animation, hidden once focused or filled.
          sx: {
            // Same colour as MUI's native input placeholder (text colour at 0.42 opacity).
            '& .MuiInputLabel-root': { transition: 'none', color: 'text.primary', opacity: 0.42 },
            '& .MuiInputLabel-shrink': { display: 'none' },
            '& legend': { maxWidth: '0.01px', transition: 'none' },
          },
        },
        openPickerIcon: { sx: { fontSize: 18 } },
      }}
      {...props}
    />
  )

  if (!topLabel) return picker

  return (
    <div className={fullWidth ? 'w-full' : undefined}>
      <FieldLabel required={required}>{topLabel}</FieldLabel>
      {picker}
    </div>
  )
}
