import 'server-only'
import { bodyTypeService } from '@/features/body-type/body-type.service'
import { insuranceCompanyService } from '@/features/insurance-company/insurance-company.service'
import { vehicleClassService } from '@/features/vehicle-class/vehicle-class.service'
import { vehicleMakeService } from '@/features/vehicle-make/vehicle-make.service'
import { vehicleModelService } from '@/features/vehicle-model/vehicle-model.service'
import { listTaxTypes } from '@/features/vehicle/vehicle.service'
import type { NamedRecord } from '@/lib/masters/named-master.repository'
import type { MasterList, VehicleFormLists } from './vehicle-master-form'

/** The list's names, or the message its dropdown shows when it couldn't be loaded */
function toList(result: PromiseSettledResult<NamedRecord[]>, what: string): MasterList {
  if (result.status === 'fulfilled') return { names: result.value.map((record) => record.name), error: null }
  console.error(`[vehicleMaster.list ${what}]`, result.reason)
  return { names: [], error: `Could not load the ${what}. Please reload the page.` }
}

/** The dropdown lists of the vehicle form, for the add and edit pages */
export async function loadVehicleFormLists(): Promise<VehicleFormLists> {
  // Loaded in parallel; if one list fails the form still renders and that dropdown explains the problem
  const [classes, makes, models, bodyTypes, insuranceCompanies, taxTypes] = await Promise.allSettled([
    vehicleClassService.list(),
    vehicleMakeService.list(),
    vehicleModelService.list(),
    bodyTypeService.list(),
    insuranceCompanyService.list(),
    listTaxTypes(),
  ])
  if (taxTypes.status === 'rejected') console.error('[vehicleMaster.listTaxTypes]', taxTypes.reason)

  return {
    classes: toList(classes, 'classes'),
    makes: toList(makes, 'makes'),
    models: toList(models, 'models'),
    bodyTypes: toList(bodyTypes, 'body types'),
    insuranceCompanies: toList(insuranceCompanies, 'insurance companies'),
    taxTypes:
      taxTypes.status === 'fulfilled'
        ? { options: taxTypes.value.map((type) => ({ label: type.name, value: String(type.id) })), error: null }
        : { options: [], error: 'Could not load the tax types. Please reload the page.' },
  }
}
