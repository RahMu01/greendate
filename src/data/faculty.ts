// GUB faculty directory — official department "Meet Our Faculties" pages
// (same verified dataset as BhaiyaHelp, collected 2026-12-09). No invented names.
export type Faculty = { key: string; name: string; title: string; dept: string }
export const DEPARTMENTS = ['CSE','EEE','Textile','SWE','Business','English','Sociology','JMC','Law'] as const
export const FACULTY: Faculty[] = [
 {
  "key": "cse-mr-syed-ahsanul-kabir",
  "name": "Mr. Syed Ahsanul Kabir",
  "title": "Chairperson",
  "dept": "CSE"
 },
 {
  "key": "cse-prof-dr-mohammad-shorif-uddin",
  "name": "Prof. Dr. Mohammad Shorif Uddin",
  "title": "Professor & Vice-Chancellor",
  "dept": "CSE"
 },
 {
  "key": "cse-prof-dr-md-saiful-azad",
  "name": "Prof. Dr. Md. Saiful Azad",
  "title": "Professor & Dean, Faculty of Science and Engineering",
  "dept": "CSE"
 },
 {
  "key": "cse-prof-dr-md-abdur-razzaque",
  "name": "Prof. Dr. Md. Abdur Razzaque",
  "title": "Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-prof-dr-md-zahidul-islam",
  "name": "Prof. Dr. Md. Zahidul Islam",
  "title": "Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-professor-dr-md-ahsan-habib",
  "name": "Professor Dr. Md. Ahsan Habib",
  "title": "Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-dr-muhammad-abul-hasan",
  "name": "Dr. Muhammad Abul Hasan",
  "title": "Associate Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-dr-faiz-al-faisal",
  "name": "Dr. Faiz Al Faisal",
  "title": "Associate Professor & Director of IT",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-shamima-islam",
  "name": "Ms. Shamima Islam",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-dr-umme-ruman",
  "name": "Dr. Umme Ruman",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-humayan-kabir-rana",
  "name": "Mr. Humayan Kabir Rana",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-farhana-akter-sunny",
  "name": "Ms. Farhana Akter Sunny",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-monirul-islam",
  "name": "Mr. Md. Monirul Islam",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-robiul-islam",
  "name": "Mr. Md. Robiul Islam",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-babe-sultana",
  "name": "Ms. Babe Sultana",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-tanpia-tasnim",
  "name": "Ms. Tanpia Tasnim",
  "title": "Assistant Professor & Program Coordinator",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-parvez-hossain",
  "name": "Mr. Md. Parvez Hossain",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-riad-hassan",
  "name": "Mr. Md. Riad Hassan",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-solaiman-mia",
  "name": "Mr. Md. Solaiman Mia",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-shamima-akter",
  "name": "Ms. Shamima Akter",
  "title": "Assistant Professor",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-samiha-islam-tanni",
  "name": "Ms. Samiha Islam Tanni",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-feroza-naznin",
  "name": "Ms. Feroza Naznin",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-umme-habiba",
  "name": "Ms. Umme Habiba",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-montaser-abdul-quader",
  "name": "Mr. Montaser Abdul Quader",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-fatema-akter",
  "name": "Ms. Fatema Akter",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-atikuzzaman",
  "name": "Mr. Md. Atikuzzaman",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-sabbir-hosen-mamun",
  "name": "Mr. Md. Sabbir Hosen Mamun",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-shoab-alam",
  "name": "Mr. Md. Shoab Alam",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-ataullha",
  "name": "Mr. Md. Ataullha",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-jannathul-moawa-hasi",
  "name": "Ms. Jannathul Moawa Hasi",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-mayeesha-farjana",
  "name": "Ms. Mayeesha Farjana",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-samia-rahman",
  "name": "Ms. Samia Rahman",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-ayan-sarkar",
  "name": "Mr. Ayan Sarkar",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-mahdi-hassan",
  "name": "Mr. Mahdi Hassan",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-mr-md-nasiat-hasan-fahim",
  "name": "Mr. Md. Nasiat Hasan Fahim",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "cse-ms-sanjida-akter",
  "name": "Ms. Sanjida Akter",
  "title": "Lecturer",
  "dept": "CSE"
 },
 {
  "key": "eee-dr-md-hasan-maruf",
  "name": "Dr. Md. Hasan Maruf",
  "title": "Chairperson",
  "dept": "EEE"
 },
 {
  "key": "eee-prof-dr-md-fayzur-rahman",
  "name": "Prof. Dr. Md. Fayzur Rahman",
  "title": "Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-prof-dr-khawza-iftekhar-uddin-ahmed",
  "name": "Prof.Dr. Khawza Iftekhar Uddin Ahmed",
  "title": "Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-prof-dr-md-quamrul-ahsan",
  "name": "Prof. Dr. Md. Quamrul Ahsan",
  "title": "Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-dr-md-ahsanul-alam",
  "name": "Dr. Md. Ahsanul Alam",
  "title": "Associate Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-dr-mohammed-nazmus-shakib",
  "name": "Dr. Mohammed Nazmus Shakib",
  "title": "Associate Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-shahriar-mahmud-kabir",
  "name": "Mr. Shahriar Mahmud Kabir",
  "title": "Assistant Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-ms-meherun-nesa",
  "name": "Ms. Meherun Nesa",
  "title": "Assistant Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-sourav-barua",
  "name": "Mr. Sourav Barua",
  "title": "Assistant Professor",
  "dept": "EEE"
 },
 {
  "key": "eee-dr-jannatul-ferdousy",
  "name": "Dr. Jannatul Ferdousy",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-ms-lusain-nima",
  "name": "Ms. Lusain Nima",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-ms-umma-syda-akther",
  "name": "Ms. Umma Syda Akther",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-md-naiemur-rahman",
  "name": "Mr. Md. Naiemur Rahman",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-ms-shahela-akter",
  "name": "Ms. Shahela Akter",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-istiac-ahmed",
  "name": "Mr. Istiac Ahmed",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-md-atiqul-islam",
  "name": "Mr. Md. Atiqul Islam",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-ms-monjila-afrin-dorothi",
  "name": "Ms. Monjila Afrin Dorothi",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-syed-mahmudul-hasan-mehedi",
  "name": "Mr. Syed Mahmudul Hasan Mehedi",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mst-umme-habiba",
  "name": "Mst Umme Habiba",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-akm-shahabuddin",
  "name": "Mr. AKM Shahabuddin",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-ridwan-abrar",
  "name": "Mr. Ridwan Abrar",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-satirtha-paul-shyam",
  "name": "Mr. Satirtha Paul Shyam",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-md-shahnewaz",
  "name": "Mr. Md. Shahnewaz",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-shaharior-anik",
  "name": "Mr. Shaharior Anik",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-md-ashaduzzaman-niloy",
  "name": "Mr. Md. Ashaduzzaman Niloy",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-kamran-ahmmed",
  "name": "Mr. Kamran Ahmmed",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-sourav-chandra-das",
  "name": "Mr. Sourav Chandra Das",
  "title": "Lecturer",
  "dept": "EEE"
 },
 {
  "key": "eee-mr-abdullah-al-oafi-himon",
  "name": "Mr. Abdullah Al Oafi Himon",
  "title": "Lecturer, Lab Courses",
  "dept": "EEE"
 },
 {
  "key": "textile-prof-dr-nitai-chandra-sutradhar",
  "name": "Prof. Dr. Nitai Chandra Sutradhar",
  "title": "Chairperson",
  "dept": "Textile"
 },
 {
  "key": "textile-dr-jagannath-biswas",
  "name": "Dr. Jagannath Biswas",
  "title": "Professor",
  "dept": "Textile"
 },
 {
  "key": "textile-dr-md-shariful-alam",
  "name": "Dr. Md. Shariful Alam",
  "title": "Associate Professor",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-mahbubur-rahman",
  "name": "Mr. Md. Mahbubur Rahman",
  "title": "Assistant Professor",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-suraiya-ireen",
  "name": "Ms. Suraiya Ireen",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-mazharul-helal",
  "name": "Mr. Md. Mazharul Helal",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-mutasim-uddin",
  "name": "Mr. Md. Mutasim Uddin",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-monir-hossan",
  "name": "Mr. Md. Monir Hossan",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-omar-faruque",
  "name": "Mr. Md. Omar Faruque",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-mehnaz-jebin",
  "name": "Ms. Mehnaz Jebin",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-nusrat-jahan-mousumi",
  "name": "Ms. Nusrat Jahan Mousumi",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-faijun-farin",
  "name": "Ms. Faijun Farin",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-mubashwir-moshwan",
  "name": "Mr. Md Mubashwir Moshwan",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-abdullah-al-mubin",
  "name": "Mr. Abdullah Al Mubin",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-mohon-shek",
  "name": "Mr. Md. Mohon Shek",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-mr-md-sherazul-islam",
  "name": "Mr. Md. Sherazul Islam",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-lamia-benthe-walied",
  "name": "Ms. Lamia Benthe Walied",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "textile-ms-umme-sanima-chowdhury",
  "name": "Ms. Umme Sanima Chowdhury",
  "title": "Lecturer",
  "dept": "Textile"
 },
 {
  "key": "swe-dr-md-mostafijur-rahman",
  "name": "Dr. Md. Mostafijur Rahman",
  "title": "Chairperson",
  "dept": "SWE"
 },
 {
  "key": "swe-mr-syed-ahsanul-kabir",
  "name": "Mr. Syed Ahsanul Kabir",
  "title": "Chairperson",
  "dept": "SWE"
 },
 {
  "key": "swe-mr-abrar-hasan",
  "name": "Mr. Abrar Hasan",
  "title": "Lecturer",
  "dept": "SWE"
 },
 {
  "key": "swe-mr-k-m-tahlil-mahfuz-faruk",
  "name": "Mr. K.M. Tahlil Mahfuz Faruk",
  "title": "Lecturer",
  "dept": "SWE"
 },
 {
  "key": "swe-mr-sian-ashsad",
  "name": "Mr. Sian Ashsad",
  "title": "Lecturer",
  "dept": "SWE"
 },
 {
  "key": "swe-most-sonia-khatun",
  "name": "Most. Sonia Khatun",
  "title": "Lecturer",
  "dept": "SWE"
 },
 {
  "key": "swe-mr-ismatul-islam-pranto",
  "name": "Mr. Ismatul Islam Pranto",
  "title": "Lecturer, Lab Courses",
  "dept": "SWE"
 },
 {
  "key": "business-dr-mohammad-delwar-hussain",
  "name": "Dr. Mohammad Delwar Hussain",
  "title": "Chairperson",
  "dept": "Business"
 },
 {
  "key": "business-prof-dr-mohammed-tareque-aziz",
  "name": "Prof. Dr. Mohammed Tareque Aziz",
  "title": "Professor",
  "dept": "Business"
 },
 {
  "key": "business-prof-dr-minhaz-uddin-ahmed",
  "name": "Prof. Dr. Minhaz Uddin Ahmed",
  "title": "Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-rokeya-binte-shahid",
  "name": "Ms. Rokeya Binte Shahid",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-mr-md-asad-noor",
  "name": "Mr. Md Asad Noor",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-mr-md-fakhrudoza-bari",
  "name": "Mr. Md. Fakhrudoza Bari",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-mr-mohammad-tamzid",
  "name": "Mr. Mohammad Tamzid",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-meherun-nesa",
  "name": "Ms. Meherun Nesa",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-laila-ferdousy",
  "name": "Ms. Laila Ferdousy",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-nusrat-jahan",
  "name": "Ms. Nusrat Jahan",
  "title": "Lecturer",
  "dept": "Business"
 },
 {
  "key": "business-ms-showkat-ara-khanam",
  "name": "Ms. Showkat Ara Khanam",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-umma-salma",
  "name": "Ms. Umma Salma",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-mr-saddam-h-mallik",
  "name": "Mr. Saddam H Mallik",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-dr-md-zahangir-alam",
  "name": "Dr. Md Zahangir Alam",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-rumana-ferdouse",
  "name": "Ms. Rumana Ferdouse",
  "title": "Assistant Professor",
  "dept": "Business"
 },
 {
  "key": "business-ms-lubna-jaman",
  "name": "Ms. Lubna Jaman",
  "title": "Lecturer",
  "dept": "Business"
 },
 {
  "key": "business-mr-mohammad-shihabul-islam",
  "name": "Mr. Mohammad Shihabul Islam",
  "title": "Lecturer",
  "dept": "Business"
 },
 {
  "key": "business-ms-sumaya-binta-junnat",
  "name": "Ms. Sumaya Binta Junnat",
  "title": "Lecturer",
  "dept": "Business"
 },
 {
  "key": "english-dr-md-shamim-mondol",
  "name": "Dr. Md. Shamim Mondol",
  "title": "Chairperson",
  "dept": "English"
 },
 {
  "key": "english-prof-dr-md-shahidullah",
  "name": "Prof. Dr. Md. Shahidullah",
  "title": "Professor",
  "dept": "English"
 },
 {
  "key": "english-dr-md-elham-hossain",
  "name": "Dr. Md. Elham Hossain",
  "title": "Associate Professor",
  "dept": "English"
 },
 {
  "key": "english-dr-serajum-munira",
  "name": "Dr. Serajum Munira",
  "title": "Associate Professor",
  "dept": "English"
 },
 {
  "key": "english-ms-syeda-masnuna-rumi",
  "name": "Ms. Syeda Masnuna Rumi",
  "title": "Assistant Professor",
  "dept": "English"
 },
 {
  "key": "english-ms-aklima-akter",
  "name": "Ms. Aklima Akter",
  "title": "Assistant Professor",
  "dept": "English"
 },
 {
  "key": "english-mr-md-zohorul-islam",
  "name": "Mr. Md. Zohorul Islam",
  "title": "Assistant Professor",
  "dept": "English"
 },
 {
  "key": "english-mr-mohammad-golam-mohiuddin",
  "name": "Mr. Mohammad Golam Mohiuddin",
  "title": "Assistant Professor",
  "dept": "English"
 },
 {
  "key": "english-mr-m-ashiqur-rahman-sourav",
  "name": "Mr. M Ashiqur Rahman Sourav",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-mr-hazzaz-al-abtahee-nijhum",
  "name": "Mr. Hazzaz Al Abtahee Nijhum",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-ms-samsad-sultana",
  "name": "Ms. Samsad Sultana",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-mr-abdullah-bin-bashar",
  "name": "Mr. Abdullah Bin Bashar",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-mr-arafat-shahriar",
  "name": "Mr. Arafat Shahriar",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-ms-raisa-nuzhat",
  "name": "Ms. Raisa Nuzhat",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "english-ms-kashfia-israt",
  "name": "Ms. Kashfia Israt",
  "title": "Lecturer",
  "dept": "English"
 },
 {
  "key": "sociology-prof-dr-abul-hossain",
  "name": "Prof. Dr. Abul Hossain",
  "title": "Chairperson",
  "dept": "Sociology"
 },
 {
  "key": "sociology-riazul-islam-thakur",
  "name": "Riazul Islam Thakur",
  "title": "Associate Professor",
  "dept": "Sociology"
 },
 {
  "key": "sociology-mr-md-samiul-islam",
  "name": "Mr. Md. Samiul Islam",
  "title": "Assistant Professor",
  "dept": "Sociology"
 },
 {
  "key": "sociology-mr-humayun-kabir",
  "name": "Mr. Humayun Kabir",
  "title": "Assistant Professor",
  "dept": "Sociology"
 },
 {
  "key": "sociology-ms-azmera-sultana",
  "name": "Ms. Azmera Sultana",
  "title": "Lecturer",
  "dept": "Sociology"
 },
 {
  "key": "sociology-ms-esfaara-mim",
  "name": "Ms. Esfaara Mim",
  "title": "Lecturer",
  "dept": "Sociology"
 },
 {
  "key": "sociology-mr-md-nasim-uddin",
  "name": "Mr. Md. Nasim Uddin",
  "title": "Lecturer",
  "dept": "Sociology"
 },
 {
  "key": "jmc-dr-habib-mohammad-ali",
  "name": "Dr. Habib Mohammad Ali",
  "title": "Chairperson",
  "dept": "JMC"
 },
 {
  "key": "jmc-dr-md-aliur-rahman",
  "name": "Dr. Md. Aliur Rahman",
  "title": "Associate Professor",
  "dept": "JMC"
 },
 {
  "key": "jmc-mr-mohammad-biyazid-khan",
  "name": "Mr. Mohammad Biyazid Khan",
  "title": "Lecturer",
  "dept": "JMC"
 },
 {
  "key": "jmc-ms-jannatul-ferdous-meem",
  "name": "Ms. Jannatul Ferdous Meem",
  "title": "Lecturer",
  "dept": "JMC"
 },
 {
  "key": "jmc-ms-najmunnahar-urmee",
  "name": "Ms. Najmunnahar Urmee",
  "title": "Lecturer",
  "dept": "JMC"
 },
 {
  "key": "jmc-ms-farzana-yasmin",
  "name": "Ms. Farzana Yasmin",
  "title": "Lecturer",
  "dept": "JMC"
 },
 {
  "key": "law-dr-md-arifuzzaman",
  "name": "Dr. Md. Arifuzzaman",
  "title": "Chairperson",
  "dept": "Law"
 },
 {
  "key": "law-prof-dr-s-m-hassan-talukder",
  "name": "Prof. Dr. S.M. Hassan Talukder",
  "title": "Professor",
  "dept": "Law"
 },
 {
  "key": "law-dr-md-mehedi-hasan",
  "name": "Dr. Md. Mehedi Hasan",
  "title": "Associate Professor",
  "dept": "Law"
 },
 {
  "key": "law-ms-mirza-farzana-iqbal-chowdhury",
  "name": "Ms. Mirza Farzana Iqbal Chowdhury",
  "title": "Assistant Professor",
  "dept": "Law"
 },
 {
  "key": "law-mr-shariful-islam",
  "name": "Mr. Shariful Islam",
  "title": "Assistant Professor",
  "dept": "Law"
 },
 {
  "key": "law-mr-faysal-abdullah",
  "name": "Mr. Faysal Abdullah",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-mr-md-mutasim-billah-khandaker",
  "name": "Mr. Md. Mutasim Billah Khandaker",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-ms-tanusree-devi-asha",
  "name": "Ms. Tanusree Devi Asha",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-ms-mehenaj-binte-amin",
  "name": "Ms. Mehenaj Binte Amin",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-dr-md-lutfur-rahman",
  "name": "Dr. Md. Lutfur Rahman",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-mr-ragib-shahriar-rafi",
  "name": "Mr. Ragib Shahriar Rafi",
  "title": "Lecturer",
  "dept": "Law"
 },
 {
  "key": "law-mr-abdul-awal",
  "name": "Mr. Abdul Awal",
  "title": "Lecturer",
  "dept": "Law"
 }
]
