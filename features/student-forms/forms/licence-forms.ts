import {
  blank,
  center,
  columns,
  field,
  heading,
  indented,
  pageBreak,
  rowsWidth,
  rule,
  signature,
  small,
  spacer,
  styled,
  table,
  text,
  title,
} from '@/features/vehicle-forms/form-dsl'
import { box, letterhead, RTO_SHORT, studentValues } from '../student-form-values'
import type { StudentFormDefinition } from '../student-forms.types'

// The learner's / driving licence forms printed for a registered student

const yesNo = (question: string) => [question, 'Yes/No']

// Form 1: application cum declaration as to physical fitness
export const form1: StudentFormDefinition = {
  id: 'form-1',
  name: 'Form1',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      title('FORM-1', 'md'),
      center('[See Rule 5(20)]'),
      center('Application cum Declaration as to Physical Fitness'),
      rule,
      rowsWidth(
        38,
        ['1. Name of applicant', s.firstLast],
        ['2. Son/Wife/Daughter of', s.middle],
        ['3. Permanent Address', s.permanentAddress],
        ['4. Temporary Address', s.temporaryAddress],
        ['5. a) Date of Birth', s.birthDate],
        ['    b) Age on the Date of Application', s.age],
        ['6. Identification Mark', s.identificationMark],
      ),
      spacer(),
      indented('Declaration'),
      table(
        { widths: [86, 14], border: false },
        yesNo('A) Do you suffer from epilepsy or from sudden attacks of loss of consciousness or giddiness from any cause?'),
        yesNo(
          'B) Are you able to distinguish with each eye (or if you have held a driving licence to drive a motor vehicle for a period of not less than five years and if you have lost the sight of one eye after the said period of five years and if the application is for driving a light motor vehicle other than a transport vehicle fitted with an outside mirror on the steering wheel side) or with one eye, at a distance of 25 metres in good daylight (with glasses if worn) a motor car number plate?',
        ),
        yesNo('C) Have you lost either hand or foot or are you suffering from any defect of muscular power of either arm or leg?'),
        yesNo('D) Can you readily distinguish the pigmentary colours, red and green?'),
        yesNo('E) Do you suffer from night blindness?'),
        yesNo(
          'F) Are you so deaf as to be unable to hear (and if the application is for driving a light motor vehicle, with or without a hearing aid) the ordinary sound signal?',
        ),
        yesNo(
          'G) Do you suffer from any other disease or disability likely to cause your driving of a motor vehicle to be a source of danger to the public? If so, give details.',
        ),
      ),
      indented(
        'I hereby declare that, to the best of my knowledge and belief, the particulars given and the declaration made therein are true.',
      ),
      spacer(2),
      signature('(Signature of Applicant)'),
    ]
  },
}

// Form 2: application for a learner's licence, with the guardian's declaration on page 2
export const form2: StudentFormDefinition = {
  id: 'form-2',
  name: 'Form2',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      columns([30, 40, 30], [], [title('Form-2', 'md')], [table({ widths: [100] }, [s.inwardId])]),
      ...letterhead(ctx),
      styled({ align: 'center', bold: true }, "Application For Learner's Licence"),
      styled({ align: 'center', bold: true, size: 'sm' }, '( FILL UP IN CAPITAL LETTERS )'),
      rule,
      columns(
        [75, 25],
        [
          rowsWidth(
            38,
            ['(1) Class of Vehicle', s.classes],
            ['(2) First Name', s.first],
            ['     S/W/D of', s.middle],
            ['     Surname', s.last],
          ),
        ],
        [box('', 7)],
      ),
      rowsWidth(
        30,
        ['(3) Permanent Address', s.permanentAddress],
        ['     Temporary Address', s.temporaryAddress],
        ['(4) Blood Group', s.bloodGroup],
        ['(5) Identification Mark', s.identificationMark],
        ['(6) Date of Birth', s.birthDate],
        ['(7) For Exemption Only'],
        ['     LLR/Driving Licence No', s.previousLicenceNo],
        ['     LLR Issued By'],
      ),
      text('     Validity :  From ', field(s.previousLicenceIssuedOn, 14), '   To ', field(s.previousLicenceExpiresOn, 14)),
      spacer(),
      indented('I hereby declare that to the best of my knowledge and belief, the particulars given above are true.'),
      spacer(),
      columns([45, 10, 45], [spacer(2), box('Signature of Applicant', 5)], [], [heading('For Office Use'), box('', 7)]),
      pageBreak,

      heading('Declaration under sub-section (2) of section 7 of Motor Vehicles Act, 1988'),
      spacer(),
      rowsWidth(25, ['Shri/Kumari', s.firstLast], ['Son/Daughter of', s.middle]),
      text(
        'who is a minor under my care, and I accept responsibility for his/her driving. If at a later date I decide not to accept responsibility for his/her driving, I shall intimate the Licensing Authority in writing for the cancellation of the Licence.',
      ),
      indented("I give my consent for his/her obtaining a learner's Licence."),
      spacer(),
      columns(
        [50, 50],
        [],
        [
          text('Signature ', blank(24)),
          spacer(),
          text('Name and Full Address of the Parent/Guardian'),
          text(blank(40)),
          text(blank(40)),
          spacer(),
          text('Relationship ', blank(22)),
        ],
      ),
      small('(To be signed in the presence of the Licensing Authority or person authorised in this behalf by the Licensing Authority)'),
      rule,
      heading('For Office Use Only'),
      text(
        "* The applicant is exempted from the medical test under Rule 6 and the preliminary test under Rule 11(2) of Central Motor Vehicles Rules, 1989. Learner's Licence may be issued.",
      ),
      text(
        "* The applicant was tested with reference to Rule 11(1) of Central Motor Vehicles Rules, 1989. He has passed the test. Learner's Licence may be issued.",
      ),
      text("* He has failed in the test (reasons should be specified). Learner's Licence may be refused."),
    ]
  },
}

// Form 5: the school's driving certificate
export const form5: StudentFormDefinition = {
  id: 'form-5',
  name: 'Form5',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      ...letterhead(ctx),
      rule,
      text('Licence No   : '),
      text('Issued On    : '),
      center('FORM - 5'),
      center('(see Rule 14(e), 17(1)(b) and 27(d) of Central Motor Vehicles Rules, 1989)'),
      spacer(),
      text('This is to certify that Shri/Sau/Kum ', field(s.lastFirstMiddle, 40)),
      text('Residential Address ', field(s.permanentAddress, 50)),
      text('is enrolled in our school on ', field(s.enrollmentDate, 12), '   Enrollment No ', field(s.inwardId, 10)),
      text('in our register in FORM 14 and that he/she has undergone the course of training'),
      text('in Driving of ', field(s.classes, 30), '  ', field(s.licenceType, 14)),
      text('according to the syllabus prescribed for ', 'from ', field(s.enrollmentDate, 12), ' to ', blank(12), ' satisfactorily.'),
      text('I am satisfied with his/her physical fitness and sense of responsibility.'),
      spacer(2),
      columns([45, 55], [], [center(`FOR ${ctx.companyName.toUpperCase()}`), spacer(3), center('(Proprietor)')]),
    ]
  },
}

// Form 8 ("Form4 Or Form8"): application to add a class of vehicle to a driving licence
export const form8: StudentFormDefinition = {
  id: 'form-8',
  name: 'Form4 Or Form8',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      ...letterhead(ctx, 'md'),
      title('FORM-8', 'md'),
      columns([25, 50, 25], [], [center('(See Rule 17(1))')], [styled({ align: 'right', bold: true }, s.inwardId)]),
      center('Application for the addition of new class of vehicle to a driving licence'),
      rule,
      text('To,'),
      text('Licensing Authority'),
      styled({ bold: true, indent: 1 }, RTO_SHORT),
      text('I Shri/Smt./Kumari ', field(s.firstLast, 30)),
      text('hereby apply for the addition of the following class/classes of motor vehicle to the attached licence:'),
      indented(field(s.classes, 30), '   ', field(s.licenceType, 14)),
      text('I enclose,'),
      indented('A) A Medical certificate in form 1-A'),
      indented("B) Learner's licence in form 3"),
      indented('C) Driving Licence in form 6/7 No. ', field(s.previousLicenceNo, 18), ' valid upto ', field(s.previousLicenceExpiresOn, 12)),
      indented('D) Driving certificate in form 5, if the application is for a Transport Vehicle.'),
      indented('E) I have paid the fee of Rs. ', blank(10), '  Rec.No. ', blank(10), '  Dated ', blank(10)),
      spacer(),
      columns([55, 45], [text('Date : ')], [text('Signature or thumb impression of the applicant')]),
      heading('CERTIFICATE OF TEST OF COMPETENCE TO DRIVE'),
      text('The applicant has passed/failed in the test specified in rule 15 of the Central Motor Vehicles Rules, 1989.'),
      text('The test was conducted on a ', field(s.classes, 26), '  ', field(s.licenceType, 12)),
      indented('(Here enter description of vehicle) ', blank(16)),
      columns([55, 45], [text('On date :')], [text('Signature of Testing Authority\n(Name and Designation)')]),
      spacer(),
      columns(
        [48, 4, 48],
        [spacer(4), table({ widths: [100] }, [`ENDORSE FOR:\n${s.classes}\n${s.licenceType}\n${RTO_SHORT}`])],
        [],
        [
          table({ widths: [100] }, [
            [
              'Submitted:',
              'Tested and Passed On:',
              `Applicant holds MDL No.: ${s.previousLicenceNo}`,
              `Valid Upto: ${s.previousLicenceExpiresOn}`,
              'For:',
              `Age: ${s.age}`,
              'Recommended that MDL for:',
              s.classes,
              s.licenceType,
              'Inspector of Motor Vehicles',
            ].join('\n'),
          ]),
        ],
      ),
    ]
  },
}

// Form 14: the school's register entry for the student
export const form14: StudentFormDefinition = {
  id: 'form-14',
  name: 'Form14',
  blocks: (ctx) => {
    const s = studentValues(ctx)
    return [
      title('FORM - 14', 'md'),
      columns([75, 25], [], [box('Photo', 9)]),
      rowsWidth(
        30,
        ['Enrollment No', s.inwardId],
        ['Name', s.fullName],
        ['Permanent Address', s.permanentAddress],
        ['Temporary Address', s.temporaryAddress],
        ['Date of Birth', s.birthDate],
        ['Class of Vehicle', s.classes],
        ['Date of Enrollment', s.enrollmentDate],
        ['LLR No.', s.learningLicenceNo],
        ['Issue Date', s.learningLicenceIssuedOn],
        ['Expiry Date', s.learningLicenceExpiresOn],
        ['Driving Lic No.', s.previousLicenceNo],
      ),
      text('Remark ', blank(14), '          Pass / Fail          Date ', blank(14)),
      spacer(3),
      columns([70, 30], [], [box('Signature of Applicant', 5)]),
    ]
  },
}

