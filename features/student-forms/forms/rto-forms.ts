import {
  blank,
  center,
  columns,
  field,
  indented,
  pageBreak,
  right,
  rowsWidth,
  rule,
  small,
  spacer,
  styled,
  text,
} from '@/features/vehicle-forms/form-dsl'
import { box, DL_ISSUED_BY, letterhead, RTO_SHORT, studentValues } from '../student-form-values'
import type { StudentFormDefinition } from '../student-forms.types'

// Applications made to the RTO for a student who already holds a driving licence, and the
// conductor's licence and NOC forms

// Renewal / duplicate licence and change of address. The licence is the one the student already holds.
export const rdlDdl: StudentFormDefinition = {
  id: 'rdl-ddl',
  name: 'RDL/DDL',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      ...letterhead(ctx),
      center('Application for Renewal/Duplicate and Change of Address'),
      rule,
      center('(Fill up in Block Letters)'),
      columns(
        [75, 25],
        [
          rowsWidth(
            40,
            ['(1) Driving Licence No.', s.previousLicenceNo],
            ['(2) Class of Vehicle', s.previousLicenceClass],
            ['(3) DL Issued by', DL_ISSUED_BY],
            ['(4) Date of Issue', s.previousLicenceIssuedOn],
          ),
        ],
        [box('', 7)],
      ),
      rowsWidth(
        30,
        ['(5) Date of Expiry', s.previousLicenceExpiresOn],
        ['(6) First Name', s.first],
        ['     Middle Name', s.middle],
        ['     Surname', s.last],
        ['(7) Address', s.permanentAddress],
        ['     Pincode'],
        ['(8) Date of Birth', s.birthDate],
      ),
      spacer(),
      indented('I hereby declare that to the best of my knowledge and belief, the particulars given above are true.'),
      spacer(),
      columns([65, 35], [], [box('Signature of Applicant', 5)]),
    ]
  },
}

// Form L.P.S.A. ("Badge Form"): authorisation to drive a public service vehicle
export const badgeForm: StudentFormDefinition = {
  id: 'badge',
  name: 'Badge Form',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      ...letterhead(ctx, 'md'),
      center('FORM L.P.S.A.'),
      center('(See Rule 4(3))'),
      rule,
      text('Form of application for the grant of counter signature of an authorisation to drive a public service vehicle'),
      text('To,'),
      indented(
        `The Licensing Authority ${RTO_SHORT}, I apply for the grant of an/the counter signature of the authorisation to drive a public service vehicle and forward herewith the driving licence held by me No. `,
        field(s.previousLicenceNo, 18),
        ' dated ',
        field(s.previousLicenceIssuedOn, 12),
        ' issued by the licensing authority of ',
        blank(16),
        '.',
      ),
      center('(in block letters or clear script)'),
      rowsWidth(35, ['Name of applicant', s.lastFirstMiddle], ['Present address of applicant', s.permanentAddress]),
      spacer(),
      columns([50, 50], [text('Dated :')], [text('Signature or thumb impression of applicant')]),
      columns([50, 50], [center('P.S.V.A. Test')], [text('T.A.No. ', blank(14)), text('Dated : ', blank(14))]),
      rule,
      columns([34, 33, 33], [text('Submitted')], [text('Date')], [text(RTO_SHORT)]),
      right('Birth Date ', field(s.birthDate, 12)),
      rowsWidth(35, ['Full Name of Applicant', s.lastFirstMiddle], ['Full Address', s.permanentAddress]),
      right(RTO_SHORT),
      text(
        'M.D.L. No. ',
        field(s.previousLicenceNo, 16),
        '  Class ',
        field(s.previousLicenceClass, 20),
        '  Validity ',
        field(s.previousLicenceExpiresOn, 12),
        '  L.A.',
      ),
      spacer(),
      text('Pay particular Rs. ', blank(10), '   Rec.No. ', blank(10), '   Date ', blank(10)),
      spacer(),
      right('Tested and passed if approved P.S.V.A. For/AR/P.Bus/Taxi may be'),
      text('Issued confirmation Police Verification Report'),
      center('For Order Please\nSigned Before me.'),
      spacer(),
      center('Issue PSV for'),
      right('Insp. of Motor Vehicles'),
      spacer(),
      center('A.R.T.O.'),
    ]
  },
}

// Form L.CON.A (conductor's licence) and Form M.C.Con. (its medical certificate).
// Printed blank, to be filled in by hand, as the old system did.
export const flcon: StudentFormDefinition = {
  id: 'flcon',
  name: 'FLCON',
  blocks: () => [
    center('THE MAHARASHTRA MOTOR VEHICLES RULES, 1989'),
    center('FORM L.CON. A'),
    center('[see Rule 28(1)]'),
    center("Form of application for conductor's licence"),
    spacer(),
    rowsWidth(
      40,
      ['1. Name'],
      ['2. Name of Father'],
      ['3. Date of birth (Proof to be attached)'],
      ['4. Present address'],
      ['5. Permanent address'],
      ['6. Educational qualifications (proof attached)'],
      ['7. I have *no convictions / *the following convictions :-'],
      [''],
      ["8. I have *not previously held a conductor's licence / *previously held a conductor's licence issued by"],
    ),
    text("9. I am not disqualified for holding a conductor's licence."),
    text(
      '10. I hereby declare that I am not less than 18 years of age and that the above statements are true. I attach two copies of recent photograph of myself.',
    ),
    text('11. I further declare that I ordinarily reside / carry on business* at ', blank(30), ' in District ', blank(20)),
    text('12. I hereby tender rupees ', blank(16), ' by cash.'),
    spacer(),
    columns([50, 50], [text('Dated ', blank(16))], [right('Signature of Applicant.'), spacer(), right('Duplicate Signature of Applicant.')]),
    rule,
    text('*Strike out whichever is not applicable.'),
    text('Proof of birth date to be out of the following documents :-'),
    indented('1. School leaving certificate.\n2. Passport.\n3. Secondary School Certificate.\n4. Domicile Certificate.'),
    pageBreak,

    center('THE MAHARASHTRA MOTOR VEHICLES RULES, 1989'),
    center('FORM M.C. Con.'),
    center('[see Rule 28(1)]'),
    center('Form of Medical Certificate for a Conductor'),
    center('(To be filled in by a Registered Medical Practitioner)'),
    spacer(),
    rowsWidth(
      45,
      ['1. Name of person examined'],
      ["2. Father's name"],
      ["3. What is the applicant's apparent age?"],
      ['4. Is the applicant, to the best of your judgment, subject to epilepsy, vertigo or any mental ailment likely to affect his efficiency?'],
      ['5. Does the applicant suffer from any heart or lung disorder which might interfere with the performance of his duties as a conductor?'],
      ['6. Does the applicant suffer from any degree of deafness? If so, would the deafness impede easy converse with passengers?'],
      ['7. Has the applicant any deformity or loss of members which would interfere with the efficient performance of his duties as a conductor?'],
      ['8. Does he show any evidence of being addicted to the excessive use of alcohol, tobacco or drugs?'],
      ['9. Is he, in your opinion, generally fit as regards-\n    (a) bodily health, and'],
      ['    (b) eyesight?'],
      ['10. Marks of identification'],
      ['11. Signature or thumb-impression of person examined'],
    ),
    text(
      'I certify that the person examined has affixed his signature or thumb impression hereto in my presence and that to the best of my knowledge and belief the above statements are true and that the attached photograph is a reasonably correct likeness of the person described.',
    ),
    spacer(),
    columns(
      [35, 65],
      [text('Space for photograph')],
      [
        rowsWidth(45, ['Name of registered medical practitioner'], ['Registration No'], ['Signature'], ['Designation']),
        small('(If Government Medical Officer)'),
      ],
    ),
    small('(Registered medical practitioner shall also sign on the photograph in a manner that part of his signature is on the form.)'),
  ],
}

// नाहरकत प्रमाणपत्र: request to the RTO for a licence NOC. Printed with only the date, as the old system did.
export const licenceNoc: StudentFormDefinition = {
  id: 'licence-noc',
  name: 'Licence NOC',
  blocks: ({ today }) => [
    right('दि. ', field(today, 14)),
    text('उपप्रादेशिक परिवहन अधिकारी'),
    text('पिंपरी चिंचवड, पुणे.'),
    text('विषय : नाहरकत प्रमाणपत्र मिळण्याबाबत.'),
    spacer(),
    text('अर्जदार : ', blank(60)),
    text('पत्ता : ', blank(62)),
    text('महोदय,'),
    styled(
      { indent: 1 },
      'मी आपल्या कार्यालयातुन दिनांक : ',
      blank(16),
      ' रोजी दुचाकी, तिनचाकी, चारचाकी, हेव्ही लायसन्स काढले असुन त्याचा क्रमांक पुढीलप्रमाणे ',
      blank(18),
      ' आहे. व त्याची मुदत दिनांक ',
      blank(16),
      ' पर्यंत आहे. तरी आपण मला आर.टी.ओ. ',
      blank(24),
      ' च्या नांवे प्रमाणपत्र द्यावे अशी नम्र विनंती.',
    ),
    spacer(2),
    columns([55, 45], [], [text('आपला कृपाभिलाषी'), spacer(2), text('सही : ', blank(24))]),
  ],
}
