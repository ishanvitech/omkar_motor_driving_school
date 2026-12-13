import 'server-only'
import { listInwardTypes } from '@/features/inward-type/inward-type.service'
import { vehicleClassService } from '@/features/vehicle-class/vehicle-class.service'

/** The dropdown lists of the add and edit pages. If one fails the form still renders and that list explains the problem. */
export async function loadVehicleDailyWorkLists() {
  const [classes, inwardTypes] = await Promise.allSettled([vehicleClassService.list(), listInwardTypes()])
  if (classes.status === 'rejected') console.error('[vehicleDailyWork.listVehicleClasses]', classes.reason)
  if (inwardTypes.status === 'rejected') console.error('[vehicleDailyWork.listInwardTypes]', inwardTypes.reason)

  return {
    classes: classes.status === 'fulfilled' ? classes.value : [],
    classesError: classes.status === 'rejected' ? 'Could not load the classes. Please reload the page.' : null,
    inwardTypes: inwardTypes.status === 'fulfilled' ? inwardTypes.value : [],
    inwardTypesError: inwardTypes.status === 'rejected' ? 'Could not load the cash types. Please reload the page.' : null,
  }
}
