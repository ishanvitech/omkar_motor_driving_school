"use client";
import * as React from "react";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import Radio from "@mui/material/Radio";
import MuiRadioGroup from "@mui/material/RadioGroup";
import type { SelectOption } from "./select";

interface RadioGroupProps {
  name: string;
  value: string;
  options: SelectOption[];
  /** Called with the chosen option's value */
  onValueChange: (value: string) => void;
  /** Side by side (default) or one under the other */
  row?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
}

export function RadioGroup({
  name,
  value,
  options,
  onValueChange,
  row = true,
  disabled,
  error,
  helperText,
}: RadioGroupProps) {
  return (
    <div>
      <MuiRadioGroup
        name={name}
        value={value}
        row={row}
        onChange={(event) => onValueChange(event.target.value)}
      >
        {options.map((option) => (
          <FormControlLabel
            key={option.value}
            value={option.value}
            label={option.label}
            disabled={disabled}
            // Same spacing as the checkbox: less padding between the circle and its label
            control={<Radio size="small" disableRipple sx={{ pr: "4px" }} />}
          />
        ))}
      </MuiRadioGroup>
      {helperText && <FormHelperText error={error}>{helperText}</FormHelperText>}
    </div>
  );
}
