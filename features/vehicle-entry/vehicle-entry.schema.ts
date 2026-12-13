import * as yup from 'yup'
import { recordId } from '@/lib/validation'

// Vehicle Entry rules, shared by the form and the action

export const vehicleInwardId = () => recordId('inward ID').required('Enter an inward ID.')

/** Loading the vehicle after an inward ID is typed, and the Collect button */
export const vehicleInwardSchema = yup.object({ inwardId: vehicleInwardId() })
