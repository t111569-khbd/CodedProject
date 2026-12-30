-- Made-up starting data, from data/lists.ts and data/documents.ts. Circular 519 of 2022 is cancelled here, as an example. Run it once, after the migrations.
-- Every number, date, reference and text is invented. None of it is a real law, decision or circular.

insert into public.topics (id, name_ar, name_en, keywords) values
  ('leave', 'الإجازات', 'Leave', array['إجازة', 'إجازات', 'leave']::text[]),
  ('attendance', 'الدوام والحضور', 'Working hours', array['دوام', 'حضور', 'بصمة', 'attendance', 'working hours']::text[]),
  ('pay', 'الرواتب والبدلات', 'Pay and allowances', array['راتب', 'رواتب', 'بدل', 'مكافأة', 'allowance', 'salary', 'pay']::text[]),
  ('promotion', 'الترقيات والتقييم', 'Promotion and appraisal', array['ترقية', 'ترقيات', 'تقييم', 'promotion', 'appraisal']::text[]),
  ('training', 'التدريب', 'Training', array['تدريب', 'دورة', 'دورات', 'training', 'course']::text[]),
  ('conduct', 'السلوك والتأديب', 'Conduct and discipline', array['تأديب', 'مخالفة', 'جزاء', 'سلوك', 'discipline', 'conduct', 'penalty']::text[]),
  ('hiring', 'التعيين والوظائف', 'Hiring and posts', array['تعيين', 'توظيف', 'شاغرة', 'appointment', 'hiring', 'vacant']::text[]),
  ('digital', 'الخدمات الرقمية', 'Digital services', array['إلكتروني', 'رقمي', 'بيانات', 'electronic', 'digital', 'data']::text[]);

insert into public.job_titles (id, name_ar, name_en) values
  ('legal-researcher', 'باحث قانوني', 'Legal researcher'),
  ('hr-specialist', 'أخصائي موارد بشرية', 'HR specialist'),
  ('accountant', 'محاسب', 'Accountant'),
  ('civil-engineer', 'مهندس مدني', 'Civil engineer'),
  ('systems-analyst', 'محلل نظم', 'Systems analyst'),
  ('department-head', 'رئيس قسم', 'Head of section'),
  ('admin-secretary', 'سكرتير إداري', 'Administrative secretary'),
  ('training-officer', 'مسؤول تدريب', 'Training officer');

-- The ids are written here because related_ids point to them.
insert into public.documents (id, type, number, year, status, issue_date, reference, topic_id, job_ids, related_ids, title_ar, title_en, body_ar, body_en, memo_ar, memo_en)
overriding system value values
  (1, 'decision', '412', 2021, 'in_force', '2021-03-14', 'CS-D/412/21', 'attendance', array['hr-specialist', 'systems-analyst', 'department-head']::text[], array[6, 9]::bigint[],
   'تنظيم ساعات العمل المرنة في الجهات الحكومية', 'Organising flexible working hours in government bodies',
   array[
    'يجوز للجهة الحكومية تطبيق الدوام المرن على موظفيها، على أن يبدأ الحضور بين الساعة السابعة والتاسعة صباحاً، وألا تقل ساعات العمل اليومية عن سبع ساعات.',
    'يتعين على رئيس القسم اعتماد جدول الحضور الشهري قبل بدايته بخمسة أيام عمل، وإبلاغ إدارة الموارد البشرية به.',
    'لا يجوز الجمع بين الدوام المرن وتخفيض ساعات العمل إلا بموافقة كتابية من الجهة المختصة.',
    'يُعمل بهذا القرار اعتباراً من أول الشهر التالي لتاريخ صدوره.'], array[
    'A government body may apply flexible hours to its employees, provided that arrival falls between seven and nine in the morning and the working day is no shorter than seven hours.',
    'The head of section shall approve the monthly attendance schedule at least five working days prior to its start and inform the human resources department.',
    'An employee shall not combine flexible hours with reduced hours without written approval from the competent authority.',
    'This decision applies with effect from the first day of the month following its issue.'],
   null, null),
  (2, 'decision', '268', 2022, 'in_force', '2022-06-05', 'CS-D/268/22', 'pay', array['civil-engineer', 'accountant']::text[], array[7, 12]::bigint[],
   'ضوابط صرف بدل طبيعة العمل للوظائف الهندسية', 'Rules for paying the nature-of-work allowance to engineering posts',
   array[
    'يُصرف بدل طبيعة العمل لمن يشغل وظيفة مهندس مدني ويباشر العمل في المواقع الميدانية بما لا يقل عن عشرة أيام في الشهر.',
    'يتعين على الموظف تقديم كشف شهري بالزيارات الميدانية معتمد من الرئيس المباشر.',
    'يوقف صرف البدل خلال الإجازات التي تزيد مدتها على ثلاثين يوماً متصلة.',
    'يتولى المحاسب المختص مراجعة الكشوف وفقاً لأحكام هذا القرار قبل الصرف.'], array[
    'The nature-of-work allowance is paid to any holder of a civil engineer post who works at field sites for at least ten days a month.',
    'The employee shall submit a monthly record of field visits approved by the direct supervisor.',
    'Payment of the allowance stops during any leave longer than thirty consecutive days.',
    'The responsible accountant shall review the records in accordance with this decision prior to payment.'],
   null, null),
  (3, 'decision', '731', 2023, 'in_force', '2023-09-18', 'CS-D/731/23', 'promotion', array['hr-specialist', 'department-head', 'legal-researcher']::text[], array[6, 8]::bigint[],
   'معايير الترقية بالاختيار وربطها بتقييم الأداء', 'Criteria for merit promotion and its link to performance appraisal',
   array[
    'يشترط للترقية بالاختيار حصول الموظف على تقدير ممتاز في تقييم الأداء عن آخر سنتين.',
    'تشكل في كل جهة لجنة للترقيات من ثلاثة أعضاء، يكون من بينهم باحث قانوني.',
    'يجوز للموظف التظلم من نتيجة اللجنة خلال مدة لا تتجاوز خمسة عشر يوماً من تاريخ إبلاغه بها.',
    'لا يجوز ترقية الموظف المحال إلى التحقيق حتى صدور القرار النهائي في شأنه.'], array[
    'Merit promotion requires an excellent rating in the performance appraisal for the last two years.',
    'Each body forms a three-member promotion committee that includes a legal researcher.',
    'The employee may appeal the committee''s result within a period not exceeding fifteen days from being notified.',
    'An employee under investigation shall not be promoted until a final decision is issued.'],
   null, null),
  (4, 'decision', '159', 2024, 'in_force', '2024-02-11', 'CS-D/159/24', 'training', array['training-officer', 'systems-analyst', 'accountant']::text[], array[3, 14]::bigint[],
   'الحد الأدنى السنوي لساعات التدريب للموظفين', 'Minimum yearly training hours for employees',
   array[
    'يتعين على كل موظف إتمام أربعين ساعة تدريب معتمدة خلال السنة الميلادية.',
    'يعد مسؤول التدريب خطة سنوية للدورات، وتعتمد قبل نهاية شهر نوفمبر من كل عام.',
    'تحتسب ساعات التدريب عن بعد ضمن الحد الأدنى بما لا يزيد على نصفها.'], array[
    'Every employee shall complete forty approved training hours within the calendar year.',
    'The training officer prepares a yearly course plan, which is approved before the end of November each year.',
    'Remote training counts towards the minimum, up to half of the hours.'],
   null, null),
  (5, 'decision', '346', 2025, 'in_force', '2025-05-20', 'CS-D/346/25', 'leave', array['hr-specialist', 'admin-secretary']::text[], array[7, 10]::bigint[],
   'إجراءات طلب الإجازة الدورية وتأجيلها', 'Steps for requesting and postponing annual leave',
   array[
    'يقدم الموظف طلب الإجازة الدورية عبر النظام الإلكتروني قبل موعدها بأسبوعين على الأقل.',
    'يجوز للرئيس المباشر تأجيل الإجازة مرة واحدة في السنة بناءً على ما تقتضيه مصلحة العمل، مع بيان السبب كتابةً.',
    'إذا لم يصدر رد على الطلب خلال خمسة أيام عمل عُد الطلب مقبولاً.'], array[
    'The employee submits the annual leave request through the electronic system at least two weeks prior to its start.',
    'The direct supervisor may postpone the leave once a year where the interest of work requires it, stating the reason in writing.',
    'In the event that no reply is issued within five working days, the request is considered approved.'],
   null, null),
  (6, 'law', '905', 2019, 'in_force', '2019-11-03', 'CS-L/905/19', 'hiring', array['hr-specialist', 'legal-researcher', 'department-head']::text[], array[1, 3]::bigint[],
   'قانون تنظيم شغل الوظائف العامة', 'Law on filling public posts',
   array[
    'يكون التعيين في الوظائف العامة على أساس الجدارة وتكافؤ الفرص، وبعد الإعلان عن الوظيفة الشاغرة.',
    'لا يجوز تعيين من لا تتوافر فيه المؤهلات المنصوص عليها في بطاقة وصف الوظيفة.',
    'يخضع المعين لفترة تجربة مدتها سنة ميلادية، تقيّم خلالها صلاحيته للعمل مرتين.',
    'تلتزم كل جهة بنشر جدول وظائفها المعتمد وتحديثه سنوياً.'], array[
    'Appointment to public posts is based on merit and equal opportunity, following an announcement of the vacant post.',
    'No person shall be appointed without the qualifications set out in the job description card.',
    'The appointee serves a probation period of one calendar year, during which suitability is assessed twice.',
    'Each body shall publish its approved table of posts and update it yearly.'],
   array[
    'يهدف هذا القانون إلى توحيد قواعد التعيين بين الجهات، بعد أن تبين اختلاف الإجراءات من جهة إلى أخرى.',
    'وقد أكدت المادة 1 مبدأ الإعلان عن الوظائف الشاغرة حتى يتقدم لها كل من تتوافر فيه الشروط.',
    'أما المادة 3 فجعلت التقييم مرتين حتى يعرف الموظف مستواه مبكراً ويصحح ما يلزم قبل نهاية فترة التجربة.'], array[
    'This law aims to unify appointment rules across bodies, after procedures were found to differ from one body to another.',
    'Article 1 confirms the principle of announcing vacant posts so that everyone who meets the conditions can apply.',
    'Article 3 requires two assessments so that employees learn their standing early and can improve before probation ends.']),
  (7, 'law', '118', 2020, 'in_force', '2020-07-22', 'CS-L/118/20', 'leave', array['hr-specialist', 'admin-secretary', 'accountant']::text[], array[5, 2]::bigint[],
   'قانون الإجازات الوظيفية', 'Law on employee leave',
   array[
    'يستحق الموظف إجازة دورية براتب كامل مدتها خمسة وثلاثون يوماً عن كل سنة خدمة.',
    'يستحق الموظف إجازة مرضية بموجب تقرير طبي معتمد، وتحدد اللائحة مددها ونسب الراتب عنها.',
    'يجوز ترحيل رصيد الإجازات الدورية بما لا يزيد على مائة وعشرين يوماً.',
    'لا يجوز للموظف العمل لدى الغير بأجر خلال إجازته دون إذن من جهة عمله.'], array[
    'The employee is entitled to thirty-five days of annual leave on full salary for each year of service.',
    'The employee is entitled to sick leave pursuant to an approved medical report. The regulations set its length and pay rates.',
    'Annual leave balances may be carried over up to one hundred and twenty days.',
    'The employee shall not work for others for pay during leave without permission from the employer.'],
   array[
    'جمع هذا القانون أحكام الإجازات في نص واحد تيسيراً على الموظفين وإدارات الموارد البشرية.',
    'وحددت المادة 3 سقفاً للرصيد المرحّل تشجيعاً للموظف على الاستفادة من إجازته في وقتها.',
    'وتركت المادة 2 تفاصيل الإجازة المرضية للائحة حتى يسهل تعديلها عند الحاجة.'], array[
    'This law gathers the leave rules in one text to make things easier for employees and human resources departments.',
    'Article 3 caps the carried balance to encourage employees to take their leave on time.',
    'Article 2 leaves sick leave details to the regulations so they can be amended easily when needed.']),
  (8, 'law', '64', 2022, 'in_force', '2022-12-08', 'CS-L/064/22', 'conduct', array['legal-researcher', 'department-head']::text[], array[3, 11]::bigint[],
   'قانون السلوك الوظيفي والمساءلة التأديبية', 'Law on conduct and disciplinary accountability',
   array[
    'يلتزم الموظف بأداء واجبات وظيفته بأمانة، وبالمحافظة على سرية المعلومات التي يطلع عليها بحكم عمله.',
    'لا يجوز توقيع جزاء على الموظف إلا بعد تحقيق كتابي تسمع فيه أقواله.',
    'تتدرج الجزاءات من التنبيه إلى الخصم من الراتب ثم خفض الدرجة، بحسب جسامة المخالفة.',
    'تمحى الجزاءات من ملف الموظف بعد مضي سنتين دون مخالفة جديدة.'], array[
    'The employee shall perform the duties of the post honestly and keep confidential any information learned through work.',
    'No penalty shall be imposed without a written investigation in which the employee is heard.',
    'Penalties rise from a warning to a salary deduction and then a lower grade, depending on how serious the violation is.',
    'Penalties are removed from the employee''s file after two years without a new violation.'],
   array[
    'يوازن هذا القانون بين انضباط العمل وضمانات الموظف.',
    'فاشترطت المادة 2 التحقيق الكتابي حتى لا يصدر جزاء دون سماع صاحب الشأن.',
    'وأتاحت المادة 4 محو الجزاءات لمن يحسن سلوكه، تشجيعاً له على الالتزام.'], array[
    'This law balances discipline at work with safeguards for the employee.',
    'Article 2 requires a written investigation so that no penalty is issued without hearing the person concerned.',
    'Article 4 allows penalties to be removed for those whose conduct improves, to encourage compliance.']),
  (9, 'law', '37', 2024, 'in_force', '2024-04-30', 'CS-L/037/24', 'digital', array['systems-analyst', 'admin-secretary', 'legal-researcher']::text[], array[1, 14]::bigint[],
   'قانون المعاملات الوظيفية الإلكترونية', 'Law on electronic employment transactions',
   array[
    'تكون للمعاملات الوظيفية الإلكترونية الحجية ذاتها المقررة للمعاملات الورقية.',
    'تلتزم الجهات بحماية بيانات الموظفين، ولا يجوز استخدامها في غير الغرض الذي جمعت من أجله.',
    'يتولى محلل النظم في كل جهة مراجعة صلاحيات الدخول مرة كل ثلاثة أشهر على الأقل.'], array[
    'Electronic employment transactions carry the same legal weight as paper transactions.',
    'Bodies shall protect employee data, which shall not be used for any purpose other than the one it was collected for.',
    'The systems analyst in each body reviews access rights at least once every three months.'],
   array[
    'جاء هذا القانون لمواكبة التحول إلى الأنظمة الإلكترونية في إنجاز معاملات الموظفين.',
    'وساوت المادة 1 بين المعاملة الإلكترونية والورقية منعاً لطلب النسختين معاً.',
    'وألزمت المادة 3 بمراجعة دورية للصلاحيات حفاظاً على خصوصية الموظفين.'], array[
    'This law keeps pace with the move to electronic systems for handling employee transactions.',
    'Article 1 puts electronic and paper transactions on equal footing so that both copies are never required.',
    'Article 3 requires a regular review of access rights to protect employees'' privacy.']),
  (10, 'circular', '203', 2021, 'in_force', '2021-10-12', 'CS-C/203/21', 'leave', array['hr-specialist', 'admin-secretary']::text[], array[7, 5]::bigint[],
   'تحديث أرصدة الإجازات قبل نهاية السنة', 'Updating leave balances before the end of the year',
   array[
    'على جميع الجهات مراجعة أرصدة إجازات موظفيها وتحديثها في النظام الإلكتروني قبل منتصف شهر ديسمبر.',
    'يتعين على السكرتير الإداري إبلاغ كل موظف برصيده كتابةً.',
    'ترسل طلبات التصحيح إلى إدارة الموارد البشرية خلال مدة لا تتجاوز عشرة أيام.'], array[
    'All bodies are to review their employees'' leave balances and update them in the electronic system before mid-December.',
    'The administrative secretary shall inform each employee of the balance in writing.',
    'Correction requests are sent to the human resources department within a period not exceeding ten days.'],
   null, null),
  (11, 'circular', '519', 2022, 'cancelled', '2022-08-29', 'CS-C/519/22', 'conduct', array['department-head', 'admin-secretary']::text[], array[8]::bigint[],
   'الالتزام بالمظهر والسلوك المهني في أماكن العمل', 'Professional appearance and conduct in the workplace',
   array[
    'على جميع الموظفين الالتزام بالمظهر اللائق وإبراز بطاقة العمل أثناء الدوام الرسمي.',
    'على رؤساء الأقسام متابعة تنفيذ هذا التعميم وتوجيه التنبيه الشفهي عند أول مخالفة.',
    'يُعمل بهذا التعميم من تاريخ صدوره.'], array[
    'All employees are to maintain a suitable appearance and display their work card during official hours.',
    'Heads of section follow up on this circular and give a verbal warning for a first violation.',
    'This circular applies from its date of issue.'],
   null, null),
  (12, 'circular', '52', 2023, 'in_force', '2023-01-17', 'CS-C/052/23', 'pay', array['accountant']::text[], array[2]::bigint[],
   'مواعيد إقفال كشوف الرواتب الشهرية', 'Closing dates for monthly payroll records',
   array[
    'تقفل كشوف الرواتب في اليوم الخامس عشر من كل شهر، وأي تعديل بعده يدرج في كشف الشهر التالي.',
    'يتعين على المحاسب مطابقة البدلات مع القرارات المعتمدة قبل الإقفال.',
    'ترفق المستندات المؤيدة لكل تعديل بصيغة إلكترونية.'], array[
    'Payroll records close on the fifteenth of each month. Any later change is entered in the next month''s record.',
    'The accountant shall match allowances against approved decisions prior to closing.',
    'Supporting documents for each change are attached electronically.'],
   null, null),
  (13, 'circular', '277', 2024, 'in_force', '2024-11-06', 'CS-C/277/24', 'attendance', '{}', array[1]::bigint[],
   'ساعات العمل خلال فترة الصيف', 'Working hours during the summer period',
   array[
    'تكون ساعات العمل الرسمية خلال شهري يوليو وأغسطس من السابعة صباحاً حتى الواحدة ظهراً.',
    'تستثنى من ذلك أقسام خدمة المراجعين، وتحدد كل جهة دوامها بناءً على ما تقتضيه مصلحة العمل.'], array[
    'Official working hours in July and August run from seven in the morning until one in the afternoon.',
    'Public service counters are excluded. Each body sets their hours where the interest of work requires it.'],
   null, null),
  (14, 'circular', '88', 2025, 'in_force', '2025-02-24', 'CS-C/088/25', 'digital', array['systems-analyst', 'training-officer']::text[], array[9, 4]::bigint[],
   'التدريب على حماية البيانات والأنظمة الإلكترونية', 'Training on data protection and electronic systems',
   array[
    'على كل جهة تنفيذ دورة قصيرة في حماية البيانات لجميع مستخدمي الأنظمة الإلكترونية.',
    'يتولى مسؤول التدريب تسجيل الحضور، ويتولى محلل النظم إعداد المحتوى الفني.',
    'تحتسب الدورة ضمن ساعات التدريب السنوية المنصوص عليها في القرار رقم 159 لسنة 2024.'], array[
    'Each body is to run a short data protection course for all users of electronic systems.',
    'The training officer records attendance and the systems analyst prepares the technical content.',
    'The course counts towards the yearly training hours set out in Decision No. 159 of 2024.'],
   null, null);

select setval(pg_get_serial_sequence('public.documents', 'id'), (select max(id) from public.documents));
