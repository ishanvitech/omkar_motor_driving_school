'use client'

import { useId } from 'react'
import {
  Autocomplete,
  Checkbox,
  CircularProgress,
  createFilterOptions,
  FormControl,
  FormHelperText,
  MenuItem,
  Select as MuiSelect,
  TextField,
  type SelectProps as MuiSelectProps,
} from '@mui/material'
import { FieldLabel } from './field-label'

export type SelectSize = 'sm' | 'md'

export interface SelectOption {
  label: string
  value: string
  /** Smaller second line in the list (searchable only) */
  description?: string
}

export interface SelectProps extends Omit<MuiSelectProps, 'size' | 'variant' | 'label'> {
  size?: SelectSize
  label?: string
  options: SelectOption[]
  fullWidth?: boolean
  helperText?: string
  /** Type to filter the options — for long lists (hundreds or thousands of options) */
  searchable?: boolean
  /** Shown when nothing is selected (searchable or multiple only) */
  placeholder?: string
  /** Shows a spinner while the options are being fetched (searchable only) */
  loading?: boolean
  /** Shown when typing matches no option (searchable only) */
  noOptionsText?: string
  /**
   * For lists too long to send whole (searchable only): called with the text as it is typed. The page
   * fetches the matches and passes them as `options`, together with the selected option; they are
   * shown as given, without filtering.
   */
  onSearch?: (text: string) => void
  /** Called with the selected option's value ('' when cleared) */
  onValueChange?: (value: string) => void
  /** With `multiple`: called with every selected option's value, in the options' order */
  onValuesChange?: (values: string[]) => void
}

const sizeMap: Record<SelectSize, 'small' | 'medium'> = {
  sm: 'small',
  md: 'medium',
}

// Every option is listed; typing filters them (ignoring surrounding spaces)
const filterOptions = createFilterOptions<SelectOption>({ trim: true })

export function Select({
  size = 'md',
  label,
  options,
  fullWidth = true,
  id,
  value,
  defaultValue,
  error,
  helperText,
  searchable = false,
  placeholder,
  loading = false,
  noOptionsText = 'No matches',
  onSearch,
  onValueChange,
  onValuesChange,
  ...props
}: SelectProps) {
  const generatedId = useId()
  const selectId = id ?? generatedId
  const labelId = `${selectId}-label`

  const fieldLabel = label && (
    // The label sits above the field instead of using MUI's floating label
    <FieldLabel id={labelId} htmlFor={searchable ? selectId : undefined} required={props.required}>
      {label}
    </FieldLabel>
  )

  if (searchable) {
    const selected = options.find((option) => option.value === value) ?? null
    return (
      <div className={fullWidth ? 'w-full' : undefined}>
        {fieldLabel}
        <Autocomplete
          id={selectId}
          options={options}
          value={selected}
          onChange={(_, option) => onValueChange?.(option?.value ?? '')}
          onBlur={props.onBlur as React.FocusEventHandler<HTMLDivElement> | undefined}
          isOptionEqualToValue={(option, current) => option.value === current.value}
          getOptionLabel={(option) => option.label}
          // Duplicate labels are possible; keys must stay unique
          renderOption={({ key: _key, ...optionProps }, option) => (
            <li key={option.value} {...optionProps}>
              {option.description ? (
                <div>
                  <div>{option.label}</div>
                  <div className="text-xs text-muted-foreground">{option.description}</div>
                </div>
              ) : (
                option.label
              )}
            </li>
          )}
          filterOptions={onSearch ? (found) => found : filterOptions}
          // The selected option is only passed to keep its label; it isn't a match for the new text
          filterSelectedOptions={Boolean(onSearch)}
          onInputChange={(_, text, reason) => {
            // Not when the field is filled in by choosing an option
            if (reason === 'input' || reason === 'clear') onSearch?.(text)
          }}
          loading={loading}
          disabled={props.disabled}
          noOptionsText={noOptionsText}
          size={sizeMap[size]}
          fullWidth={fullWidth}
          renderInput={(params) => (
            <TextField
              {...params}
              name={props.name}
              placeholder={placeholder}
              error={error}
              helperText={helperText}
              required={props.required}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps.input,
                  endAdornment: (
                    <>
                      {loading && <CircularProgress color="inherit" size={16} />}
                      {params.slotProps.input.endAdornment}
                    </>
                  ),
                },
              }}
            />
          )}
        />
      </div>
    )
  }

  // MUI's Select must be controlled or uncontrolled from the very first
  // render, or it warns when switching. Seed defaultValue when the caller
  // hasn't supplied either, so it starts (and stays) uncontrolled.
  const multiple = Boolean(props.multiple)
  const valueProps =
    value !== undefined ? { value } : { defaultValue: defaultValue ?? (multiple ? [] : '') }

  // Multiple: the field lists the chosen labels, or the placeholder when there are none
  const multipleProps = multiple && {
    displayEmpty: true,
    renderValue: (selected: unknown) => {
      const values = selected as string[]
      if (!values.length) return <span className="text-muted-foreground">{placeholder}</span>
      return options
        .filter((option) => values.includes(option.value))
        .map((option) => option.label)
        .join(', ')
    },
  }

  return (
    <div className={fullWidth ? 'w-full' : undefined}>
      {fieldLabel}
      <FormControl fullWidth={fullWidth} size={sizeMap[size]} error={error}>
        <MuiSelect
          labelId={label ? labelId : undefined}
          id={selectId}
          variant="outlined"
          {...valueProps}
          {...multipleProps}
          {...props}
          onChange={(event, child) => {
            props.onChange?.(event, child)
            if (multiple) {
              const chosen = event.target.value as string[] | string
              const values = typeof chosen === 'string' ? chosen.split(',') : chosen
              onValuesChange?.(options.filter((option) => values.includes(option.value)).map((option) => option.value))
            } else {
              onValueChange?.(String(event.target.value ?? ''))
            }
          }}
        >
          {options.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {multiple && (
                <Checkbox
                  size="small"
                  disableRipple
                  checked={((value ?? []) as string[]).includes(option.value)}
                  sx={{ p: 0, mr: 1 }}
                />
              )}
              {option.label}
            </MenuItem>
          ))}
        </MuiSelect>
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    </div>
  )
}
