// Official GUB Academic Calendar 2027 (Except Law Department)
// Source: https://admin.green.edu.bd/storage/files/registrar/academic-calendar-2027-except-law-department-1797328899.pdf
export type CalCategory = 'class' | 'exam' | 'payment' | 'registration' | 'holiday' | 'study' | 'result' | 'event'
export type CalEvent = { semester: string; start: string; end: string; title: string; category: CalCategory }
export const SEMESTERS = ['Spring 2027', 'Summer 2027', 'Fall 2027'] as const
export const CALENDAR_SOURCE = 'https://admin.green.edu.bd/storage/files/registrar/academic-calendar-2027-except-law-department-1797328899.pdf'
export const CAL_EVENTS: CalEvent[] = [
 {
  "semester": "Spring 2027",
  "start": "2027-01-13",
  "end": "2027-01-13",
  "title": "Last Date of Payment for Course Registration",
  "category": "payment"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-16",
  "end": "2027-01-18",
  "title": "Course Registration",
  "category": "registration"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-19",
  "end": "2027-01-19",
  "title": "Commencement of Classes of Old Batches",
  "category": "class"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-19",
  "end": "2027-01-25",
  "title": "Course Advising and Registration with Late Fees",
  "category": "registration"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-25",
  "end": "2027-01-25",
  "title": "Fresher's Orientation (tentative)",
  "category": "event"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-26",
  "end": "2027-01-26",
  "title": "Commencement of Classes of New Batches",
  "category": "class"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-01-26",
  "end": "2027-01-31",
  "title": "Semester Drop/Course Add/Replacement with 100% Refund",
  "category": "registration"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-02-01",
  "end": "2027-02-07",
  "title": "Semester Drop/Course Add/Replacement with 50% Refund",
  "category": "registration"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-02-15",
  "end": "2027-02-15",
  "title": "Academic Excellence Award (VC's and Dean's Certificate)",
  "category": "event"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-01",
  "end": "2027-03-01",
  "title": "Last Day of Payment before Mid-term Exam",
  "category": "payment"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-03",
  "end": "2027-03-03",
  "title": "Last Class before Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-05",
  "end": "2027-03-12",
  "title": "Holidays: Jum'atul Wida, Shab-e-Qadr & Eid-ul-Fitr",
  "category": "holiday"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-13",
  "end": "2027-03-15",
  "title": "Study Day",
  "category": "study"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-16",
  "end": "2027-03-24",
  "title": "Mid-term Exam",
  "category": "exam"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-27",
  "end": "2027-03-27",
  "title": "Commencement of Classes after Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-03-29",
  "end": "2027-03-31",
  "title": "Application for Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-06",
  "end": "2027-04-11",
  "title": "Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-12",
  "end": "2027-04-16",
  "title": "Exams suspended: Biju Festival",
  "category": "holiday"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-17",
  "end": "2027-04-23",
  "title": "Pre-registration for Summer 2027 Semester",
  "category": "registration"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-17",
  "end": "2027-04-23",
  "title": "Teachers' Evaluation by the Students",
  "category": "event"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-19",
  "end": "2027-04-19",
  "title": "Open Forum with the Students / Meet the Vice Chancellor (tentative)",
  "category": "event"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-21",
  "end": "2027-04-21",
  "title": "Last Date of Payment before Final Exam",
  "category": "payment"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-28",
  "end": "2027-04-28",
  "title": "Last Class before Final Exam",
  "category": "class"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-04-29",
  "end": "2027-05-01",
  "title": "Study Days",
  "category": "study"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-05-02",
  "end": "2027-05-10",
  "title": "Final Exam",
  "category": "exam"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-05-15",
  "end": "2027-05-20",
  "title": "Holidays for Eid-ul-Adha",
  "category": "holiday"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-05-24",
  "end": "2027-05-24",
  "title": "Last Date of Grade Submission",
  "category": "result"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-05-25",
  "end": "2027-05-25",
  "title": "Publication of Final Results",
  "category": "result"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-05-26",
  "end": "2027-05-27",
  "title": "Semester Break",
  "category": "holiday"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-06-12",
  "end": "2027-06-14",
  "title": "Application for Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 },
 {
  "semester": "Spring 2027",
  "start": "2027-06-22",
  "end": "2027-06-27",
  "title": "Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-05-29",
  "end": "2027-05-29",
  "title": "Last Date of Payment for Course Registration",
  "category": "payment"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-05-30",
  "end": "2027-06-01",
  "title": "Course Registration",
  "category": "registration"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-02",
  "end": "2027-06-02",
  "title": "Fresher's Orientation (tentative)",
  "category": "event"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-04",
  "end": "2027-06-04",
  "title": "Commencement of Classes",
  "category": "class"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-05",
  "end": "2027-06-09",
  "title": "Course Registration with Late Fees",
  "category": "registration"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-11",
  "end": "2027-06-18",
  "title": "Semester Drop/Course Add/Replacement with 100% Refund",
  "category": "registration"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-19",
  "end": "2027-06-25",
  "title": "Semester Drop/Course Add/Replacement with 50% Refund",
  "category": "registration"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-06-28",
  "end": "2027-06-28",
  "title": "Academic Excellence Award (VC's and Dean's Certificate)",
  "category": "event"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-13",
  "end": "2027-07-13",
  "title": "Last Day of Payment before Mid-term Exam",
  "category": "payment"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-14",
  "end": "2027-07-14",
  "title": "Last Class before Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-15",
  "end": "2027-07-15",
  "title": "Study Break",
  "category": "study"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-16",
  "end": "2027-07-24",
  "title": "Mid-term Exam",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-25",
  "end": "2027-07-25",
  "title": "Commencement of Classes after Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-07-26",
  "end": "2027-07-31",
  "title": "Application for Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-08-07",
  "end": "2027-08-10",
  "title": "Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-08-16",
  "end": "2027-08-16",
  "title": "Open Forum with the Students / Meet the Vice Chancellor (tentative)",
  "category": "event"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-08-23",
  "end": "2027-08-29",
  "title": "Pre-registration for Fall 2027 Semester",
  "category": "registration"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-08-23",
  "end": "2027-08-29",
  "title": "Teachers' Evaluation by the Students",
  "category": "event"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-08-31",
  "end": "2027-08-31",
  "title": "Last Date of Payment before Final Exam",
  "category": "payment"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-09-04",
  "end": "2027-09-04",
  "title": "Last Class before Final Exam",
  "category": "class"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-09-05",
  "end": "2027-09-05",
  "title": "Study Days",
  "category": "study"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-09-06",
  "end": "2027-09-14",
  "title": "Final Exam",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-09-18",
  "end": "2027-09-18",
  "title": "Last Date of Grade Submission",
  "category": "result"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-09-19",
  "end": "2027-09-19",
  "title": "Publication of Final Results",
  "category": "result"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-10-02",
  "end": "2027-10-06",
  "title": "Application for Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 },
 {
  "semester": "Summer 2027",
  "start": "2027-10-12",
  "end": "2027-10-18",
  "title": "Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-09-22",
  "end": "2027-09-22",
  "title": "Last Date of Payment for Course Registration",
  "category": "payment"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-09-25",
  "end": "2027-09-27",
  "title": "Course Registration",
  "category": "registration"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-09-28",
  "end": "2027-09-28",
  "title": "Fresher's Orientation (tentative)",
  "category": "event"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-09-29",
  "end": "2027-09-29",
  "title": "Commencement of Classes",
  "category": "class"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-09-29",
  "end": "2027-10-05",
  "title": "Course Registration with Late Fees",
  "category": "registration"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-10-05",
  "end": "2027-10-10",
  "title": "Exams suspended: Durga Puja",
  "category": "holiday"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-10-06",
  "end": "2027-10-12",
  "title": "Semester Drop/Course Add/Replacement with 100% Refund",
  "category": "registration"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-10-13",
  "end": "2027-10-19",
  "title": "Semester Drop/Course Add/Replacement with 50% Refund",
  "category": "registration"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-10-25",
  "end": "2027-10-25",
  "title": "Academic Excellence Award (VC's and Dean's Certificate)",
  "category": "event"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-08",
  "end": "2027-11-08",
  "title": "Payment before Mid-term",
  "category": "payment"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-09",
  "end": "2027-11-09",
  "title": "Last Class before Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-10",
  "end": "2027-11-11",
  "title": "Study Break",
  "category": "study"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-12",
  "end": "2027-11-20",
  "title": "Mid-term Exam",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-21",
  "end": "2027-11-21",
  "title": "Commencement of Classes after Mid-term Exam",
  "category": "class"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-22",
  "end": "2027-11-28",
  "title": "Application for Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-11-29",
  "end": "2027-11-29",
  "title": "Open Forum with the Students / Meet the Vice Chancellor (tentative)",
  "category": "event"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-12-06",
  "end": "2027-12-11",
  "title": "Make-Up/Overlap/Improvement Mid-term Exam (tentative)",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-12-18",
  "end": "2027-12-24",
  "title": "Pre-registration for Spring 2028 Semester",
  "category": "registration"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-12-18",
  "end": "2027-12-24",
  "title": "Teachers' Evaluation by the Students",
  "category": "event"
 },
 {
  "semester": "Fall 2027",
  "start": "2027-12-27",
  "end": "2027-12-27",
  "title": "Last Date of Payment before Final Exam",
  "category": "payment"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-01",
  "end": "2028-01-01",
  "title": "Last Class before Final Exam",
  "category": "class"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-02",
  "end": "2028-01-02",
  "title": "Study Days",
  "category": "study"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-03",
  "end": "2028-01-11",
  "title": "Final Exam",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-15",
  "end": "2028-01-15",
  "title": "Last Date of Grade Submission",
  "category": "result"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-16",
  "end": "2028-01-16",
  "title": "Publication of Final Results",
  "category": "result"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-17",
  "end": "2028-01-18",
  "title": "Semester Break",
  "category": "holiday"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-01-26",
  "end": "2028-01-31",
  "title": "Application for Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 },
 {
  "semester": "Fall 2027",
  "start": "2028-02-07",
  "end": "2028-02-12",
  "title": "Make-Up/Overlap Exam (Final) (tentative)",
  "category": "exam"
 }
]
export const HOLIDAYS_2027 = [
 {
  "start": "2027-01-24",
  "end": "2027-01-24",
  "title": "Shab-e-Barat*"
 },
 {
  "start": "2027-02-21",
  "end": "2027-02-21",
  "title": "International Mother Language Day & Shaheed Dibash***"
 },
 {
  "start": "2027-03-05",
  "end": "2027-03-05",
  "title": "Jum'atul Wida*"
 },
 {
  "start": "2027-03-07",
  "end": "2027-03-07",
  "title": "Shab-e-Qadr*"
 },
 {
  "start": "2027-03-08",
  "end": "2027-03-12",
  "title": "Eid-ul-Fitr*"
 },
 {
  "start": "2027-03-26",
  "end": "2027-03-26",
  "title": "Independence Day***"
 },
 {
  "start": "2027-04-14",
  "end": "2027-04-14",
  "title": "Bangla New Year (Pohela Boishakh)***"
 },
 {
  "start": "2027-05-01",
  "end": "2027-05-01",
  "title": "May Day"
 },
 {
  "start": "2027-05-15",
  "end": "2027-05-20",
  "title": "Eid-ul-Adha*"
 },
 {
  "start": "2027-05-20",
  "end": "2027-05-20",
  "title": "Buddha Purnima"
 },
 {
  "start": "2027-06-16",
  "end": "2027-06-16",
  "title": "Ashura*"
 },
 {
  "start": "2027-08-05",
  "end": "2027-08-05",
  "title": "July Mass Uprising Day***"
 },
 {
  "start": "2027-08-15",
  "end": "2027-08-15",
  "title": "Eid-e-Miladunnabi*"
 },
 {
  "start": "2027-08-25",
  "end": "2027-08-25",
  "title": "Janmashtami"
 },
 {
  "start": "2027-10-09",
  "end": "2027-10-10",
  "title": "Durga Puja (Nabami and Bijoya Dashami)"
 },
 {
  "start": "2027-11-07",
  "end": "2027-11-07",
  "title": "National Revolution and Solidarity Day***"
 },
 {
  "start": "2027-12-16",
  "end": "2027-12-16",
  "title": "Victory Day***"
 },
 {
  "start": "2027-12-25",
  "end": "2027-12-25",
  "title": "Christmas Day"
 }
]
