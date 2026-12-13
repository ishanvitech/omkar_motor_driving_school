import type { Dayjs } from 'dayjs'
import type { FormikProps, FormikValues } from 'formik'

type FieldName<V> = Extract<keyof V, string>

// Errors only show once the field has been touched or the form submitted
function fieldError<V extends FormikValues>(formik: FormikProps<V>, name: FieldName<V>) {
  const error = formik.errors[name]
  return formik.touched[name] && typeof error === 'string' ? error : undefined
}

/** Props that wire an Input or Select to a Formik field */
export function fieldProps<V extends FormikValues>(formik: FormikProps<V>, name: FieldName<V>) {
  const error = fieldError(formik, name)
  return {
    name,
    value: formik.values[name],
    onChange: formik.handleChange,
    onBlur: formik.handleBlur,
    error: Boolean(error),
    helperText: error,
  }
}

/** Props that wire a DatePicker to a Formik field holding a Dayjs value */
export function dateFieldProps<V extends FormikValues>(formik: FormikProps<V>, name: FieldName<V>) {
  const error = fieldError(formik, name)
  return {
    value: formik.values[name] as Dayjs | null,
    onChange: (value: Dayjs | null) => {
      formik.setFieldTouched(name, true, false)
      formik.setFieldValue(name, value)
    },
    error: Boolean(error),
    helperText: error,
  }
}
