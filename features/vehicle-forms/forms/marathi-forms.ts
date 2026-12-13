import { blank, bold, center, columns, field, indented, pageBreak, right, rowsWidth, rule, signature, spacer, styled, table, text, title } from '../form-dsl'
import { v } from '../form-values'
import type { FormBlock, VehicleFormDefinition } from '../vehicle-forms.types'

// The Marathi forms. The PDF draws Devanagari with Noto Sans Devanagari (see export/form-pdf.tsx).

/** The Dy. RTO office block, top right */
const officeBlock = (reference: string): FormBlock =>
  columns(
    [50, 50],
    [],
    [text(reference), text('उप प्रादेशिक परिवहन कार्यालय,\nपिंपरी चिंचवड.\nफोन : ०२० २७४९२८२८'), text('दिनांक : ', blank(14))],
  )

const officerSignature = signature(['उपप्रादेशिक परिवहन अधिकारी,', 'पिंपरी चिंचवड, पुणे.'], 'left')

/** Right-hand signature column, as the letters place it */
const signedByOfficer: FormBlock = columns([55, 45], [], [officerSignature])

// नाहरकत: confirmation of a NOC from another RTO
export const naharkat: VehicleFormDefinition = {
  id: 'naharkat',
  name: 'NaHarkat',
  blocks: [
    officeBlock('जा.क्र. . . . . . नोंदणी नाहरकत'),
    text('प्रति,'),
    indented('मा. प्रादेशिक / उपप्रादेशिक परिवहन अधिकारी'),
    indented(blank(40)),
    spacer(),
    center('विषय : वाहन क्र. ', field(v.vehicleNo, 20), ' च्या नाहरकत प्रमाणपत्राची सत्यता पडताळणीबाबत'),
    text('महोदय,'),
    indented('खालील नमुद केलेल्या वाहनास आपले कार्यालयाने सही व शिक्का असलेले नाहरकत'),
    text('प्रमाणपत्र क्रमांक ', blank(24), ' दिनांक ', blank(18)),
    text('पत्ता बदलण्यासाठी / हस्तांतरणासाठी या कार्यालयात दाखल करण्यात आले आहे.'),
    text('प्रस्तुत नाहरकत प्रमाणपत्र आपले कार्यालयातर्फे देण्यात आले किंवा कसे याबाबत सात दिवसाचे आत माहिती पाठविण्याची विनंती आहे.'),
    spacer(),
    text('वाहनाचा तपशील :'),
    rowsWidth(30, ['१   वाहन क्रं.', v.vehicleNo], ['२   प्रकार', v.vehicleClass], ['३   चेसिस क्रं.', v.chassisNo], ['४   इंजिन क्रं.', v.engineNo]),
    signedByOfficer,
  ],
}

// पोलिस अहवाल: asks the police whether the vehicle is involved in a theft case
export const policeReport: VehicleFormDefinition = {
  id: 'police-report',
  name: 'Police Report',
  blocks: [
    officeBlock('जा.क्र. . . . . . नोंदणी आर.एम.ए.'),
    columns(
      [50, 50],
      [text('प्रति,\nमा. पोलिस उपआयुक्त\nपोलिस आयुक्तालय,\nपुणे ४११००१')],
      [text('प्रति,\nमा. पोलिस अधिक्षक ग्रामीण\nचव्हाणनगर, पाषाण रोड,\nपुणे ४११००८.')],
    ),
    spacer(),
    indented('विषय : मोटर वाहन चोरीच्या गुन्ह्यात आहे किंवा कसे याची माहिती मिळण्याबाबत'),
    text(
      'वाहन ',
      blank(14),
      ' राज्यातुन ना हरकत प्रमाणपत्र घेवुन आणले असुन अर्जदाराने वाहनाचे हस्तांतरण नोंद / पत्ता बदलण्यासाठी व महाराष्ट्र राज्यात नोंदणी क्रमांक मिळवण्यासाठी या कार्यालयाला अर्ज केला. त्याचा तपशील खालील प्रमाणे आहे.',
    ),
    rowsWidth(
      35,
      ['१.  अर्जदाराचे नाव', v.ownerName],
      ['     पत्ता', v.address],
      ['२.  वाहन क्रं', v.vehicleNo],
      ['३.  वाहनाचे चेसिस क्र.', v.chassisNo],
      ['४.  वाहनाचे इंजिन क्रं.', v.engineNo],
      ['५.  राज्याचे नाहरकत प्रमाणपत्र दि.'],
    ),
    text(
      'आपणास विनंती करण्यात येते की, हे पत्र पाठविल्यापासुन १५ दिवसाच्या आत सदर वाहन कोणत्याही गुन्ह्यात सामाविष्ट आहे किंवा नाही, हे उलट टपाली कळवावे. जर पत्र पाठविल्यापासुन १५ दिवसांच्या आत आपल्याकडुन कोणताही अभिप्राय प्राप्त न झाल्यास सदर वाहन कोणत्याही गुन्ह्यात सामाविष्ट नाही असे ग्राह्य धरण्यात येवुन सदर वाहन हस्तांतरीत करण्यात येईल. याची नोंद घेण्यात यावी.',
    ),
    signedByOfficer,
  ],
}

/** Expiry dates summary, as on the back of the permit forms */
const expirySummary = (signatureLines: string[]): FormBlock =>
  columns(
    [55, 45],
    [
      table(
        { widths: [45, 55], border: false },
        ['Vehicle No.', field(v.vehicleNo)],
        ['Tax', field(v.taxTo)],
        ['Insurance', field(v.insuranceTo)],
        ['Fitness', field(v.fitnessTo)],
        ['Permit', field(v.permitTo)],
        ['PUC', field(v.pucTo)],
      ),
    ],
    [spacer(2), ...signatureLines.map((line) => right(line))],
  )

// नमुना ता.प.अ.: application for a temporary permit
export const temporaryPermit: VehicleFormDefinition = {
  id: 'tp',
  name: 'TP',
  blocks: [
    title('मोटार वाहनांबाबत अधिनियम, १९३९'),
    styled({ align: 'center', bold: true }, 'नमुना ता. प.अ.'),
    styled({ align: 'center', bold: true }, 'मुंबई मोटार वाहनाबाबत नियम १९५९ चा नियम ८०'),
    styled({ align: 'center', bold: true }, 'तात्पुरत्या परवान्याबाबत अर्ज'),
    rowsWidth(30, ['प्रादेशिक परिवहन प्राधिकरण', v.region]),
    text(
      'मोटार वाहनाबाबत अधिनियम १९३९ चे कलम ४५ व ६२ मधील तरतुदीनुसार खाली सही करणारा मी खाली दिल्याप्रमाणे अधिनियमाच्या ४२ च्या कलमान्वये तात्पुरत्या परवान्यासाठी याप्रमाणे अर्ज आहे.',
    ),
    text('१. संपूर्ण नाव ', field(v.ownerName, 40), '   वय ', field(v.age, 12)),
    rowsWidth(
      45,
      ['२. वडीलांचे नाव व्यक्तीच्या बाबतीत', v.relationName],
      ['३. पत्ता', v.address],
      ['४. ज्या प्रयोजनासाठी परवाना पाहिजे असेल ते प्रयोजन', v.bodyType],
      ['५. एक किंवा अनेक मार्गे अथवा क्षेत्र'],
      ['६. परवाना अमलात असण्याचा अवधि'],
      ['७. ज्या वाहनासाठी परवाना पाहिजे असेल त्याचा प्रकार व ओझे लादलेले असतानाचे वजन', (ctx) => `${v.rlw(ctx)}\n${v.uw(ctx)}\n${v.lc(ctx)}`],
      ['आसनक्षमता', v.seatingCapacity],
      ['८. नोंदणी चिन्ह', v.vehicleNo],
      ['९. मी ह्या सोबत विहीत फीची रक्कम रूपये'],
    ),
    columns([55, 45], [text('रोख रक्कमेच्या\nधनादेशाच्या\nधनप्रदेश पावतीच्या\nचलनाच्या')], [spacer(2), text('स्वरूपात पाठवित आहे.')]),
    rule,
    indented('नियम ६९ अनुसार तेव्हा त्याला शक्ती प्रदान केल्या असतील तेव्हा'),
    indented('२९ ३ १९६३ च्या शासकीय अधिसुचनेनुसार वगळण्यात आले.'),
    pageBreak,

    text('१०. मी याव्दारे असे जाहीर करतो की, वरील विधान खरी आहेत व ती मला द्यावयाच्या कोणत्याही परवान्याच्या शर्ती होतील. ते मला मान्य आहे.'),
    signature('अर्जदाराची सही किंवा अंगठयाचा ठसा'),
    text('दिनांक ', blank(24)),
    rule,
    center('प्रादेशिक परिवहन प्राधिकरण कार्यालयात करावयाचे'),
    text('१.  मिळाल्याचा दिनांक ', blank(50)),
    text('२.  रक्कम रूपये ', blank(24), ' मिळाली. पावती क्रमांक ', blank(24)),
    text('दिनांक ', blank(24)),
    spacer(),
    text('३.  दिनांक ', blank(16), ' रोजी परवाना फेरबदल करून दिला. / नाकारण्यात आला.'),
    text('४.  परवाना क्रमांक ', blank(50)),
    text('५.  परवाना दिल्यानंतर कळविण्यात आल्यास झाल्यास वाहनाचे नोंदणी चिन्ह ', blank(20)),
    expirySummary(['सचिव', 'परिवहन']),
  ],
}

// रिक्षा परवाना नुतनीकरण अर्ज: renewal of a rickshaw permit
export const rikshaw: VehicleFormDefinition = {
  id: 'rikshaw',
  name: 'Rikshaw',
  blocks: [
    title('रिक्षा परवाना नुतनीकरण अर्ज', 'xl'),
    text('प्रति,'),
    text('प्रादेशिक परिवहन अधिकारी, पुणे'),
    text('महोदय,'),
    text('मी खाली सही करणार मोटार वाहन कायदा १९८८ च्या तरतुदीनुसार कलम ६९, ७३, व ८० अन्वये कंत्राटी वाहन परवान्यासाठी नुतनीकरणासाठी अर्ज करीत आहे.'),
    text('१. नाव : ', field(v.ownerName, 40), '   २. वय : ', field(v.age, 16)),
    rowsWidth(
      28,
      ['३. पत्ता :', v.address],
      ['४. फोन. नं :', v.mobileNo],
      ['५. परवान्याचा मार्ग :'],
      ['६. आसन क्षमता :', v.seatingCapacity],
      ['७. वाहनांचा वर्ग ऑटोरिक्षा / मोटार कार :', v.vehicleClass],
    ),
    text('८. वाहनाचे वर्णन      वाहन नं. ', field(v.vehicleNo, 30)),
    styled({ indent: 6 }, 'परवाना क्र. ', field(v.permitNo, 16), '  मुदत ', field(v.permitTo, 14)),
    text('वरील माहिती खरी असुन, परवान्याच्या अटी व शर्ती मला मान्य आहे.'),
    signature('अर्जदाराची सही'),
    rowsWidth(30, ['१. वाहन क्रमांक', v.vehicleNo]),
    text('२. परवाना क्र. ', field(v.permitNo, 24), '  मुदत ', field(v.permitTo, 20)),
    text('३. कर ', field(v.taxTo, 24), ' पर्यंत भरलेला आहे.'),
    text('४. योग्यता प्रमाणपत्र ', field(v.fitnessTo, 20), ' पर्यंत विधीग्राहय.'),
    text('५. वायु प्रदुषण प्रमाणपत्र ', field(v.pucTo, 18), ' पर्यंत विधीग्राहय.'),
    text('६. बँकेचा बोजा ', blank(24), ' आहे / नाही, प्रमाणपत्र दि.'),
    text('७. मिटर क्रमांक ', blank(24), ' परिनिधी तारीख'),
    text('८. खटलाचा शेरा ', blank(24), ' केस आहे. नाही'),
    text('९. लायसन्स क्रमांक ', blank(24), ' मुदत : ', blank(12)),
    text('१०. बॅच क्रमांक ', blank(24), ' रिक्षा टॅक्सी'),
    text('तरी माझा परवाना नुतनीकरण करून मिळावा ही विनंती'),
    signature('आपला विश्वासू'),
  ],
}

// एफटी सादर: office note on a vehicle that arrived from another state
export const ftSubmission: VehicleFormDefinition = {
  id: 'ft-submission',
  name: 'FT Submission',
  blocks: [
    right('दि. ', field(v.today, 16)),
    text('मा. सविनय सादर'),
    text('भाडोत्री वाहन'),
    text('मो.वा.क्र. ', field(v.vehicleNo, 14), '  बनावट ', field(v.make, 16), '  रजि.दि. ', field(v.registrationDate, 12)),
    text('नमुना ', field(v.model, 14), '  प्रकार ', field(v.vehicleClass, 12), '  चासी नं. ', field(v.chassisNo, 20)),
    right('इंजिन नं. ', field(v.engineNo, 20)),
    text('१.  विमा ', field(v.insuranceTo, 14), ' पर्यंत आहे.'),
    text('२.  प्रदुषण प्रमाणपत्र दिनांक ', field(v.pucTo, 14), ' पर्यंत आहे.'),
    text('३.  योग्यता प्रमाणपत्र ', field(v.fitnessTo, 14), ' पर्यंत आहे.'),
    text('४.  वाहनावर खटला नाही.'),
    text('५.  प्रवेशकर भरलेला आहे / नाही.'),
    text('६.  ना हरकत प्रमाणपत्र नोंदणी अधिकारी ', blank(20), ' यांच्याकडुन प्रमाणित आहे.'),
    text('७.  नमुना २८ दिनांक ', blank(20), ' आहे.'),
    text('८.  सोबत जोडलेला एफटी. फॉर्मप्रमाणे वाहन दिनांक ', blank(14), ' रोजी महाराष्ट्र राज्यात आलेले आहे.'),
    text('९.  मुळ अधिकाऱ्याकडे दिनांक ', blank(18), ' पर्यंत कर भरलेला आहे.'),
    text('१०. पत्याचा पुरावा सोबत जोडलेला आहे.'),
    spacer(),
    styled({ bold: true, size: 'lg', indent: 1 }, 'आदेशासाठी'),
    text('१.  एफटीची नोंद घेवून दिनांक ', blank(16), ' पासुन २ टक्के व्याजासह कर स्विकारावा काय'),
    text('२.  एफटीची नोंद घेवून पत्ता बदलण्यात यावा काय'),
    text('३.  मुळ नोंदणी अधिकाऱ्याकडुन पडताळणीसाठी तपशील मागविण्यात यावा काय'),
    text('४.  एफेडेव्हीट जोडलेले आहे.'),
    text('५.  मा. पोलिस उपआयुक्त गुन्हेशाखा पुणे यांच्याकडुन चोरीचा गुन्हा याबाबतचा अहवाल मागविण्यात यावा काय'),
    text('६.  मो. वाहन तपासणीसाठी बोलविण्यात यावे काय'),
    spacer(3),
    columns([33, 33, 34], [text('कनिष्ठ लिपिक')], [center('वरिष्ठ लिपिक')], [right('सहा. प्रादेशिक परिवहन अधिकारी')]),
  ],
}

// हस्तांतरण सादर: office note on a transfer of ownership
export const toSubmission: VehicleFormDefinition = {
  id: 'to-submission',
  name: 'To Submission',
  blocks: [
    columns(
      [35, 65],
      [spacer(8), styled({ bold: true, size: 'lg' }, 'सविनय सादर')],
      [
        rowsWidth(
          40,
          ['दिनांक', v.today],
          ['मो.वा. क्रमांक', v.vehicleNo],
          ['प्रकार', v.vehicleClass],
          ['मेक', v.make],
          ['मॉडेल', v.model],
          ['चेसीस क्र', v.chassisNo],
          ['वाहन मालकाचे नाव', v.ownerName],
        ),
      ],
    ),
    rule,
    table(
      { widths: [27, 18, 30, 25], border: false },
      ['१. कर', field(v.taxTo), '२. फॉर्म क्रमांक', ''],
      ['३. विमा प्रमाणपत्र', field(v.insuranceTo), '४. शुल्क', ''],
      ['५. प्रदुषण प्रमाणपत्र', field(v.pucTo), '६. खटला विभागाचा शेरा', ''],
      ['७. परवाना', field(v.permitTo), '८. नोंदणी अभिलेखावर आक्षेप', ''],
      ['९. योग्यता प्रमाणपत्र', field(v.fitnessTo), '१०. वाहन चालकाची सही व चेसीस प्रिंट टॅली होतात काय', ''],
      ['११. राहण्याचा पुरावा', '', '', ''],
      ['१२. एच.पी.ए.', '', 'व्यवसाय प्रमाण पत्र आहे / नाही', ''],
      ['१३. व्यवसाय कर', field(v.professionalTaxTo), '', ''],
      ['१४. सदर वाहनाची नोंदणी झालेला दिनांक', field(v.registrationDate), '', ''],
    ),
    rule,
    text('१५. मुळ मालकाच्या सहया मा. ', blank(20), ' यांच्या समोर नमुना ', blank(8), ' वर घेतल्या आहेत'),
    text('१६. ना हरकत प्रमाणपत्र दि. ', blank(12), ' रोजी प्रापका ', blank(16), ' येथुन प्राप्त व श्री ', blank(16)),
    center('यांच्याकडुन दुरध्वनीवर खात्री केलेली आहे.'),
    text('१७. सी.आर.टी.आय. सोबत जोडले आहे / नाही. वाहन मालकाचे प्राधिकार पत्र जोडले आहे / नाही'),
    text('आदेशार्थ'),
    spacer(3),
    columns([33, 33, 34], [text('क. लिपीक')], [center('व. लिपीक')], [right('उप प्रादेशिक परिवहन अधिकारी')]),
  ],
}

// वाहन तपासणी: office note before calling the vehicle for inspection
export const vahanTapasani: VehicleFormDefinition = {
  id: 'vahan-tapasani',
  name: 'Vahan Tapasani',
  blocks: [
    text('सविनय सादर'),
    text('मो.वा.क्र. ', field(v.vehicleNo, 18), ' ह्या वाहनाची ', blank(14), ' ची'),
    text('दि. ', blank(16), ' रोजी झालेली आहे.'),
    text('मुळ प्राधिकारी प्रा.प.का ', blank(20), ' हयांना ', blank(16), ' करीता'),
    text(
      'दि. ',
      blank(14),
      ' रोजी रजिस्टर ए.डी.ने पत्र पाठविले होते. त्याची पोच अद्याप कार्यालयास आलेली आहे / नाही. सदर पत्र पाठविल्यापासुन ४५ दिवसांचा कालावधी पुर्ण झालेला आहे / नाही.',
    ),
    text('परंतु अर्जदाराने स्वतः आणलेले ', blank(16), ' दिनांक ', blank(14), ' चे सदर वाहनाचे ', blank(14), ' सोबत जोडलेले आहे.'),
    text('तसेच प्रा.प.का ', blank(16), ' येथील ', blank(20), ' हयांच्याशी'),
    text('दि. ', blank(12), ' रोजी ', blank(12), ' वाजता दुरध्वनी ', blank(16), ' वरुन संपर्क साधला असुन'),
    text('त्यांनी सदर वाहनाचे नाहरकत प्रमाणपत्र ग्राह्य असल्याचे आणि ते ', blank(24), ' हयांच्या नावाने दिल्याचे सांगितले आहे.'),
    text(
      'सदर वाहनावर गुन्हा नसल्याचे पत्र दि. ',
      blank(14),
      ' रोजी रजिस्टर ए.डी.ने मा. पोलिस उप आयुक्त ग्रामिण कार्यालय चव्हाण नगर पुणे येथे पाठविले आहे. त्याची पोच कार्यालयास आलेली आहे / नाही. सदर पत्र पाठविल्यापासुन १५ दिवसांचा कालावधी पुर्ण झालेला आहे / नाही. सदर वाहनावर गुन्हा नसल्याचे जा.क्र. ',
      blank(10),
      ' दिनांक ',
      blank(12),
      ' चे पोलिस आयुक्त कार्यालयाचे पत्र सोबत जोडलेले आहे / नाही.',
    ),
    table(
      { widths: [32, 20, 48], border: false },
      ['विमा', field(v.insuranceTo), 'पर्यंत विधीग्राहय आहे.'],
      ['पी.यु.सी', field(v.pucTo), 'पर्यंत विधीग्राहय आहे.'],
      ['योग्यता प्रमाणपत्र', field(v.fitnessTo), 'पर्यंत आहे.'],
      ['महाराष्ट्र राज्याचा कर', field(v.taxTo), 'पर्यंत भरलेला आहे.'],
    ),
    bold('आदेशाकरीता'),
    text('१.  सदर मोटार वाहन तपासणीस बोलवावे काय'),
  ],
}

