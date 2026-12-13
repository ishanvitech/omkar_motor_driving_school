'use client'

import { useId } from 'react'
import { TextField, type TextFieldProps } from '@mui/material'
import { FieldLabel } from './field-label'

export type InputSize = 'sm' | 'md'

export interface InputProps extends Omit<TextFieldProps, 'size' | 'variant'> {
  size?: InputSize
}

const sizeMap: Record<InputSize, 'small' | 'medium'> = {
  sm: 'small',
  md: 'medium',
}

export function Input({ size = 'md', fullWidth = true, label, id, ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  const field = (
    <TextField
      variant="outlined"
      size={sizeMap[size]}
      fullWidth={fullWidth}
      id={inputId}
      {...props}
    />
  )

  if (!label) return field

  // The label sits above the field instead of using MUI's floating label
  return (
    <div className={fullWidth ? 'w-full' : undefined}>
      <FieldLabel htmlFor={inputId} required={props.required}>
        {label}
      </FieldLabel>
      {field}
    </div>
  )
}
