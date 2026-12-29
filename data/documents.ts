import type { Doc } from "../lib/types.ts";

/**
 * MADE-UP DATA ONLY. Every number, date, reference and text below is invented.
 * None of it is a real law, decision or circular.
 * The site reads its documents from Supabase. This copy is what the database was filled with, and the tests use it.
 */
export const DOCUMENTS: Doc[] = [
  {
    id: "412-2021", type: "decision", number: "412", year: "2021", date: "2021-03-14", reference: "CS-D/412/21",
    topic: "attendance", jobs: ["hr-specialist", "systems-analyst", "department-head"], related: ["law/905-2019", "law/37-2024"],
    title: { ar: "تنظيم ساعات العمل المرنة في الجهات الحكومية", en: "Organising flexible working hours in government bodies" },
    body: {
      ar: [
        "يجوز للجهة الحكومية تطبيق الدوام المرن على موظفيها، على أن يبدأ الحضور بين الساعة السابعة والتاسعة صباحاً، وألا تقل ساعات العمل اليومية عن سبع ساعات.",
        "يتعين على رئيس القسم اعتماد جدول الحضور الشهري قبل بدايته بخمسة أيام عمل، وإبلاغ إدارة الموارد البشرية به.",
        "لا يجوز الجمع بين الدوام المرن وتخفيض ساعات العمل إلا بموافقة كتابية من الجهة المختصة.",
        "يُعمل بهذا القرار اعتباراً من أول الشهر التالي لتاريخ صدوره.",
      ],
      en: [
        "A government body may apply flexible hours to its employees, provided that arrival falls between seven and nine in the morning and the working day is no shorter than seven hours.",
        "The head of section shall approve the monthly attendance schedule at least five working days prior to its start and inform the human resources department.",
        "An employee shall not combine flexible hours with reduced hours without written approval from the competent authority.",
        "This decision applies with effect from the first day of the month following its issue.",
      ],
    },
  },
  {
    id: "268-2022", type: "decision", number: "268", year: "2022", date: "2022-06-05", reference: "CS-D/268/22",
    topic: "pay", jobs: ["civil-engineer", "accountant"], related: ["law/118-2020", "circular/52-2023"],
    title: { ar: "ضوابط صرف بدل طبيعة العمل للوظائف الهندسية", en: "Rules for paying the nature-of-work allowance to engineering posts" },
    body: {
      ar: [
        "يُصرف بدل طبيعة العمل لمن يشغل وظيفة مهندس مدني ويباشر العمل في المواقع الميدانية بما لا يقل عن عشرة أيام في الشهر.",
        "يتعين على الموظف تقديم كشف شهري بالزيارات الميدانية معتمد من الرئيس المباشر.",
        "يوقف صرف البدل خلال الإجازات التي تزيد مدتها على ثلاثين يوماً متصلة.",
        "يتولى المحاسب المختص مراجعة الكشوف وفقاً لأحكام هذا القرار قبل الصرف.",
      ],
      en: [
        "The nature-of-work allowance is paid to any holder of a civil engineer post who works at field sites for at least ten days a month.",
        "The employee shall submit a monthly record of field visits approved by the direct supervisor.",
        "Payment of the allowance stops during any leave longer than thirty consecutive days.",
        "The responsible accountant shall review the records in accordance with this decision prior to payment.",
      ],
    },
  },
  {
    id: "731-2023", type: "decision", number: "731", year: "2023", date: "2023-09-18", reference: "CS-D/731/23",
    topic: "promotion", jobs: ["hr-specialist", "department-head", "legal-researcher"], related: ["law/905-2019", "law/64-2022"],
    title: { ar: "معايير الترقية بالاختيار وربطها بتقييم الأداء", en: "Criteria for merit promotion and its link to performance appraisal" },
    body: {
      ar: [
        "يشترط للترقية بالاختيار حصول الموظف على تقدير ممتاز في تقييم الأداء عن آخر سنتين.",
        "تشكل في كل جهة لجنة للترقيات من ثلاثة أعضاء، يكون من بينهم باحث قانوني.",
        "يجوز للموظف التظلم من نتيجة اللجنة خلال مدة لا تتجاوز خمسة عشر يوماً من تاريخ إبلاغه بها.",
        "لا يجوز ترقية الموظف المحال إلى التحقيق حتى صدور القرار النهائي في شأنه.",
      ],
      en: [
        "Merit promotion requires an excellent rating in the performance appraisal for the last two years.",
        "Each body forms a three-member promotion committee that includes a legal researcher.",
        "The employee may appeal the committee's result within a period not exceeding fifteen days from being notified.",
        "An employee under investigation shall not be promoted until a final decision is issued.",
      ],
    },
  },
  {
    id: "159-2024", type: "decision", number: "159", year: "2024", date: "2024-02-11", reference: "CS-D/159/24",
    topic: "training", jobs: ["training-officer", "systems-analyst", "accountant"], related: ["decision/731-2023", "circular/88-2025"],
    title: { ar: "الحد الأدنى السنوي لساعات التدريب للموظفين", en: "Minimum yearly training hours for employees" },
    body: {
      ar: [
        "يتعين على كل موظف إتمام أربعين ساعة تدريب معتمدة خلال السنة الميلادية.",
        "يعد مسؤول التدريب خطة سنوية للدورات، وتعتمد قبل نهاية شهر نوفمبر من كل عام.",
        "تحتسب ساعات التدريب عن بعد ضمن الحد الأدنى بما لا يزيد على نصفها.",
      ],
      en: [
        "Every employee shall complete forty approved training hours within the calendar year.",
        "The training officer prepares a yearly course plan, which is approved before the end of November each year.",
        "Remote training counts towards the minimum, up to half of the hours.",
      ],
    },
  },
  {
    id: "346-2025", type: "decision", number: "346", year: "2025", date: "2025-05-20", reference: "CS-D/346/25",
    topic: "leave", jobs: ["hr-specialist", "admin-secretary"], related: ["law/118-2020", "circular/203-2021"],
    title: { ar: "إجراءات طلب الإجازة الدورية وتأجيلها", en: "Steps for requesting and postponing annual leave" },
    body: {
      ar: [
        "يقدم الموظف طلب الإجازة الدورية عبر النظام الإلكتروني قبل موعدها بأسبوعين على الأقل.",
        "يجوز للرئيس المباشر تأجيل الإجازة مرة واحدة في السنة بناءً على ما تقتضيه مصلحة العمل، مع بيان السبب كتابةً.",
        "إذا لم يصدر رد على الطلب خلال خمسة أيام عمل عُد الطلب مقبولاً.",
      ],
      en: [
        "The employee submits the annual leave request through the electronic system at least two weeks prior to its start.",
        "The direct supervisor may postpone the leave once a year where the interest of work requires it, stating the reason in writing.",
        "In the event that no reply is issued within five working days, the request is considered approved.",
      ],
    },
  },
  {
    id: "905-2019", type: "law", number: "905", year: "2019", date: "2019-11-03", reference: "CS-L/905/19",
    topic: "hiring", jobs: ["hr-specialist", "legal-researcher", "department-head"], related: ["decision/412-2021", "decision/731-2023"],
    title: { ar: "قانون تنظيم شغل الوظائف العامة", en: "Law on filling public posts" },
    body: {
      ar: [
        "يكون التعيين في الوظائف العامة على أساس الجدارة وتكافؤ الفرص، وبعد الإعلان عن الوظيفة الشاغرة.",
        "لا يجوز تعيين من لا تتوافر فيه المؤهلات المنصوص عليها في بطاقة وصف الوظيفة.",
        "يخضع المعين لفترة تجربة مدتها سنة ميلادية، تقيّم خلالها صلاحيته للعمل مرتين.",
        "تلتزم كل جهة بنشر جدول وظائفها المعتمد وتحديثه سنوياً.",
      ],
      en: [
        "Appointment to public posts is based on merit and equal opportunity, following an announcement of the vacant post.",
        "No person shall be appointed without the qualifications set out in the job description card.",
        "The appointee serves a probation period of one calendar year, during which suitability is assessed twice.",
        "Each body shall publish its approved table of posts and update it yearly.",
      ],
    },
    memo: {
      ar: [
        "يهدف هذا القانون إلى توحيد قواعد التعيين بين الجهات، بعد أن تبين اختلاف الإجراءات من جهة إلى أخرى.",
        "وقد أكدت المادة 1 مبدأ الإعلان عن الوظائف الشاغرة حتى يتقدم لها كل من تتوافر فيه الشروط.",
        "أما المادة 3 فجعلت التقييم مرتين حتى يعرف الموظف مستواه مبكراً ويصحح ما يلزم قبل نهاية فترة التجربة.",
      ],
      en: [
        "This law aims to unify appointment rules across bodies, after procedures were found to differ from one body to another.",
        "Article 1 confirms the principle of announcing vacant posts so that everyone who meets the conditions can apply.",
        "Article 3 requires two assessments so that employees learn their standing early and can improve before probation ends.",
      ],
    },
  },
  {
    id: "118-2020", type: "law", number: "118", year: "2020", date: "2020-07-22", reference: "CS-L/118/20",
    topic: "leave", jobs: ["hr-specialist", "admin-secretary", "accountant"], related: ["decision/346-2025", "decision/268-2022"],
    title: { ar: "قانون الإجازات الوظيفية", en: "Law on employee leave" },
    body: {
      ar: [
        "يستحق الموظف إجازة دورية براتب كامل مدتها خمسة وثلاثون يوماً عن كل سنة خدمة.",
        "يستحق الموظف إجازة مرضية بموجب تقرير طبي معتمد، وتحدد اللائحة مددها ونسب الراتب عنها.",
        "يجوز ترحيل رصيد الإجازات الدورية بما لا يزيد على مائة وعشرين يوماً.",
        "لا يجوز للموظف العمل لدى الغير بأجر خلال إجازته دون إذن من جهة عمله.",
      ],
      en: [
        "The employee is entitled to thirty-five days of annual leave on full salary for each year of service.",
        "The employee is entitled to sick leave pursuant to an approved medical report. The regulations set its length and pay rates.",
        "Annual leave balances may be carried over up to one hundred and twenty days.",
        "The employee shall not work for others for pay during leave without permission from the employer.",
      ],
    },
    memo: {
      ar: [
        "جمع هذا القانون أحكام الإجازات في نص واحد تيسيراً على الموظفين وإدارات الموارد البشرية.",
        "وحددت المادة 3 سقفاً للرصيد المرحّل تشجيعاً للموظف على الاستفادة من إجازته في وقتها.",
        "وتركت المادة 2 تفاصيل الإجازة المرضية للائحة حتى يسهل تعديلها عند الحاجة.",
      ],
      en: [
        "This law gathers the leave rules in one text to make things easier for employees and human resources departments.",
        "Article 3 caps the carried balance to encourage employees to take their leave on time.",
        "Article 2 leaves sick leave details to the regulations so they can be amended easily when needed.",
      ],
    },
  },
  {
    id: "64-2022", type: "law", number: "64", year: "2022", date: "2022-12-08", reference: "CS-L/064/22",
    topic: "conduct", jobs: ["legal-researcher", "department-head"], related: ["decision/731-2023", "circular/519-2022"],
    title: { ar: "قانون السلوك الوظيفي والمساءلة التأديبية", en: "Law on conduct and disciplinary accountability" },
    body: {
      ar: [
        "يلتزم الموظف بأداء واجبات وظيفته بأمانة، وبالمحافظة على سرية المعلومات التي يطلع عليها بحكم عمله.",
        "لا يجوز توقيع جزاء على الموظف إلا بعد تحقيق كتابي تسمع فيه أقواله.",
        "تتدرج الجزاءات من التنبيه إلى الخصم من الراتب ثم خفض الدرجة، بحسب جسامة المخالفة.",
        "تمحى الجزاءات من ملف الموظف بعد مضي سنتين دون مخالفة جديدة.",
      ],
      en: [
        "The employee shall perform the duties of the post honestly and keep confidential any information learned through work.",
        "No penalty shall be imposed without a written investigation in which the employee is heard.",
        "Penalties rise from a warning to a salary deduction and then a lower grade, depending on how serious the violation is.",
        "Penalties are removed from the employee's file after two years without a new violation.",
      ],
    },
    memo: {
      ar: [
        "يوازن هذا القانون بين انضباط العمل وضمانات الموظف.",
        "فاشترطت المادة 2 التحقيق الكتابي حتى لا يصدر جزاء دون سماع صاحب الشأن.",
        "وأتاحت المادة 4 محو الجزاءات لمن يحسن سلوكه، تشجيعاً له على الالتزام.",
      ],
      en: [
        "This law balances discipline at work with safeguards for the employee.",
        "Article 2 requires a written investigation so that no penalty is issued without hearing the person concerned.",
        "Article 4 allows penalties to be removed for those whose conduct improves, to encourage compliance.",
      ],
    },
  },
  {
    id: "37-2024", type: "law", number: "37", year: "2024", date: "2024-04-30", reference: "CS-L/037/24",
    topic: "digital", jobs: ["systems-analyst", "admin-secretary", "legal-researcher"], related: ["decision/412-2021", "circular/88-2025"],
    title: { ar: "قانون المعاملات الوظيفية الإلكترونية", en: "Law on electronic employment transactions" },
    body: {
      ar: [
        "تكون للمعاملات الوظيفية الإلكترونية الحجية ذاتها المقررة للمعاملات الورقية.",
        "تلتزم الجهات بحماية بيانات الموظفين، ولا يجوز استخدامها في غير الغرض الذي جمعت من أجله.",
        "يتولى محلل النظم في كل جهة مراجعة صلاحيات الدخول مرة كل ثلاثة أشهر على الأقل.",
      ],
      en: [
        "Electronic employment transactions carry the same legal weight as paper transactions.",
        "Bodies shall protect employee data, which shall not be used for any purpose other than the one it was collected for.",
        "The systems analyst in each body reviews access rights at least once every three months.",
      ],
    },
    memo: {
      ar: [
        "جاء هذا القانون لمواكبة التحول إلى الأنظمة الإلكترونية في إنجاز معاملات الموظفين.",
        "وساوت المادة 1 بين المعاملة الإلكترونية والورقية منعاً لطلب النسختين معاً.",
        "وألزمت المادة 3 بمراجعة دورية للصلاحيات حفاظاً على خصوصية الموظفين.",
      ],
      en: [
        "This law keeps pace with the move to electronic systems for handling employee transactions.",
        "Article 1 puts electronic and paper transactions on equal footing so that both copies are never required.",
        "Article 3 requires a regular review of access rights to protect employees' privacy.",
      ],
    },
  },
  {
    id: "203-2021", type: "circular", number: "203", year: "2021", date: "2021-10-12", reference: "CS-C/203/21",
    topic: "leave", jobs: ["hr-specialist", "admin-secretary"], related: ["law/118-2020", "decision/346-2025"],
    title: { ar: "تحديث أرصدة الإجازات قبل نهاية السنة", en: "Updating leave balances before the end of the year" },
    body: {
      ar: [
        "على جميع الجهات مراجعة أرصدة إجازات موظفيها وتحديثها في النظام الإلكتروني قبل منتصف شهر ديسمبر.",
        "يتعين على السكرتير الإداري إبلاغ كل موظف برصيده كتابةً.",
        "ترسل طلبات التصحيح إلى إدارة الموارد البشرية خلال مدة لا تتجاوز عشرة أيام.",
      ],
      en: [
        "All bodies are to review their employees' leave balances and update them in the electronic system before mid-December.",
        "The administrative secretary shall inform each employee of the balance in writing.",
        "Correction requests are sent to the human resources department within a period not exceeding ten days.",
      ],
    },
  },
  {
    id: "519-2022", type: "circular", number: "519", year: "2022", date: "2022-08-29", reference: "CS-C/519/22",
    topic: "conduct", jobs: ["department-head", "admin-secretary"], related: ["law/64-2022"],
    title: { ar: "الالتزام بالمظهر والسلوك المهني في أماكن العمل", en: "Professional appearance and conduct in the workplace" },
    body: {
      ar: [
        "على جميع الموظفين الالتزام بالمظهر اللائق وإبراز بطاقة العمل أثناء الدوام الرسمي.",
        "على رؤساء الأقسام متابعة تنفيذ هذا التعميم وتوجيه التنبيه الشفهي عند أول مخالفة.",
        "يُعمل بهذا التعميم من تاريخ صدوره.",
      ],
      en: [
        "All employees are to maintain a suitable appearance and display their work card during official hours.",
        "Heads of section follow up on this circular and give a verbal warning for a first violation.",
        "This circular applies from its date of issue.",
      ],
    },
  },
  {
    id: "52-2023", type: "circular", number: "52", year: "2023", date: "2023-01-17", reference: "CS-C/052/23",
    topic: "pay", jobs: ["accountant"], related: ["decision/268-2022"],
    title: { ar: "مواعيد إقفال كشوف الرواتب الشهرية", en: "Closing dates for monthly payroll records" },
    body: {
      ar: [
        "تقفل كشوف الرواتب في اليوم الخامس عشر من كل شهر، وأي تعديل بعده يدرج في كشف الشهر التالي.",
        "يتعين على المحاسب مطابقة البدلات مع القرارات المعتمدة قبل الإقفال.",
        "ترفق المستندات المؤيدة لكل تعديل بصيغة إلكترونية.",
      ],
      en: [
        "Payroll records close on the fifteenth of each month. Any later change is entered in the next month's record.",
        "The accountant shall match allowances against approved decisions prior to closing.",
        "Supporting documents for each change are attached electronically.",
      ],
    },
  },
  {
    id: "277-2024", type: "circular", number: "277", year: "2024", date: "2024-11-06", reference: "CS-C/277/24",
    topic: "attendance", jobs: [], related: ["decision/412-2021"],
    title: { ar: "ساعات العمل خلال فترة الصيف", en: "Working hours during the summer period" },
    body: {
      ar: [
        "تكون ساعات العمل الرسمية خلال شهري يوليو وأغسطس من السابعة صباحاً حتى الواحدة ظهراً.",
        "تستثنى من ذلك أقسام خدمة المراجعين، وتحدد كل جهة دوامها بناءً على ما تقتضيه مصلحة العمل.",
      ],
      en: [
        "Official working hours in July and August run from seven in the morning until one in the afternoon.",
        "Public service counters are excluded. Each body sets their hours where the interest of work requires it.",
      ],
    },
  },
  {
    id: "88-2025", type: "circular", number: "88", year: "2025", date: "2025-02-24", reference: "CS-C/088/25",
    topic: "digital", jobs: ["systems-analyst", "training-officer"], related: ["law/37-2024", "decision/159-2024"],
    title: { ar: "التدريب على حماية البيانات والأنظمة الإلكترونية", en: "Training on data protection and electronic systems" },
    body: {
      ar: [
        "على كل جهة تنفيذ دورة قصيرة في حماية البيانات لجميع مستخدمي الأنظمة الإلكترونية.",
        "يتولى مسؤول التدريب تسجيل الحضور، ويتولى محلل النظم إعداد المحتوى الفني.",
        "تحتسب الدورة ضمن ساعات التدريب السنوية المنصوص عليها في القرار رقم 159 لسنة 2024.",
      ],
      en: [
        "Each body is to run a short data protection course for all users of electronic systems.",
        "The training officer records attendance and the systems analyst prepares the technical content.",
        "The course counts towards the yearly training hours set out in Decision No. 159 of 2024.",
      ],
    },
  },
];
