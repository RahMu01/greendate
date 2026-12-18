// CSE Faculty list Fall 2026 + Non-CSE course coordinators, from the official
// department spreadsheet supplied by the owner (21 Sep 2026). Personal mobile
// numbers from the sheet are intentionally NOT published; official
// @green.edu.bd emails only.
export type DirectoryPerson = { name: string; designation: string; code: string; room: string; desk: string; emails: string[] }
export type CourseCoordinator = { course: string; title: string; coordinator: string; email: string }
export const CSE_DIRECTORY: DirectoryPerson[] = [
 {
  "name": "Mr. Syed Ahsanul Kabir",
  "designation": "Associate Professor & Chairperson (Acting)",
  "code": "SAK",
  "room": "F-121",
  "desk": "N/A",
  "emails": [
   "chairman@cse.green.edu.bd",
   "kabir@cse.green.edu.bd"
  ]
 },
 {
  "name": "Prof. Dr. Mohammad Shorif Uddin",
  "designation": "Professor, CSE",
  "code": "MMSU",
  "room": "A-401",
  "desk": "N/A",
  "emails": [
   "vc@green.edu.bd"
  ]
 },
 {
  "name": "Dr. Umme Ruman",
  "designation": "Assistant Professor (Mathematics) & Director CRITS",
  "code": "UR",
  "room": "F-103",
  "desk": "N/A",
  "emails": [
   "ruman@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Shamima Akter",
  "designation": "Assistant Professor & Asst. Proctor, GUB",
  "code": "MSA",
  "room": "A-403",
  "desk": "13",
  "emails": [
   "shamima_akter@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Solaiman Mia",
  "designation": "Assistant Professor",
  "code": "MSM",
  "room": "F-106",
  "desk": "N/A",
  "emails": [
   "solaiman@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Shamima Islam",
  "designation": "Assistant Professor & PC (Mathematics)",
  "code": "SI",
  "room": "A-403",
  "desk": "15",
  "emails": [
   "shamima@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Farhana Akter Sunny",
  "designation": "Assistant Professor",
  "code": "FAS",
  "room": "A-403",
  "desk": "9",
  "emails": [
   "farhana@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Md. Monirul Islam",
  "designation": "Assistant Professor (Mathematics) and Assistant Proctor",
  "code": "MMI",
  "room": "A-510",
  "desk": "10",
  "emails": [
   "monirul@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Md. Robiul Islam",
  "designation": "Assistant Professor (Mathematics)",
  "code": "RI",
  "room": "A-403",
  "desk": "15",
  "emails": [
   "robiul@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Humayan Kabir Rana",
  "designation": "Assistant Professor",
  "code": "HKR",
  "room": "A-510",
  "desk": "7",
  "emails": [
   "humayan@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Babe Sultana",
  "designation": "Assistant Professor",
  "code": "MBS",
  "room": "A-510",
  "desk": "22",
  "emails": [
   "babe@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Tanpia Tasnim",
  "designation": "Assistant Professor & PC",
  "code": "TT",
  "room": "F-135",
  "desk": "N/A",
  "emails": [
   "tanpia@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Parvez Hossain",
  "designation": "Assistant Professor & PC(D)",
  "code": "PH",
  "room": "F-136",
  "desk": "N/A",
  "emails": [
   "parvez@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Riad Hassan",
  "designation": "Assistant Professor",
  "code": "RH",
  "room": "A-510",
  "desk": "4",
  "emails": [
   "riad@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Sharmin Alam",
  "designation": "Sr. Lecturer (Mathematics)",
  "code": "SAM",
  "room": "A-403",
  "desk": "11",
  "emails": [
   "sharmin@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Samiha Islam Tanni",
  "designation": "Lecturer (Mathematics)",
  "code": "SIT",
  "room": "A-403",
  "desk": "12",
  "emails": [
   "samiha@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Umme Habiba",
  "designation": "Lecturer",
  "code": "UH",
  "room": "A-510",
  "desk": "14",
  "emails": [
   "umme@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Rokeya Khatun",
  "designation": "Lecturer",
  "code": "RK",
  "room": "A-510",
  "desk": "11",
  "emails": [
   "rokeya@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Fatema Tuj Johora",
  "designation": "Lecturer & PC(D)",
  "code": "FTJ",
  "room": "A-510",
  "desk": "13",
  "emails": [
   "fatema@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Atikuzzaman",
  "designation": "Lecturer",
  "code": "AZ",
  "room": "A-510",
  "desk": "8",
  "emails": [
   "atik@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Mozdaher Abdul Quader",
  "designation": "Lecturer",
  "code": "MMQ",
  "room": "A-510",
  "desk": "12",
  "emails": [
   "quader@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Md. Rajibul Palas",
  "designation": "Lecturer",
  "code": "RP",
  "room": "A-608",
  "desk": "8",
  "emails": [
   "rajibul@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Jarin Tasnim Tonvi",
  "designation": "Lecturer",
  "code": "JTT",
  "room": "A-608",
  "desk": "17",
  "emails": [
   "jarin@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Mahbubur Rahman",
  "designation": "Lecturer & PC(D)",
  "code": "MRA",
  "room": "A-510",
  "desk": "25",
  "emails": [
   "mahbubur@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Sagufta Sabah Nakshi",
  "designation": "Lecturer",
  "code": "SSN",
  "room": "A-608",
  "desk": "18",
  "emails": [
   "sagufta@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Abida Sultana",
  "designation": "Lecturer",
  "code": "MAS",
  "room": "A-608",
  "desk": "9",
  "emails": [
   "abida@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Montaser Abdul Quader",
  "designation": "Lecturer",
  "code": "MAQ",
  "room": "A-510",
  "desk": "19",
  "emails": [
   "montaser@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Zahidul Hasan",
  "designation": "Lecturer",
  "code": "ZH",
  "room": "A-608",
  "desk": "24",
  "emails": [
   "zahidul_hasan@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Shoab Alam",
  "designation": "Lecturer",
  "code": "SHA",
  "room": "A-510",
  "desk": "6",
  "emails": [
   "shoab@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Sabbir Hosen Mamun",
  "designation": "Lecturer",
  "code": "SHM",
  "room": "A-510",
  "desk": "5",
  "emails": [
   "mamun@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Sharifur Rahman",
  "designation": "Lecturer",
  "code": "SR",
  "room": "A-608",
  "desk": "28",
  "emails": [
   "sharifur@cse.green.edu.bd"
  ]
 },
 {
  "name": "Md. Ataullha",
  "designation": "Lecturer & Deputy Moderator, GUBCPC",
  "code": "MAA",
  "room": "A-608",
  "desk": "15",
  "emails": [
   "ataullha@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Jannathul Maowa Hasi",
  "designation": "Lecturer",
  "code": "JMH",
  "room": "A-608",
  "desk": "22",
  "emails": [
   "hasi@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Samia Rahman",
  "designation": "Lecturer",
  "code": "MSR",
  "room": "A-608",
  "desk": "23",
  "emails": [
   "samia@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Mayeesha Farjana",
  "designation": "Lecturer",
  "code": "MF",
  "room": "A-608",
  "desk": "20",
  "emails": [
   "farjana@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Ayan Sarkar",
  "designation": "Lecturer",
  "code": "AS",
  "room": "A-510",
  "desk": "16",
  "emails": [
   "ayan@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Abdullah Al Farhad",
  "designation": "Lecturer",
  "code": "AIF",
  "room": "A-608",
  "desk": "26",
  "emails": [
   "farhad@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Sanjida Akter",
  "designation": "Lecturer",
  "code": "SNA",
  "room": "A-510",
  "desk": "17",
  "emails": [
   "sanjida_akter@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Md Nasiat Hasan Fahim",
  "designation": "Lecturer",
  "code": "NHF",
  "room": "A-608",
  "desk": "15",
  "emails": [
   "nasiat@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Sanjida Hassan (C)",
  "designation": "Lecturer (Mathematics)",
  "code": "MSH",
  "room": "A-510",
  "desk": "18",
  "emails": [
   "sanjida@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Mahdi Hassan (C)",
  "designation": "Lecturer (Mathematics)",
  "code": "MH",
  "room": "A-510",
  "desk": "23",
  "emails": [
   "mahdihassan@cse.green.edu.bd"
  ]
 },
 {
  "name": "Ms. Suraiya Akhter",
  "designation": "Department Coordination Officer",
  "code": "",
  "room": "F-138",
  "desk": "1",
  "emails": [
   "suraiya.jo.cse@green.edu.bd"
  ]
 },
 {
  "name": "Ms. Meherun Nesa Enta",
  "designation": "Intern",
  "code": "",
  "room": "F-138",
  "desk": "2",
  "emails": [
   "intern.do@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Alamgir Hossen",
  "designation": "Assistant Technical Officer",
  "code": "",
  "room": "",
  "desk": "",
  "emails": [
   "alamgir.labs@green.edu.bd"
  ]
 },
 {
  "name": "Md. Mosharof Hosen",
  "designation": "Assistant Technical Officer",
  "code": "",
  "room": "",
  "desk": "",
  "emails": [
   "mosharof.labs@green.edu.bd"
  ]
 },
 {
  "name": "Mr. Shakil Ahmed",
  "designation": "Assistant Technical Officer",
  "code": "",
  "room": "",
  "desk": "",
  "emails": [
   "shakil.labs@cse.green.edu.bd"
  ]
 },
 {
  "name": "Mr. Sajib Mia",
  "designation": "Lab Technician",
  "code": "",
  "room": "",
  "desk": "",
  "emails": [
   "sajib.labs@green.edu.bd"
  ]
 }
]
export const COURSE_COORDINATORS: CourseCoordinator[] = [
 {
  "course": "GED 103",
  "title": "Functional Bengali",
  "coordinator": "Tamal Nag",
  "email": "tamal.gulc@green.edu.bd"
 },
 {
  "course": "GED 201",
  "title": "Financial and Managerial Accounting",
  "coordinator": "Umma Salma",
  "email": "salma@bus.green.edu.bd"
 },
 {
  "course": "GED 301",
  "title": "History of Emergence of Bangladesh",
  "coordinator": "Tabassum Aktar",
  "email": "tabassum.gulc@green.edu.bd"
 },
 {
  "course": "GED 403",
  "title": "Industrial and Operational Management",
  "coordinator": "Shadman Shariar",
  "email": "shadman.clcs@green.edu.bd"
 },
 {
  "course": "GED 407",
  "title": "Professional Ethics and Environmental Protection",
  "coordinator": "ASM Kamrul Islam",
  "email": "kamrul.cetl@green.edu.bd"
 },
 {
  "course": "ESP 009",
  "title": "Academic English",
  "coordinator": "Shahanaz Parvin",
  "email": "shahanaz.clcs@green.edu.bd"
 },
 {
  "course": "ESP 101",
  "title": "Academic English I",
  "coordinator": "Afsana Irin Orin",
  "email": "irin.clcs@green.edu.bd"
 },
 {
  "course": "ESP 401",
  "title": "Professional English",
  "coordinator": "Farzana Abida Prova",
  "email": "farzana.clcs@green.edu.bd"
 },
 {
  "course": "CHE 101",
  "title": "Chemistry",
  "coordinator": "Nusrat Jahan Moushumi",
  "email": "nusrat@tex.green.edu.bd"
 },
 {
  "course": "CHE 102",
  "title": "Chemistry Lab",
  "coordinator": "Nusrat Jahan Moushumi",
  "email": "nusrat@tex.green.edu.bd"
 },
 {
  "course": "PHY 101",
  "title": "Physics I",
  "coordinator": "Umme Habiba",
  "email": "habiba@eee.green.edu.bd"
 },
 {
  "course": "PHY 103",
  "title": "Physics II",
  "coordinator": "Meherun Nesa",
  "email": "meherun@eee.green.edu.bd"
 },
 {
  "course": "PHY 104",
  "title": "Physics Lab",
  "coordinator": "Monjila Afrin Dorothi",
  "email": "afrin@eee.green.edu.bd"
 },
 {
  "course": "EEE 201",
  "title": "Electrical Devices, Circuits and Pulse Techniques",
  "coordinator": "Md. Naiemur Rahman",
  "email": "naiemur@eee.green.edu.bd"
 },
 {
  "course": "EEE 202",
  "title": "Electrical Devices, Circuits and Pulse Techniques Lab",
  "coordinator": "Md. Naiemur Rahman",
  "email": "naiemur@eee.green.edu.bd"
 },
 {
  "course": "EEE 205",
  "title": "Electrical Drives and Instrumentations",
  "coordinator": "Mr.Md. Ashaduzzaman Niloy",
  "email": "niloy@eee.green.edu.bd"
 }
]
