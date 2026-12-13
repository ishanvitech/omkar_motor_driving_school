import { blank, center, columns, field, heading, indented, pageBreak, right, rows, rowsWidth, rule, signature, small, spacer, styled, table, text, title } from '../form-dsl'
import { ALL_INDIA_PERMIT, v } from '../form-values'
import type { FormBlock, VehicleFormDefinition } from '../vehicle-forms.types'

// Form 33: change of address (Rule 59)
export const form33: VehicleFormDefinition = {
  id: 'form-33',
  name: 'Form 33',
  blocks: [
    title('FORM 33'),
    styled({ align: 'center', bold: true }, '( See Rule 59 )'),
    styled({ bold: true }, 'INTIMATION OF CHANGE OF ADDRESS FOR RECORDING IN THE CERTIFICATE OF REGISTRATION AND OFFICE RECORDS'),
    text(
      '[ To be made in triplicate if the vehicle is held under agreement of hire - Purchase / Lease / Hypothecation, the duplicate copy and the triplicate copy with the endorsement of the Registering Authority to be returned to the financier and the registering authority ( from whose jurisdiction the vehicle is removed ) simultaneously, on making the entry of change of address in the certificate of registration and form 24 ]',
    ),
    text('To,'),
    rows(['    THE REGISTERING AUTHORITY', v.region], ['I/We', v.ownerName], ['Son / Wife / Daughter of', v.relationName], ['Full Address', v.address]),
    text(
      'Registered owner of the vehicle number, have ceased to reside, * do not have the place of business at the address recorded in the certificate of registration with effect from ',
      blank(14),
      ' the present address is given below. ( evidence to be enclosed )',
    ),
    text(blank(80)),
    text(blank(80)),
    text('The vehicle is not held under any agreement of Hire - Purchase / Lease / Hypothecation'),
    text('The vehicle is held under an agreement of Hire - Purchase / Lease / Hypothecation with'),
    text(blank(80)),
    text(blank(80)),
    center('( Name and full address of the financier )'),
    text('The certificate of registration is enclosed. I / We request that the change of address may be recorded in the certificate of registration and in the form 24.'),
    text('Date ', field(v.today, 16)),
    columns([50, 50], [text('Strike off whichever is inapplicable')], [signature(['Signature or thumb impression of the', 'Registered owner of the vehicle.'], 'left')]),
    pageBreak,

    styled({ bold: true }, 'CONSENT OF THE FINANCIER IN THE CASE OF MOTOR VEHICLE HELD UNDER AN AGREEMENT'),
    text('I / We being a party to an agreement of Hire - Purchase / Lease / Hypothecation in respect of the above said vehicle hereby :'),
    indented('1. Give consent for effecting the above change of address with the note of an agreement in my / our favour in forms 23 & 24 by the registering authority.'),
    indented('2. Refuse to give consent for effecting the above change of address by the registering authority, due to the reason furnished hereunder.'),
    text(blank(80)),
    text(blank(80)),
    text('Date ', blank(14)),
    signature('Signature of the Financier'),
    spacer(),
    heading('OFFICE ENDORSEMENT'),
    text('Ref. Number ', blank(26), '       office of the ', blank(30)),
    text('The above change of address has been entered with the note of agreement of Hire - Purchase / Lease / Hypothecation in favour of the financier in the certificate of registration and in form 24.'),
    text('Date ', blank(14)),
    signature(['Signature of the', 'Registering Authority']),
    text('To,'),
    rowsWidth(30, ['    The Financier'], [''], ['    The Registering Authority'], ['']),
    center('( To be sent to both the parties by registered post Acknowledgement Due)'),
    text(
      'Specimen signature or thumb impression of the registered owner and financier to be obtained for affixing and attestation by the registering authority with official seal in form 23 and 24 in such manner that part of impression of the seal or a stamp & attestation shall fall upon each signature.',
    ),
    spacer(3),
    columns([50, 50], [center('Specimen signature of the Financier')], [center('Specimen signature of the Registered Owner')]),
  ],
}

const form35Copy = (withRegion: boolean): FormBlock[] => [
  title('FORM 35', 'md'),
  center('[See Rule 61 (1)]'),
  center('Notice of Termination of an Agreement\nof Hire Purchase / Lease / Hypothecation'),
  text(
    '(To be made in duplicate and the duplicate copy with the endorsement of the Registering Authority to be returned to the Financier simultaneously on making the entry in the Certificate of Registration)',
  ),
  text('To,'),
  indented('The Registering Authority.'),
  styled({ indent: 1, bold: true }, withRegion ? field(v.region, 30) : blank(30)),
  text(
    'We hereby declare that the agreement of hire purchase / lease / hypothecation entered into between us has been terminated. We therefore request that the note endorsed in Certificate of Registration of Vehicle',
  ),
  text('No. ', field(v.vehicleNo, 30), ' in respect of the said Agreement between us be cancelled.'),
  center('The Certificate of Registration together with the fee is enclosed'),
  columns([50, 50], [text('Date ', field(v.today, 18))], [right('Signature of the Registered Owner')]),
  columns([50, 50], [text('Date ', field(v.today, 18))], [right('Signature of the Financier')]),
  small('* Strike out whichever is inapplicable.'),
]

const form35Endorsement: FormBlock[] = [
  center('Office Endorsement'),
  rule,
  text('No. ', blank(16), '  Date ', blank(18), '  Office of the ', blank(20)),
  text(
    'The Cancellation entry of the agreement of hire purchase / lease / hypothecation as requested on the reverse is recorded in this office Registration Record in form 24 and Certificate of Registration on ',
    blank(12),
  ),
  columns([50, 50], [text('Date ', blank(26))], [right('Signature of the Registering Authority')]),
  text('To, ', blank(76)),
  center('(Name and address of the financier)'),
  text(blank(80)),
  text('By Registered post or delivered under proper acknowledgment.'),
]

// Form 35: termination of hire purchase / lease / hypothecation (Rule 61 (1)), two copies
export const form35: VehicleFormDefinition = {
  id: 'form-35',
  name: 'Form 35',
  blocks: [
    ...form35Copy(true),
    rule,
    ...form35Copy(false),
    right('(P.T.O)'),
    pageBreak,
    ...form35Endorsement,
    center('2'),
    spacer(2),
    ...form35Endorsement,
  ],
}

/** Expiry dates summary the old system printed on the back of the permit forms */
const expirySummary: FormBlock = table(
  { widths: [18, 22, 60], border: false },
  ['Vehicle No.', field(v.vehicleNo), ''],
  ['Tax', field(v.taxTo), ''],
  ['Insurance', field(v.insuranceTo), ''],
  ['Fitness', field(v.fitnessTo), ''],
  ['Permit', field(v.permitTo), ''],
  ['PUC', field(v.pucTo), ''],
)

// Form 46: authorisation for Tourist Permit or National Permit (Rules 83 (1), 87 (1))
export const form46: VehicleFormDefinition = {
  id: 'form-46',
  name: 'Form 46',
  blocks: [
    title('FORM 46'),
    styled({ align: 'center', bold: true }, '(See Rule 83 (1) and 87 (1) )'),
    styled({ align: 'center', bold: true }, 'Form of Application for grant of authorisation for\nTourist Permit or National Permit'),
    text('To,'),
    indented('The Regional State Transport\nAuthority,'),
    styled({ indent: 1, bold: true }, field(v.region, 30)),
    rule,
    text('I / We the undersigned hereby apply for the grant of authorisation valid throughout the territory of India / In State of'),
    styled({ align: 'center', bold: true }, field(ALL_INDIA_PERMIT, 40)),
    center('(Specify the name of the State)'),
    rows(
      ['1. Name of Applicant (s) in full', v.ownerName],
      ['2. Son / Wife / Daughter of', v.relationName],
      ['3. Address.', v.address],
      ['4. Registration Mark and year of manufacturing and date of registration of the motor vehicle.', v.vehicleNo],
      ['5. Engine Number of the Motor Vehicle', v.engineNo],
      ['6. Chassis Number of the Motor Vehicle', v.chassisNo],
      [
        '7. Permit Number of the authority which has issued the permit and date of issue and date of expiry of permit.',
        (ctx) => [v.permitNo(ctx), v.permitFrom(ctx), v.permitTo(ctx)].filter(Boolean).join('    '),
      ],
      ['8. Unladen weight of the Motor Vehicle', v.uw],
      ['9. Gross Vehicle weight of the Motor Vehicle', v.rlw],
      ['10. Pay load of the Motor Vehicle (Seating capacity in the case of Tourist Vehicle)', v.lc],
      ['11. Period for which the authorisation is sought from'],
      ['12. I / We enclose the certificate of registration and permit of the vehicle'],
    ),
    small('13. I / We enclose Bank draft (as described here under towards payment of the authorisation) Fee Rs. 500 /-'),
    table(
      { widths: [8, 22, 18, 28, 24], header: ['Sr. No [1]', 'Name of the State [2]', 'Amount Paid [3]', 'Particulars of Bank Draft (s) and date [4]', 'Date of Payment [5]'] },
      ...Array.from({ length: 10 }, (_, i) => [String(i + 1), '', '', '', '']),
    ),
    columns([50, 50], [text('Date : ', field(v.today, 16))], [right('Signature or thumb impression')]),
    pageBreak,
    expirySummary,
  ],
}

// Form 48: grant of National Permit
export const form48: VehicleFormDefinition = {
  id: 'form-48',
  name: 'Form 48',
  blocks: [
    title('FORM 48'),
    styled({ align: 'center', bold: true }, '(See Rule)'),
    styled({ align: 'center', bold: true }, 'APPLICATION FOR GRANT OF NATIONAL PERMIT'),
    text('To,'),
    rows(['    The Regional / State Transport Authority', v.region]),
    indented('I / We the undersigned hereby apply for the grant of National Permit valid throughout the territory of India / in the State of ', field(ALL_INDIA_PERMIT, 24)),
    rowsWidth(
      55,
      ['1. Name of the applicant (s) in full', v.ownerName],
      ['2. Status of the applicant whether individual, company or partnership firm, Co-operative Society etc.'],
      ['3. Name of father or husband (in case of individual) and in case of company or firm the particulars of managing partner or managing director, as the case may be.', v.relationName],
      ['4. Full Address', v.address],
      ['5. (a) Whether applicant himself intends to drive the vehicle ?'],
      ['    (b) [i] If so whether applicant holds heavy Goods Vehicle Driving Licence.'],
      ['    [ii] The number, date and validity period of Driving Licence.'],
      ['    [iii] Name and Address of the Licensing Authority.'],
      ['6. Registration Certificate along with the date of first registration, Insurance Certificate.'],
      ['7. Details of any other permit if held in respect of a particular vehicle.', v.permitNo],
      ['8. Details of total number of National Permits held by the applicant.', ALL_INDIA_PERMIT],
      ['9. Type of vehicle whether two axle truck or articulated vehicle, multi-axle vehicle or truck trailer combination', v.bodyType],
      ['10. Make of Motor Vehicle', v.make],
      ['11. Particulars of conviction / suspension / cancellation if any during the past three years in respect of the vehicle / permits held by the applicant (s)'],
      ['12. I / We forward herewith the certificate of registration of vehicle or I / We will produce the certificate of registration of the vehicle before the permits are issued.'],
      ['13. I / We hereby declare that the above statements are true and that I / We am / are the resident (s) of this State having principal place of business in this State at'],
      ['14. I / We have paid the fee of Rupees.'],
    ),
    columns([50, 50], [spacer(), text('Date ', field(v.today, 16))], [signature(['Signature or thumb impression', 'of the applicant'], 'left')]),
  ],
}
