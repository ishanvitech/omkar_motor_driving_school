"use client";
import * as React from "react";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";

interface InputCheckboxProps {
  name?: string;
  label: React.ReactNode;
  id?: string;
  chkAddlClass?: string;
  size?: "small" | "medium";
  disabled?: boolean;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Custom unchecked-state icon */
  icon?: React.ReactNode;
  /** Custom checked-state icon */
  checkedIcon?: React.ReactNode;
}

const InputCheckbox = ({
  name,
  label,
  id,
  disabled,
  chkAddlClass,
  size = "medium",
  checked = false,
  onChange,
  icon,
  checkedIcon,
}: InputCheckboxProps) => {
  const [isChecked, setIsChecked] = React.useState(checked);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = event.target.checked;
    setIsChecked(newChecked);
    if (onChange) onChange(newChecked);
  };

  React.useEffect(() => {
    setIsChecked(checked);
  }, [checked]);

  return (
    <FormControlLabel
      control={
        <Checkbox
          id={id}
          name={name}
          checked={isChecked}
          onChange={handleChange}
          size={size}
          // MUI pads the box by 9px on every side; less on the right brings the label closer
          sx={{ pr: "4px" }}
          disableRipple
          icon={icon}
          checkedIcon={checkedIcon}
        />
      }
      label={label}
      disabled={disabled}
      className={`${chkAddlClass} custom-checkbox capitalize`}
    />
  );
};

export default InputCheckbox;
