import { blank, bold, center, columns, field, heading, indented, right, rows, rowsWidth, rule, signature, spacer, styled, table, text, title } from '../form-dsl'
import { AGENT_ADDRESS, AGENT_NAME, v } from '../form-values'
import type { FormBlock, Part, VehicleFormDefinition } from '../vehicle-forms.types'

// Letters the RTO office sends about a vehicle (NCRB, RPAD, CRTI, ...)

/** The Dy. RTO's letterhead block, top right */
const letterhead = (...reference: Part[]): FormBlock =>
  columns([55, 45], [], [text(...reference), text('Dy. Regional Transport Office\nPimpri Chinchwad, Pune\nTel - (020) 27492828'), text('Date : ', blank(14))])

// Form NCRB: confirmation of genuineness from the National Crime Records Bureau
export const formNcrb: VehicleFormDefinition = {
  id: 'ncrb',
  name: 'NCRB',
  blocks: [
    title('FORM NCRB', 'md'),
    columns([55, 45], [bold('By RPAD')], []),
    letterhead('No. ________ /RMA/Dy.RTO/PC/', v.todayYear),
    text('To,'),
    spacer(2),
    indented('The Director,\nNational Crime Records Bureau (NCRB)\nEast Block - 7, R.K. Puram,\nNew Delhi - 110066'),
    spacer(),
    columns(
      [30, 70],
      [right('Sub :')],
      [
        text('Confirmation of genuineness of Motor Vehicle No.'),
        text(field(v.vehicleNo, 16), ' migrated from ', blank(16), ' state,'),
        text('from National Databank of Motor Vehicle Co-ordination System.'),
      ],
    ),
    text('Sir,'),
    indented('With reference to the above, this authority has received NOC in respect of Motor Vehicle No.'),
    text(field(v.vehicleNo, 16), ' From RTO ', blank(24), ' for change of address / Transfer of ownership dtd ', blank(16)),
    indented('Particulars of Motor Vehicle are as follows :'),
    rowsWidth(18, ['M.V. No.', v.vehicleNo], ['Class of M.V.', v.vehicleClass], ['Make', v.make], ['Engine No.', v.engineNo], ['Chassis No.', v.chassisNo]),
    indented(
      'You are therefore requested to check the above referred Motor Vehicle from your National Databank of Motor Vehicle Co-ordination System and inform genuineness to this authority accordingly.',
    ),
    styled({ indent: 3 }, 'Thanking you,'),
    signature(['Yours Sincerely,', '', 'Dy. Regional Transport Officer,', 'Pimpri - Chinchwad, Pune (MS)']),
  ],
}

// NCRB - II: specimen list for State RTOs (blank list with the vehicle-type key)
export const formNcrbII: VehicleFormDefinition = {
  id: 'ncrb-ii',
  name: 'NCRB II',
  blocks: [
    title('NCRB - II', 'md'),
    heading("SPECIMEN FORM FOR STATE RTO'S"),
    text('NAME OF RTO ', blank(18), '     STATE ', blank(16), '     DATE ', blank(14)),
    table(
      { widths: [7, 15, 17, 20, 20, 21], header: ['Sr No', 'Type OF Vehicle', 'MAKE', 'CHASSIS NO.', 'ENGINE NO.', 'MODEL (YEAR OF MANUFACTURE)'] },
      ...Array.from({ length: 10 }, (_, i) => [`${i + 1}\n`, '', '', '', '', '']),
    ),
    text('TOTAL NO. OF CASES ', blank(18)),
    columns(
      [70, 30],
      [
        table(
          { widths: [30, 70], border: false },
          ['TYPE OF VEHICLE *', 'MAKE'],
          ['Car', 'Maruti 800, Toyota Corolla, Tata Indica etc.'],
          ['Truck', 'Tata, Telco, Ashok Leyland etc.'],
          ['Motor Cycle', 'Hero Honda Splendor, TVS Victor, Bajaj Boxer etc.'],
          ['Jeep', 'Mahindra Bolero, Tata Sumo, Toyota Qualis etc.'],
          ['Scooter', 'Bajaj Chetak, Honda Activa, LML Vespa etc.'],
          ['Tempo', 'Swaraj Mazda, Tata etc.'],
          ['Van', 'Maruti Omni, Matador, etc.'],
        ),
      ],
      [text('Dy. Regional Transport\nOffice Pimpri Chinchwad\nPune')],
    ),
  ],
}

// RPAD: confirmation of NOC from the original Registering Authority
export const formRpad: VehicleFormDefinition = {
  id: 'rpad',
  name: 'RPAD',
  blocks: [
    title('GOVT. OF MAHARASHTRA', 'xl'),
    spacer(),
    columns([55, 45], [text('By RPAD')], [text('No. ________ /Tr/Noc/', v.todayYear), text('Dy. Regional Transport Office\nPimpri Chinchwad, Pune\nTel - (020) 27492828')]),
    text('To,'),
    text('The Registering Authority,'),
    spacer(2),
    indented('Sub: Confirmation of NOC in respect of M.V. No. ', field(v.vehicleNo, 16)),
    text('The applicant has produced the N.O.C. of M.V. No. ', field(v.vehicleNo, 16), ' Dated ', blank(14)),
    text('issued by your office for change of address / transfer of ownership.'),
    text('The Details of M.V. are as below.'),
    rowsWidth(18, ['1) M.V. No.', v.vehicleNo], ['2) Type', v.vehicleClass], ['3) Make', v.make], ['4) Model', v.model], ['5) Chassis No.', v.chassisNo], ['6) Engine No.', v.engineNo]),
    text('7) Name of Applicant and Address: ', field(v.ownerName, 30)),
    styled({ bold: true }, v.address),
    text(
      'Hence you are requested to verify the genuineness of NOC of the said Vehicle from your office record and inform this office within 30 days from the date of receipt of this letter. Failing which it will be presumed that the NOC is genuine & the new registration mark will be assigned accordingly.',
    ),
    signature(['Dy. Regional Transport Officer', 'Pimpri-Chinchwad, Pune']),
  ],
}

// Form C.R.T.I.: communication of transfer of ownership to the original Registering Authority
export const formCrti: VehicleFormDefinition = {
  id: 'form-crti',
  name: 'Form CRTI',
  blocks: [
    title('FORM C.R.T.I', 'xl'),
    spacer(),
    columns([60, 40], [], [text('Out Ward No. ______ /PC/', v.todayYear), text('Dy. Regional Transport Office\nPimpri-Chinchwad, Pune.\nTel - (020) 27492828'), text('Date : ', blank(14))]),
    spacer(),
    center('Communication to Original Registering Authority of transfer of ownership of Motor Vehicle.'),
    text('To,'),
    text('The Registering Authority'),
    styled({ bold: true }, field('Dy RTO PIMPRI CHINCHWAD', 30)),
    spacer(),
    text('The Motor Vehicle No. ', field(v.vehicleNo, 22)),
    rowsWidth(30, ['Registered by you in the name of Shri', v.ownerName], ['Son of', v.relationName], ['Address', v.address]),
    text('has w.e.f. ', blank(24), ' been transferred to the name of'),
    text('Shri ', blank(40), '  Son Of ', blank(30)),
    text('R/O ', blank(76)),
    indented(
      'The other party to the hire purchase agreement has consented to the transfer and has entered into an agreement of hire purchase in respect of the above vehicle with the transferee.',
    ),
    signature(['Dy. Regional Transport Officer', 'Pimpri-Chinchwad, Pune']),
  ],
}

// Letter of Authority: the owner authorises the school's agent
export const letterOfAuthority: VehicleFormDefinition = {
  id: 'letter-of-authority',
  name: 'Letter of Authority',
  blocks: [
    title('LETTER OF AUTHORITY'),
    center('______________________________'),
    spacer(),
    rowsWidth(30, ["I/We Vehicle Owner's Name", v.ownerName], ['Address :', v.address]),
    spacer(),
    rowsWidth(30, ['Hereby authorise', AGENT_NAME], ['Address :', AGENT_ADDRESS]),
    spacer(),
    text('To represent me/us to get the work of the motor vehicle department pertaining to'),
    text(blank(30), '  Of M.V. No. ', field(v.vehicleNo, 30)),
    text('Licence No ', blank(24), '  The work done by the said person'),
    text('Shall be deemed to have been done by me.'),
    text('Date ', field(v.today, 16)),
    signature('Signature of the Applicant'),
    center('Declaration of Agent'),
    rowsWidth(30, ['I (Agent Name) Shri :', AGENT_NAME], ['Address :', AGENT_ADDRESS]),
    text('Hereby declare that I have engaged myself for the above mentioned work relating'),
    text('to the motor vehicle department NT/Tr of Shri ', blank(40)),
    text('and give my consent to do the work under this letter of Authority.'),
    signature(['(Signature & Thumb Impression of', 'a person authorized by the', 'applicant)']),
    indented('Give Description of work'),
  ],
}

// RMA: note submitting the vehicle for RMA inspection
export const formRma: VehicleFormDefinition = {
  id: 'rma',
  name: 'RMA',
  blocks: [
    title('RMA', 'xl'),
    spacer(2),
    columns([65, 35], [text('Submitted ', blank(16))], [text('Date ', blank(16))]),
    text('Respected Sir,'),
    text('M.V. No. ', field(v.vehicleNo, 14), '  Type ', field(v.vehicleClass, 10), '  Make ', field(v.make, 16), '  Model ', field(v.model, 12)),
    text('Produced for RMA inspection. Chassis and Engine No. verified and found correct as per R/C book. Motor Vehicle is mechanically fit.'),
    text('As per FT, Motor Vehicle arrived in the Maharashtra State on ', blank(30)),
    rowsWidth(
      28,
      ['Tax paid up to', v.taxTo],
      ['Insurance Valid up to', v.insuranceTo],
      ['P.U.C. Valid up to', v.pucTo],
      ['C.F. Valid up to', v.fitnessTo],
      ['T.P. Valid up to'],
      ['RMA Fees Rs.'],
      ['CFRA fees Rs.'],
      ['NOC From'],
    ),
    text('Dated ', blank(14), '  attached herewith'),
    text('NOC From sale tax/Entry tax attached'),
    text('Letter of confirmation of NOC dated ', blank(14), '  attached herewith'),
    text('Address proof PAN/LIC/ELECTION/AFFIDAVIT attached herewith'),
    bold('For Order please.'),
    text('1) Motor Vehicle be assigned Maharashtra State Transport Reg. Mark'),
    text('2) RR, CBR, R/C, T/C Be Opened Accordingly'),
    text('3) ORA be informed Accordingly'),
    text('4) T.O. may be noted.'),
    spacer(2),
    columns([50, 50], [indented('DY/A.R.T.O.')], [right('I.M.V')]),
  ],
}

// Form "AT" (Mumbai Motor Vehicle Tax Act): declaration and payment of tax
export const formTax: VehicleFormDefinition = {
  id: 'tax',
  name: 'Tax',
  blocks: [
    styled({ align: 'center', bold: true }, 'THE MUMBAI MOTOR VEHICLE TAX ACT, 1988'),
    styled({ align: 'center', bold: true }, 'FORM "AT" [SEE RULE 6 (1) ]'),
    spacer(),
    center('Form of Declaration to be made in respect of a Motor Vehicle used or kept for use in the State'),
    rowsWidth(18, ['Name', v.ownerName], ['Address', v.address]),
    text('desire to pay in respect of motor vehicle No. ', field(v.vehicleNo, 22), ' the tax due'),
    text('from ', field(v.taxFrom, 14), ' up to ', field(v.taxTo, 14), ' Current Financial year and tender Rs. ', blank(16)),
    text('by Treasury Challan No. ', blank(16), ' Date ', blank(14), ' on ', blank(14)),
    text('* Cash / * Cheque / * Demand Draft / * Money order, being the Tax due for the period.'),
    text('*[a] I intend / do not intend to use the vehicle solely within the limits of ', blank(26), ' which has / has not levied a tax on motor vehicles.'),
    text('*[b] I intend to use the vehicle both within and without the limits of local Authorities.'),
    text('*[c] The fuel used in the Vehicle : Motor Spirit / Other than Motor Spirit'),
    rowsWidth(
      35,
      ['*[d] Name of insurance', v.insuranceCompany],
      ['*[e] Insurance Certificate No.', v.policyNo],
      ['*[f] Date of validity', (ctx) => [v.insuranceFrom(ctx), v.insuranceTo(ctx)].filter(Boolean).join('  To  ')],
    ),
    columns([50, 50], [spacer(), text('Date ', field(v.today, 16))], [signature(['Signature', '*Here specify name of local authority'], 'left')]),
    text('* Strike out whichever is inapplicable'),
    rule,
    columns(
      [55, 45],
      [],
      [table({ widths: [40, 60], border: false }, ...['1000', '500', '100', '50', '20', '10', '5', '2', '1'].map((note) => [`${note} X`, '']), ['Cash', ''], ['Total', ''])],
    ),
  ],
}

// Form P.Gd.C.A. (Rule 71 (1) (iii)): goods carriage permit
export const formPgdca: VehicleFormDefinition = {
  id: 'pgdca',
  name: 'PGDCA',
  blocks: [
    title('FORM P.Gd.C.A', 'md'),
    styled({ align: 'center', bold: true }, '(See Rule 71 (1) (iii) )'),
    styled({ align: 'center', bold: true }, 'Application in respect of goods carriage permit'),
    text('To,'),
    indented('The Dy / Asstt. Regional Transport Officer,'),
    styled({ bold: true }, field(v.region, 30)),
    rule,
    text(
      'In accordance with the provisions of sections 69, 77, 79 and 80 of the Motor Vehicle Act 1988, I the undersigned, hereby apply for a goods carriage permit under section 66 of that Act, as herein under set out',
    ),
    rowsWidth(
      38,
      ['1. Full Name of the Applicant / Company', v.ownerName],
      ['S/O', v.relationName],
      ['2. Age', v.age],
      ['3. Full Address', v.address],
      ['4. The nature of goods proposed to be carried', v.bodyType],
    ),
    text('5. Type and capacity of vehicle including trailers and alternative trailer of articulated Vehicle -'),
    table(
      { widths: [12, 10, 28, 12, 18, 11, 9], header: ['No. of Vehicle\n1', 'Type\n2', 'Load Capacity\n3', 'Load Weight kg\n4', 'Registration Mark\n5', 'Overall Length\n6', 'Width\n7'] },
      [
        '1',
        '',
        (ctx) => `RLW  ${v.rlw(ctx)}\nUW    ${v.uw(ctx)}\nLC     ${v.lc(ctx)}`,
        'Kgs',
        field(v.vehicleNo),
        '',
        '',
      ],
    ),
    text(
      'Note : 1. If any of the Vehicles are not in the possession of the applicant it will be sufficient if the figures in columns [3] & [4] are correct within ten percent, above or below, subject to any limitation of weight in force. The certificate of registration must be presented to the transport Authority so that the registration marks may be entered in the permit when issued.',
    ),
    indented('2. If the application is in respect of a larger number of vehicles than can be specified above an additional schedule may be appended to the form.'),
    indented('3. Particulars of any goods carriage permit valid in any State and held by the applicant which has been the subject of any order of suspension or cancellation.'),
    indented('4. I forward herewith the certificate of registration of the vehicle or I will produce the certificate of registration of the vehicle before the permit is issued.'),
    indented('5. I hereby declare that the above statements are true and agree that they shall be conditions of any permit issued to me.'),
    columns([50, 50], [spacer(), text('Date ', field(v.today, 16)), spacer(), text('Place ', blank(16))], [signature(['Signature or thumb impression', 'of applicant'], 'left')]),
    center('[ To be filled in the office of the Transport Authority ]'),
    text('1. Date of receipt ', blank(30)),
    text('2. Amount of Rupees received ', blank(36)),
    indented('Vide receipt Number ', blank(16), '  Date ', blank(16)),
    text('3. Granted / Granted in modified form / Rejected on the ', blank(16), ' day of ', blank(20)),
    text('4. Number of permit issued ', blank(50)),
    columns(
      [50, 50],
      [
        rowsWidth(
          30,
          ['MV.No', v.vehicleNo],
          ['Make', v.make],
          ['Model', v.model],
          ['Tax', v.taxTo],
          ['I / C', v.insuranceTo],
          ['CF', v.fitnessTo],
          ['RP', v.permitNo],
          ['Valid up to', v.permitTo],
          ['RLW (Kgs)', v.rlw],
          ['UW (Kgs)', v.uw],
          ['LC (Kgs)', v.lc],
          ['PUC', v.pucTo],
          ['HPA'],
        ),
      ],
      [spacer(14), right('Secretary'), right('Transport Authority')],
    ),
    rowsWidth(15, ['Name', v.ownerName], ['Address', v.address]),
  ],
}

// Form P.Co.P.A. (Rule 71 (1) (ii)): contract carriage permit
export const formPcopa: VehicleFormDefinition = {
  id: 'pcopa',
  name: 'PCOPA',
  blocks: [
    title('FORM P.CO.P.A.', 'md'),
    center('(See rule 71 (1) (ii) )'),
    center('Application for a permit in respect of contract carriage to be regularly so used'),
    center('(Taxi / Autorickshaw / Tourist Taxi / Air conditioned contract carriage)'),
    center('[ Strike out whichever is not applicable ]'),
    text('To,'),
    indented('The Dy. / Asst. Regional Transport Officer,'),
    text(field(v.region, 40)),
    text(
      'In accordance with the provisions of sections 69, 70 and 71 of the Motor Vehicle Act 1988, I the undersigned, hereby apply for the permit under section 66 of the Act in respect of contract carriage as here under set out :-',
    ),
    text('1. Full name of applicant / company ', field(v.ownerName, 50)),
    styled({ indent: 4, size: 'sm' }, '[Surname]          [name]          [Father / husband name]'),
    text('2. Age ', field(v.age, 30)),
    text('3. Full address ', field(v.address, 70)),
    text('    Locality ', blank(24), '  town / city ', blank(24), '  Pin ', blank(12)),
    text('4. Telephone No. ', field(v.mobileNo, 40)),
    text('5. Area or route for which permit required ', blank(50)),
    text('6. Seating capacity ', field(v.seatingCapacity, 30), ' seats'),
    text('7. The type of vehicle (Bus / A-C / Non A-C Bus / Imported Car) ', field(v.bodyType, 20)),
    text('8. Arrangements made for customers to contact permit holder, office and phone no. ', blank(20)),
    text('9. Particulars of any stage carriage or contract carriage permit valid in the state or any other state and held by the Applicant in respect of :'),
    indented('A] This vehicle ', field(v.permitNo, 40)),
    indented('B] Any other vehicle ', blank(40)),
    text(
      '10. Particulars of any permit held by the applicant in respect of the use of any transport vehicle in any state, which during the last four years has been the subject of any order of suspension or cancellation :',
    ),
    text(blank(80)),
    text('11. * I am in possession of the vehicle, the certificate of registration of which is enclosed.'),
    text(
      '12. * I have not yet obtained possession of the vehicle and I understand that the permit will not be issued until I have done so and have produced the certificate of registration, and further declare that I propose to purchase a vehicle manufactured in the year : ',
      blank(16),
    ),
    text('13. * I intend to drive the vehicle No. ', field(v.vehicleNo, 30)),
    text('    My M.D.L. No ', blank(24), '  Valid up to ', blank(20)),
    text('    P.S.V.A. No. ', blank(24), '  Issued by ', blank(20)),
    text('14. I hereby declare that the above statements are true and agree that they shall be conditions of any permit issued to me.'),
    columns([50, 50], [spacer(), text('Place ', blank(24)), text('Date ', field(v.today, 16))], [signature(['Signature or thumb-impression', 'of the applicant'], 'left')]),
  ],
}

// Vehicle Entry Report: the school's expiry reminder for the owner
export const vehicleEntryReport: VehicleFormDefinition = {
  id: 'vehicle-entry-report',
  name: 'Vehicle Entry Report',
  blocks: [
    styled({ align: 'center', bold: true, size: 'xl' }, v.companyName),
    rule,
    spacer(),
    rowsWidth(20, ['Mr./Mrs.', v.ownerName], ['Address', v.address]),
    spacer(),
    text('MV No. ', field(v.vehicleNo, 20), '    Type ', field(v.vehicleClass, 16)),
    table(
      { widths: [14, 30, 10, 18, 8, 20], border: false },
      ['Tax Type', field(v.taxType), 'From', field(v.taxFrom), 'To', field(v.taxTo)],
      ['Insurance', field(v.policyNo), 'From', field(v.insuranceFrom), 'To', field(v.insuranceTo)],
      ['Fitness', field('Dy RTO PCMC'), 'From', field(v.fitnessFrom), 'To', field(v.fitnessTo)],
      ['Permit', field(v.permitNo), 'From', field(v.permitFrom), 'To', field(v.permitTo)],
      ['PUC', '', 'From', field(v.pucFrom), 'To', field(v.pucTo)],
    ),
    text('Kindly read the above info of EXPIRY of ', field(v.vehicleNo, 16), ' Please'),
    text('Pay attention and arrange the payment of Rs. ', blank(16), ' before the expiry'),
    spacer(),
    columns([50, 50], [text('Your Goodwisher')], [text('For ', (ctx) => ctx.companyName.toUpperCase())]),
    spacer(4),
    styled({ align: 'right', size: 'xl' }, v.vehicleNo),
  ],
}
