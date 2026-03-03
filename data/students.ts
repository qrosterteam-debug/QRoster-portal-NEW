export type Gender = "male" | "female";

export interface Student {
  studentId: string;
  name: string;
  section: string;
  gender: Gender;
}

export const students: Student[] = [
  { studentId: "M001", name: "BACUS, JEAN MARK S.", section: "12-Nickel", gender: "male" },
  { studentId: "M002", name: "BALTAZAR, RENZLEY B.", section: "12-Nickel", gender: "male" },
  { studentId: "M003", name: "BALTAZAR, SUN-JAY DC.", section: "12-Nickel", gender: "male" },
  { studentId: "M004", name: "BARBOZA, PETER JULIAN EYMARD F.", section: "12-Nickel", gender: "male" },
  { studentId: "M005", name: "DELA CRUZ, JUSTIN", section: "12-Nickel", gender: "male" },
  { studentId: "M006", name: "GARCIA, WHACKY AUSTINE", section: "12-Nickel", gender: "male" },
  { studentId: "M007", name: "GOMEZ, JEROME G.", section: "12-Nickel", gender: "male" },
  { studentId: "M008", name: "GONZALES, ALLEN S.", section: "12-Nickel", gender: "male" },
  { studentId: "M009", name: "HERNANDEZ, REIN JARRED P.", section: "12-Nickel", gender: "male" },
  { studentId: "M010", name: "LIWAG, NEITHAN JHARRED B.", section: "12-Nickel", gender: "male" },
  { studentId: "M011", name: "LONGAKIT II, DANILO O.", section: "12-Nickel", gender: "male" },
  { studentId: "M012", name: "MALLARE, MATT JIMWELLE S.", section: "12-Nickel", gender: "male" },
  { studentId: "M013", name: "MANUZON, RAINIER AARON C.", section: "12-Nickel", gender: "male" },
  { studentId: "M014", name: "MENDEZ, AJ ANDREI B.", section: "12-Nickel", gender: "male" },
  { studentId: "M015", name: "PABLO, RAVEN M.", section: "12-Nickel", gender: "male" },
  { studentId: "M016", name: "PACHECO, ADRIAN B.", section: "12-Nickel", gender: "male" },
  { studentId: "M017", name: "PELAYO, AJ CHRISTOPHER M.", section: "12-Nickel", gender: "male" },
  { studentId: "M018", name: "PELAYO, JAYVEE N.", section: "12-Nickel", gender: "male" },
  { studentId: "M019", name: "RAMOS, PRINZ SEDRIEL L.", section: "12-Nickel", gender: "male" },
  { studentId: "M020", name: "RIVERA, RYAN JAMES N.", section: "12-Nickel", gender: "male" },
  { studentId: "M021", name: "SALVADOR, LHANZE S.", section: "12-Nickel", gender: "male" },
  { studentId: "M022", name: "SANTOS, MARK ARVIN D.", section: "12-Nickel", gender: "male" },
  { studentId: "M023", name: "SANTOS, MIGUEL JHON G.", section: "12-Nickel", gender: "male" },
  { studentId: "M024", name: "SILVERIO, JOSEF O.", section: "12-Nickel", gender: "male" },
  { studentId: "M025", name: "SUBA, ACE VERGEL P.", section: "12-Nickel", gender: "male" },
  { studentId: "M026", name: "VILLAS, JHAMIL S.", section: "12-Nickel", gender: "male" },
  { studentId: "M027", name: "YAMSON, ARDYNL L.", section: "12-Nickel", gender: "male" },
  { studentId: "M028", name: "CAJANDING, JASMER IVOH D.", section: "12-Nickel", gender: "male" },
  { studentId: "F001", name: "AYUBAN, KRISTEL ANNE B.", section: "12-Nickel", gender: "female" },
  { studentId: "F002", name: "BELTRAN, AYESHA MAE T.", section: "12-Nickel", gender: "female" },
  { studentId: "F003", name: "CABUSAS, ANGELICA P.", section: "12-Nickel", gender: "female" },
  { studentId: "F004", name: "LACSINA, KINNILY TIFFANY", section: "12-Nickel", gender: "female" },
  { studentId: "F005", name: "LINSANGAN, JANE CRISTINE DC.", section: "12-Nickel", gender: "female" },
  { studentId: "F006", name: "MANANGHAYA, DENCEL B.", section: "12-Nickel", gender: "female" },
  { studentId: "F007", name: "MANUZON, MARIDEL DP.", section: "12-Nickel", gender: "female" },
  { studentId: "F008", name: "NIWA, ARISA M.", section: "12-Nickel", gender: "female" },
  { studentId: "F009", name: "PAYOFELIN, PEARLYN CLEOFE D.", section: "12-Nickel", gender: "female" },
  { studentId: "F010", name: "RAMOS, PRINCES ZERYN L.", section: "12-Nickel", gender: "female" },
  { studentId: "F011", name: "SANTOS, ASHLY NICHOLE D.", section: "12-Nickel", gender: "female" },
  { studentId: "F012", name: "VILLANUEVA, VERONECA A.", section: "12-Nickel", gender: "female" },
];

export const maleStudents = students.filter((s) => s.gender === "male");
export const femaleStudents = students.filter((s) => s.gender === "female");
