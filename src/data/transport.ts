// GUB Transport data — Fall Final 2026 (29 Dec 2026 – 7 Jan 2027).
// Source: official GUB Transport Drive folder (Fall Final 2026 schedule PDF).
// Update this file only when a new schedule is published; the page reads from here.
// Privacy: no driver phone numbers, no tracking IDs/passwords, no API keys.
// Live tracking: per-bus share links only
// (8760h, device name/IMEI display off, generated 2026-12-30). No credentials.
export type Zone = 'north' | 'south' | 'shuttle'
export interface BusInfo { plate: string; liveUrl?: string }
export interface Pickup { place: string; time: string }
export interface TransportRoute {
  id: string; zone: Zone; name: string; via: string
  to: string[]; fromGub: string[]; buses: BusInfo[]; pickups: Pickup[]; note: string
}
export const SCHEDULE_LABEL = 'Fall Final 2026 · 29 Dec 2026 – 7 Jan 2027'
export const APP_LINK = 'https://play.google.com/store/apps/details?id=com.jimi.tuqiang.tracksolid.obhaitrac'
export const ROUTES: TransportRoute[] = [
 {
  "id": "01",
  "zone": "north",
  "name": "Shewrapara",
  "via": "via Mirpur 12",
  "to": [
   "7:00 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 11-9191",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85b87c578e8064fb901dc8f2183ca08dbb7c130de64752af43373915d2439bcf981e2e2285cf7c8673d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM BA 11-9053"
   },
   {
    "plate": "DM BA 12-0317"
   }
  ],
  "pickups": [
   {
    "place": "Shewrapara GUB City Info Center",
    "time": "7:00 AM"
   },
   {
    "place": "Mirpur-10 Metro Rail",
    "time": "7:05 AM"
   },
   {
    "place": "Mirpur-12 Ceramic Gate",
    "time": "7:10 AM"
   },
   {
    "place": "Kalshi Jatri Chawni",
    "time": "7:15 AM"
   },
   {
    "place": "ECB Chattor",
    "time": "7:17 AM"
   },
   {
    "place": "Kuril BRTC",
    "time": "7:30 AM"
   }
  ],
  "note": "আরও 3টি rented bus আছে। Enlisted-only DM SA-12-0129: 7:15 AM যাওয়া, 1:45 ও 4:45 PM ফেরা।"
 },
 {
  "id": "02",
  "zone": "north",
  "name": "Shewrapara",
  "via": "via Mohakhali",
  "to": [
   "7:05 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM NA 11-9782"
   },
   {
    "plate": "DM BA 13-0969"
   }
  ],
  "pickups": [
   {
    "place": "Shewrapara City Info Center",
    "time": "7:05 AM"
   },
   {
    "place": "Agargaon Metro Rail",
    "time": "7:07 AM"
   },
   {
    "place": "Mohakhali Amtoli",
    "time": "7:13 AM"
   },
   {
    "place": "Banani",
    "time": "7:15 AM"
   },
   {
    "place": "MES Mor",
    "time": "7:17 AM"
   },
   {
    "place": "Kuril",
    "time": "7:25 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "03_1",
  "zone": "north",
  "name": "Shyamoli",
  "via": "via Majar Road",
  "to": [
   "7:00 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM SA 11-0239"
   }
  ],
  "pickups": [
   {
    "place": "Shyamoli",
    "time": "7:00 AM"
   },
   {
    "place": "Technical Mor",
    "time": "7:05 AM"
   },
   {
    "place": "Gabtoli SP Filling Station",
    "time": "7:10 AM"
   },
   {
    "place": "Prime University Gate",
    "time": "7:15 AM"
   },
   {
    "place": "Mirpur-1 New Market Gate",
    "time": "7:20 AM"
   },
   {
    "place": "Mirpur-2 Stadium Gate 2",
    "time": "7:25 AM"
   },
   {
    "place": "Mirpur-11",
    "time": "7:30 AM"
   },
   {
    "place": "Kalshi",
    "time": "7:45 AM"
   },
   {
    "place": "Kuril",
    "time": "7:55 AM"
   }
  ],
  "note": "Enlisted only।"
 },
 {
  "id": "03_2",
  "zone": "north",
  "name": "Shyamoli",
  "via": "via Technical Mor",
  "to": [
   "7:00 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 15-7652"
   },
   {
    "plate": "DM BA 11-9044"
   }
  ],
  "pickups": [
   {
    "place": "Shyamoli",
    "time": "7:00 AM"
   },
   {
    "place": "Asia Cinema Hall",
    "time": "7:05 AM"
   },
   {
    "place": "Mirpur-1",
    "time": "7:15 AM"
   },
   {
    "place": "Mirpur-2",
    "time": "7:20 AM"
   },
   {
    "place": "Mirpur-11 BISIC",
    "time": "7:25 AM"
   },
   {
    "place": "Kalshi Shagufta House",
    "time": "7:35 AM"
   },
   {
    "place": "Kuril",
    "time": "7:45 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "04_1",
  "zone": "north",
  "name": "Azimpur",
  "via": "via Dhanmondi 27 – Farmgate",
  "to": [
   "7:00 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM JHA 11-1146"
   },
   {
    "plate": "DM BA 11-8578"
   },
   {
    "plate": "DM BA 11-6735"
   }
  ],
  "pickups": [
   {
    "place": "Azimpur",
    "time": "7:00 AM"
   },
   {
    "place": "New Market Gate",
    "time": "7:05 AM"
   },
   {
    "place": "City College Gate",
    "time": "7:07 AM"
   },
   {
    "place": "Dhanmondi 27 Rapa Plaza",
    "time": "7:10 AM"
   },
   {
    "place": "Khamarbari Mor",
    "time": "7:15 AM"
   },
   {
    "place": "Farmgate Kazi Nazrul Ave",
    "time": "7:20 AM"
   },
   {
    "place": "Mohakhali BAF Shaheen College",
    "time": "7:25 AM"
   },
   {
    "place": "Banani Chairman Bari",
    "time": "7:30 AM"
   },
   {
    "place": "Kuril",
    "time": "7:35 AM"
   }
  ],
  "note": "DM JHA 11-1146 enlisted only।"
 },
 {
  "id": "05_1",
  "zone": "north",
  "name": "Motijheel",
  "via": "via Malibagh",
  "to": [
   "6:45 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 15-4884"
   },
   {
    "plate": "DM BA 13-0566"
   }
  ],
  "pickups": [
   {
    "place": "Motijheel Janata Bank",
    "time": "6:45 AM"
   },
   {
    "place": "Kamlapur TT Para",
    "time": "6:50 AM"
   },
   {
    "place": "Basabo Buddha Mondir",
    "time": "6:55 AM"
   },
   {
    "place": "Khilgaon",
    "time": "6:57 AM"
   },
   {
    "place": "Malibag Rail Gate",
    "time": "7:03 AM"
   },
   {
    "place": "Abul Hotel",
    "time": "7:07 AM"
   },
   {
    "place": "Rampura Bridge",
    "time": "7:12 AM"
   },
   {
    "place": "Badda Pran RFL",
    "time": "7:20 AM"
   },
   {
    "place": "Natun Bazar",
    "time": "7:25 AM"
   },
   {
    "place": "Kuril",
    "time": "7:35 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "05_2",
  "zone": "north",
  "name": "Malibagh",
  "via": "via Rampura",
  "to": [
   "7:00 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 15-1244"
   }
  ],
  "pickups": [
   {
    "place": "Malibag Rail Gate",
    "time": "7:00 AM"
   },
   {
    "place": "Abul Hotel",
    "time": "7:05 AM"
   },
   {
    "place": "Rampura Bridge",
    "time": "7:10 AM"
   },
   {
    "place": "Badda",
    "time": "7:20 AM"
   },
   {
    "place": "Natun Bazar",
    "time": "7:25 AM"
   },
   {
    "place": "Kuril",
    "time": "7:35 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "10_1",
  "zone": "north",
  "name": "Gazipur Bypass",
  "via": "via Abdullahpur",
  "to": [
   "6:40 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM SA 11-0734"
   },
   {
    "plate": "DM BA 13-0680"
   },
   {
    "plate": "DM BA 12-0988"
   }
  ],
  "pickups": [
   {
    "place": "Gazipur Bypass",
    "time": "6:40 AM"
   },
   {
    "place": "Abdullahpur Khondoker CNG",
    "time": "7:00 AM"
   },
   {
    "place": "Azompur",
    "time": "7:05 AM"
   },
   {
    "place": "Rajlakshmi",
    "time": "7:10 AM"
   },
   {
    "place": "Airport",
    "time": "7:15 AM"
   },
   {
    "place": "Khilkhet",
    "time": "7:18 AM"
   },
   {
    "place": "Kuril",
    "time": "7:22 AM"
   }
  ],
  "note": "আরেকটি bus Abdullahpur থেকে 7:20 AM ছাড়ে, ফেরা 4:45 PM। Bus bridge-এর উপর দিয়ে যায়।"
 },
 {
  "id": "06_1",
  "zone": "south",
  "name": "Gulistan",
  "via": "via Staff Quarter",
  "to": [
   "6:45 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-15-7715",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd8531d7132e02a49cdc1dc8f2183ca08dbb7c130de64752af430cb0b930d75dab35a531d4cde180740dd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-SA-11-0700",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd8535122b9f2124c61e1dc8f2183ca08dbb7c130de64752af43156552480291cb6b34dbc8167b59c2fcd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Gulistan Golap Shah Mazar",
    "time": "6:45 AM"
   },
   {
    "place": "Tikatuli Rajdhani Super Market",
    "time": "6:55 AM"
   },
   {
    "place": "Doyaganj Mor",
    "time": "6:57 AM"
   },
   {
    "place": "Jonopath Mor",
    "time": "6:59 AM"
   },
   {
    "place": "Jatrabari Circle",
    "time": "7:00 AM"
   },
   {
    "place": "Vangga Press",
    "time": "7:02 AM"
   },
   {
    "place": "Mridhabari",
    "time": "7:03 AM"
   },
   {
    "place": "Konapara",
    "time": "7:10 AM"
   },
   {
    "place": "Staff Quarter",
    "time": "7:12 AM"
   },
   {
    "place": "Tarabo",
    "time": "7:15 AM"
   },
   {
    "place": "Rupshi",
    "time": "7:20 AM"
   },
   {
    "place": "Bhulta BRTC",
    "time": "7:35 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "06_2",
  "zone": "south",
  "name": "Jatrabari",
  "via": "via Staff Quarter",
  "to": [
   "7:05 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [],
  "pickups": [
   {
    "place": "Jatrabari (Nur Community Center)",
    "time": "7:05 AM"
   },
   {
    "place": "Vangga Press",
    "time": "7:07 AM"
   },
   {
    "place": "Mridhabari",
    "time": "7:10 AM"
   },
   {
    "place": "Konapara",
    "time": "7:15 AM"
   },
   {
    "place": "Staff Quarter",
    "time": "7:20 AM"
   },
   {
    "place": "Tarabo",
    "time": "7:25 AM"
   },
   {
    "place": "Rupshi",
    "time": "7:30 AM"
   },
   {
    "place": "Bhulta",
    "time": "7:40 AM"
   }
  ],
  "note": "Rented bus।"
 },
 {
  "id": "07",
  "zone": "south",
  "name": "Shonir Akhra",
  "via": "via Kanchpur",
  "to": [
   "6:50 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-15-1713",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85ca45501e3eaa91d61dc8f2183ca08dbb7c130de64752af43c65a8dba773b7767932913f9f30c31e2d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-13-0374",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd854b86ce278b824bea1dc8f2183ca08dbb7c130de64752af4395ca280b5a6996f242a84204fda2d0a9d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-15-7608",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd8509254dac516570631dc8f2183ca08dbb7c130de64752af435774b5061b4ebbfe50cca7c544ed13a7d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-SA-11-0736",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd859b96acf87e4989bb1dc8f2183ca08dbb7c130de64752af43ce89f1358932d329bad20b7b2d36fb4fd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Shonir Akhra",
    "time": "6:50 AM"
   },
   {
    "place": "Rayerbagh",
    "time": "6:52 AM"
   },
   {
    "place": "Matuail Medical Road",
    "time": "6:55 AM"
   },
   {
    "place": "Sign Board",
    "time": "7:00 AM"
   },
   {
    "place": "CTG Road Dostala foot-over bridge",
    "time": "7:10 AM"
   },
   {
    "place": "Kachpur",
    "time": "7:15 AM"
   },
   {
    "place": "Tarabo",
    "time": "7:20 AM"
   },
   {
    "place": "Rupshi",
    "time": "7:25 AM"
   },
   {
    "place": "Bhulta BRTC",
    "time": "7:50 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "08_1",
  "zone": "south",
  "name": "Chashara",
  "via": "via CTG Road",
  "to": [
   "6:35 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-11-7202",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85054295b3af925dc01dc8f2183ca08dbb7c130de64752af431cf9ddac49b96ed303864d99c43280aad08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Chashara round square",
    "time": "6:35 AM"
   },
   {
    "place": "Nobiganj Ghat",
    "time": "6:40 AM"
   },
   {
    "place": "Chowdhuri Bari",
    "time": "6:45 AM"
   },
   {
    "place": "Adamjee EPZ",
    "time": "6:55 AM"
   },
   {
    "place": "CTG Road Dostala",
    "time": "7:05 AM"
   },
   {
    "place": "Kachpur",
    "time": "7:10 AM"
   },
   {
    "place": "Tarabo",
    "time": "7:20 AM"
   },
   {
    "place": "Rupshi",
    "time": "7:25 AM"
   },
   {
    "place": "Murapara",
    "time": "7:30 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "08_2",
  "zone": "south",
  "name": "Chashara",
  "via": "via Sign Board",
  "to": [
   "6:45 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-SA-11-0735",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85c35d6ea5ed5e6c601dc8f2183ca08dbb7c130de64752af43719f06d9dfde071b932913f9f30c31e2d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-13-1124",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd856be25e31065042251dc8f2183ca08dbb7c130de64752af43b69192d62a25f340b4205695b11297bcd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-15-6494",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd852677df2aaf8b29bc1dc8f2183ca08dbb7c130de64752af43aeb43df60ea9b3d234dbc8167b59c2fcd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-15-0478",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd854bcdaf5b28f5c5091dc8f2183ca08dbb7c130de64752af43ca14cdae6a831ecec8b5334b0e0cf6f2d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Chashara Shohid Minar",
    "time": "6:45 AM"
   },
   {
    "place": "Shibu Market",
    "time": "6:50 AM"
   },
   {
    "place": "Jalkuri",
    "time": "6:55 AM"
   },
   {
    "place": "Bhuighar",
    "time": "6:57 AM"
   },
   {
    "place": "Mamudpar Mor",
    "time": "7:00 AM"
   },
   {
    "place": "Sign Board",
    "time": "7:10 AM"
   },
   {
    "place": "Shanarpar",
    "time": "7:15 AM"
   },
   {
    "place": "CTG Road Dostala",
    "time": "7:20 AM"
   },
   {
    "place": "Kanchpur",
    "time": "7:25 AM"
   },
   {
    "place": "Tarabo",
    "time": "7:35 AM"
   },
   {
    "place": "Rupshi",
    "time": "7:40 AM"
   },
   {
    "place": "Murapara",
    "time": "7:50 AM"
   }
  ],
  "note": "PDF-তে route start 6:50 AM লেখা, প্রথম pickup 6:45 AM — আগেই পৌঁছাও।"
 },
 {
  "id": "09_1",
  "zone": "south",
  "name": "Narsingdi (Velanagar)",
  "via": "via Bhulta",
  "to": [
   "7:00 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-11-3868",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85d0a1e14d49c35cb61dc8f2183ca08dbb7c130de64752af4313ebc8d444082c9d9c63612aadcf52e0d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-11-4200",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85815faaa550f51aae1dc8f2183ca08dbb7c130de64752af43648f819e3525826e4d01a01c59c27c47d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-12-0410",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd856da896c6973e2bb71dc8f2183ca08dbb7c130de64752af432daf52e288cc57fef0bd44f0a0137da0d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "BA-11-0036",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd85f746cd007062ca351dc8f2183ca08dbb7c130de64752af432b21a969d7bd9fe3eb148d347f9c6d9cd08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-14-4215",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd857bda7405faada0e31dc8f2183ca08dbb7c130de64752af4390fc15a6cd09d40dbd9c83f01241e458d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-SA-11-0699",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd850670a548534a47001dc8f2183ca08dbb7c130de64752af4376f29586ffdd06b5c9065fd126a83f6ed08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Velanagar",
    "time": "7:00 AM"
   },
   {
    "place": "Shahe Protap",
    "time": "7:10 AM"
   },
   {
    "place": "Pachdhona",
    "time": "7:20 AM"
   },
   {
    "place": "Madhopdi",
    "time": "7:30 AM"
   },
   {
    "place": "Bhulta BRTC",
    "time": "7:45 AM"
   }
  ],
  "note": "Summary-তে 6:50 AM লেখা আছে, একটি bus Itakhola থেকে 6:55 AM — আগেই পৌঁছাও।"
 },
 {
  "id": "09_2",
  "zone": "south",
  "name": "Narsingdi (Ghorashal)",
  "via": "via Bhulta",
  "to": [
   "7:00 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-14-4066",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd859efbe6b5380601201dc8f2183ca08dbb7c130de64752af43eb2d78e574c221d05b6988553f3b9cc9d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Ghora Chattar",
    "time": "7:00 AM"
   },
   {
    "place": "Panchdona",
    "time": "7:10 AM"
   },
   {
    "place": "Madhopdi",
    "time": "7:20 AM"
   },
   {
    "place": "Bhulta",
    "time": "7:35 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "11",
  "zone": "south",
  "name": "Sonargaon",
  "via": "via Madanpur – Noyapur",
  "to": [
   "7:00 AM",
   "10:30 AM"
  ],
  "fromGub": [
   "12:30 PM",
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-SA-11-0737",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd8539565c91c1a782611dc8f2183ca08dbb7c130de64752af43798a82ee5359fc00ee0d0294ae646520d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   },
   {
    "plate": "DM-BA-11-8030"
   }
  ],
  "pickups": [
   {
    "place": "Mograpara (Kolapata)",
    "time": "7:00 AM"
   },
   {
    "place": "Langalbond",
    "time": "7:05 AM"
   },
   {
    "place": "Madanpur",
    "time": "7:10 AM"
   },
   {
    "place": "Noyapur CNG",
    "time": "7:15 AM"
   },
   {
    "place": "Bostail CNG",
    "time": "7:30 AM"
   },
   {
    "place": "Gawsia BRTC",
    "time": "7:40 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "11/12",
  "zone": "south",
  "name": "Sonargaon Baradi",
  "via": "via Poraporde – Araihazar",
  "to": [
   "7:00 AM"
  ],
  "fromGub": [
   "12:30 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-13-0563",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd8555d4f0f738a45ba41dc8f2183ca08dbb7c130de64752af43664b4589e7cf85ac41b85b3b588f9e47d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Baradi CNG",
    "time": "7:00 AM"
   },
   {
    "place": "Ladhurchor Mor",
    "time": "7:10 AM"
   },
   {
    "place": "Mahazampur Bazar",
    "time": "7:12 AM"
   },
   {
    "place": "Taltola",
    "time": "7:20 AM"
   },
   {
    "place": "Eidbardi",
    "time": "7:25 AM"
   },
   {
    "place": "Araihazar Payra Chattor",
    "time": "7:30 AM"
   },
   {
    "place": "Kalibari Bazar",
    "time": "7:35 AM"
   },
   {
    "place": "Duptara (Fakir Fashion)",
    "time": "7:40 AM"
   },
   {
    "place": "Gawsia BRTC",
    "time": "7:45 AM"
   }
  ],
  "note": ""
 },
 {
  "id": "12",
  "zone": "south",
  "name": "Araihazar",
  "via": "Bishnandi Ferry Ghat",
  "to": [
   "10:30 AM"
  ],
  "fromGub": [
   "4:45 PM"
  ],
  "buses": [
   {
    "plate": "DM-BA-11-9275",
    "liveUrl": "https://bgd.tracksolidpro.com/#/MonitorShare?lang=en&share=7ae7c62385f2067ffc15321f571efd859921983d92cd634f1dc8f2183ca08dbb7c130de64752af432c2802a29bbb7204cfe0e636b5168321d08e0460c5edd13a72a4679edb886dfad17acfc2f95b9c026f77dabbaa920b1fe7825c16b2eb2c49cbb2e6fc7c40341308a85169e56d6d7d8437f055afec7f5577990009ba1fbf3e8a1d8fa8a40e13ee85b7fd63ad4ad10d&googleMapRegion=&deviceName=&deviceIMEI=&deviceIcon=bus&userMapType=google_streets"
   }
  ],
  "pickups": [
   {
    "place": "Bishnandi Ferry Ghat",
    "time": ""
   },
   {
    "place": "Bishnondi Taltola Bazar",
    "time": ""
   },
   {
    "place": "Ramchandri",
    "time": ""
   },
   {
    "place": "Kalirhat",
    "time": ""
   },
   {
    "place": "Dokkhinpara Tharibarimor (Markas Mosjid)",
    "time": ""
   },
   {
    "place": "Ferighat bypass road",
    "time": ""
   },
   {
    "place": "Araihazar Payra Chottor",
    "time": ""
   },
   {
    "place": "Kalibari Bazar",
    "time": ""
   },
   {
    "place": "Duptara",
    "time": ""
   },
   {
    "place": "Gawsia",
    "time": ""
   }
  ],
  "note": "Pickup-গুলোর আলাদা time PDF-তে দেওয়া নেই।"
 },
 {
  "id": "shuttle-kuril",
  "zone": "shuttle",
  "name": "Shuttle Kuril ↔ GUB",
  "via": "3rd-slot দিনে",
  "to": [
   "8:30 AM",
   "9:00 AM",
   "12:00 PM",
   "12:30 PM",
   "4:30 PM"
  ],
  "fromGub": [
   "8:15 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 11-8983"
   },
   {
    "plate": "DM BA 15-6344"
   }
  ],
  "pickups": [
   {
    "place": "Kuril → GUB",
    "time": "8:30 AM"
   },
   {
    "place": "Kuril → GUB",
    "time": "9:00 AM"
   },
   {
    "place": "Kuril → GUB",
    "time": "12:00 PM"
   },
   {
    "place": "Kuril → GUB",
    "time": "12:30 PM"
   },
   {
    "place": "Kuril → GUB",
    "time": "4:30 PM"
   },
   {
    "place": "GUB → Kuril",
    "time": "8:15 PM"
   }
  ],
  "note": "3rd-slot shuttle 30 Dec ও 3 Jan চলবে। ফেরার bus-এ DM BA 12-0317 ও 11-8030-ও থাকে।"
 },
 {
  "id": "shuttle-gawsia",
  "zone": "shuttle",
  "name": "Shuttle Gawsia ↔ GUB",
  "via": "3rd-slot দিনে",
  "to": [
   "8:40 AM",
   "5:00 PM"
  ],
  "fromGub": [
   "8:15 PM"
  ],
  "buses": [
   {
    "plate": "DM BA 11-8983"
   },
   {
    "plate": "DM BA 15-6344"
   }
  ],
  "pickups": [
   {
    "place": "Gawsia → GUB",
    "time": "8:40 AM"
   },
   {
    "place": "Gawsia → GUB",
    "time": "5:00 PM"
   },
   {
    "place": "GUB → Gawsia",
    "time": "8:15 PM"
   }
  ],
  "note": "3rd-slot shuttle 30 Dec ও 3 Jan চলবে।"
 }
]
