import { User, Cart, Shift, ShiftStatus, UserRole, Availability } from './types';

// --- SCHEDULE DATA ---
// This is the single source of truth for the weekly schedule. Max 4 participants per shift.
const scheduleData: Record<string, Record<string, string[]>> = {
  'Lunes': {
    '6:00 a. m. - 8:00 a. m.': ["DAVID JOSE CHIQUILLO G.", "OLGER LÓPEZ", "ISMAEL ENRIQUE VIZCAINO", "YANIS RUIZ YEPES"],
    '8:00 a. m. - 10:00 a. m.': ["SANDRA SIERRA O.", "NATALIA PEREZ", "MIRIAM MARIA PINZON R."],
    '10:00 a. m. - 12:00 p. m.': ["FLOR MARIA SOLANO", "BLANCA AURORA SUA D.", "MIRIAM MARIA PINZON R.", "LUCILA ROJAS RAMON"],
    '2:00 p. m. - 4:00 p. m.': ["NORALBA LUCIO R.", "BLANCA AURORA SUA D.", "FLOR MARIA SOLANO"],
    '4:00 p. m. - 6:00 p. m.': ["GRACIELA ROBLES DE C.", "MIRIAM MARIA PINZON R.", "SONIA ISABEL PEREZ G.", "NORIS ABIGAIL S."],
    '6:00 p. m. - 8:00 p. m.': ["DEVINSON PAVON", "BRANDO GALEANO", "DORA LILIA PARADA", "ANALIDA ALVAREZ"],
  },
  'Martes': {
    '6:00 a. m. - 8:00 a. m.': ["DAVID JOSE CHIQUILLO G.", "ALEJANDRO DUARTE C.", "BLANCA AURORA SUA D.", "ANA ELDA RODRIGUEZ"],
    '8:00 a. m. - 10:00 a. m.': ["YESIKA PAOLA COGOLLO A.", "SANDRID LORENA P.", "NATALIA PEREZ", "GRACIELA ROBLES DE C."],
    '10:00 a. m. - 12:00 p. m.': ["ISMAEL VIZCAINO", "YANIS RUIZ YEPES", "MIRIAM MARIA PINZON R.", "LUCILA ROJAS RAMON"],
    '2:00 p. m. - 4:00 p. m.': ["HERSILIA ALARCÓN"],
    '4:00 p. m. - 6:00 p. m.': ["BLANCA CECILIA V.", "MARIA CRISTINA R.", "BLANCA AURORA SUA D.", "DIANA CATERINE G."],
    '6:00 p. m. - 8:00 p. m.': ["LUCILA ROJAS RAMON", "BLANCA CECILIA V.", "NORIS ABIGAIL S.", "ADRIANA SALAZAR"],
  },
   'Miércoles': {
    '6:00 a. m. - 8:00 a. m.': ["RUTH DARY CARDENAS V.", "SANDRID LORENA P.", "LUZ ESPERANSA SUAREZ"],
    '8:00 a. m. - 10:00 a. m.': ["YOLANDA QUINTERO R.", "DORA LILIA PARADA M.", "GRACIELA ROBLES DE C.", "LUCY CARRILLO"],
    '10:00 a. m. - 12:00 p. m.': ["MARIA ELENA NIÑO G", "DORA LILIA PARADA M.", "NOEMA RUEDA RUEDA", "JOSE ALBERTO ARIAS"],
    '2:00 p. m. - 4:00 p. m.': ["NECESITA COMPAÑERA"],
    '4:00 p. m. - 6:00 p. m.': ["LIGIA SERRANO RIVERA", "NORALBA LUCIO R.", "MIROSLAVA JOSEFINA P.", "ANABELLY MENDOZA R."],
    '6:00 p. m. - 8:00 p. m.': ["YESENIA GARCIA", "BLANCA AURORA SUA D."],
  },
  'Jueves': {
    '6:00 a. m. - 8:00 a. m.': ["BLANCA AURORA SUA D.", "YANIS RUIZ YEPES", "JEHOSAFATH SANMARTIN", "LAURA NATHALY L."],
    '8:00 a. m. - 10:00 a. m.': ["NORA ESTHER SILVA D.", "GRACIELA ROBLES DE C.", "DANIELA RODRIGUEZ C.", "ZAIRA JOHANA NUÑEZ F."],
    '10:00 a. m. - 12:00 p. m.': ["DIOCELINA JAIMES", "YARITH VALENTINA R.", "MARIA EMMA MUNERA", "EUCLIDES MORALES P."],
    '2:00 p. m. - 4:00 p. m.': ["FRANCISCO JOSÉ P.", "MIROSLAVA JOSEFINA P.", "LIGIA SERRANO"],
    '4:00 p. m. - 6:00 p. m.': ["YOLANDA QUINTERO R.", "LUCILA ROJAS RAMON", "ANABELLY MENDOZA R.", "SONIA ISABEL PEREZ G."],
    '6:00 p. m. - 8:00 p. m.': ["ANALIDA ALVAREZ P.", "NORYS ABIGAIL S.", "SANDRA SIERRA", "DEVINSON PAVON"],
  },
  'Viernes': {
    '6:00 a. m. - 8:00 a. m.': ["LUZ DARY PINEDA", "RUTH DARY CARDENAS", "YANIS RUIZ YEPES", "ISMAEL ENRIQUE V."],
    '8:00 a. m. - 10:00 a. m.': ["BERENICE RUEDA SILVA", "LEIDY TATIANA S.", "GRACIELA ROBLES DE C.", "MIRIAM MARIA PINZON R."],
    '10:00 a. m. - 12:00 p. m.': ["LUCY CARRILLO", "BERENICE RUEDA", "LUZ ESPERANSA SUAREZ", "BLANCA AURORA SUA D."],
    '2:00 p. m. - 4:00 p. m.': ["LIGIA SERRANO", "CARMENZA MARTINEZ", "MARCELINA FIGUEREDO"],
    '4:00 p. m. - 6:00 p. m.': ["ROSALBA FERRER O.", "ANA ELDA RODRIGUEZ", "RUTH DARY CARDENAS V.", "YESENIA MARIA G."],
    '6:00 p. m. - 8:00 p. m.': ["ALBERTO GRIMALDOS A.", "ANDRES SANTIAGO L.", "FRANCISCO PIÑANGO"],
  },
  'Sábado': {
    '6:00 a. m. - 8:00 a. m.': ["BRANDO DE JESUS G.", "JONATHAN JAVIER S.", "YUDY HENRIQUEZ", "ANA ELDA RODRIGUEZ"],
    '8:00 a. m. - 10:00 a. m.': ["BLANCA AURORA SUA D.", "YESENIA MARIA GARCIA P.", "ANABELLY MENDOZA R."],
    '10:00 a. m. - 12:00 p. m.': ["CARLOS ANDREI DIAZ", "ALEJANDRO DUARTE", "BLANCA CECILIA V.", "NATALIA PEREZ"],
    '2:00 p. m. - 4:00 p. m.': ["JULIAN ENRIQUE CASTILLO"],
    '4:00 p. m. - 6:00 p. m.': ["ANDREA CAMILA CAMPOS", "DORA LILIA PARADA M.", "MARTHA CECILIA S."],
    '6:00 p. m. - 8:00 p. m.': ["PATRICIA GRIMALDOS", "NORALBA Lucio R."],
  },
  'Domingo': {
    '6:00 a. m. - 8:00 a. m.': ["ISMAEL VIZCAINO", "YANIS RUIZ YEPES"],
    '8:00 a. m. - 10:00 a. m.': ["NATALIA PEREZ", "DIOCELINA JAIMES", "SANDRA SIERRA OVALLE"],
    '10:00 a. m. - 12:00 p. m.': ["ALEJANDRO DUARTE C.", "CARLOS ANDREI DIAZ"],
    '2:00 p. m. - 4:00 p. m.': ["JORGE ENRIQUE S."],
    '4:00 p. m. - 6:00 p. m.': ["ALBERTO GRIMALDOS A.", "JAEL JEMIMA GRIMALDOS"],
    '6:00 p. m. - 8:00 p. m.': ["ALBERTO GRIMALDOS A.", "PATRICIA GRIMALDOS", "NOEMA RUEDA RUEDA"],
  }
};

// --- USER AND MAPPING LOGIC ---
const allParticipantsFromSchedule = Object.values(scheduleData)
  .flatMap(daySchedule => Object.values(daySchedule))
  .flat();

// Define coordinators who are also in the schedule to prevent creating duplicate participant profiles for them.
const coordinatorNamesInSchedule = ["OLGER LÓPEZ", "DAVID JOSE CHIQUILLO G."];

const uniqueParticipantNames = [...new Set(allParticipantsFromSchedule.filter(name => 
    !["NECESITA COMPAÑERA", "NO DISPONIBLE", "DISPONIBLE DE 12M A 2PM"].includes(name) && 
    !coordinatorNamesInSchedule.includes(name) &&
    name
))];

// This function cleans names for display purposes, removing initials.
const cleanNameForDisplay = (name: string): string => name.replace(/ [A-Z]\.$/, '').replace(' G.', '').replace(' O.', '').replace(' R.', '').replace(' V.', '').replace(' P.', '').replace(' L.', '').replace(' D.', '').replace(' S.', '').replace(' M.', '').replace(' C.', '').replace(' F.', '');

// Create a temporary list of participants that includes their original name for mapping
const participantUserList = uniqueParticipantNames.map((originalName, index) => ({
    id: `p${index + 1}`,
    name: cleanNameForDisplay(originalName),
    role: UserRole.PARTICIPANT,
    originalName: originalName, // Keep the original name to use as a key
}));

// Build the final USERS array for use throughout the app
export const USERS: User[] = [
  { id: 'u1', name: 'Olger López', role: UserRole.COORDINATOR },
  { id: 'u2', name: 'David Chiquillo', role: UserRole.COORDINATOR_ASSISTANT },
  { id: 'u3', name: 'Andrei', role: UserRole.REPLACEMENT_ASSISTANT },
  { id: 'u4', name: 'Andres Santiago', role: UserRole.MAINTENANCE_ASSISTANT },
  ...participantUserList.map(({ id, name, role }) => ({ id, name, role })), // Strip the originalName for the final export
];

// Create a map from the original schedule name to the corresponding User object
const nameToUserMap = new Map<string, User>();

// Add coordinators with their specific names from the schedule
nameToUserMap.set("OLGER LÓPEZ", USERS.find(u => u.id === 'u1')!);
nameToUserMap.set("DAVID JOSE CHIQUILLO G.", USERS.find(u => u.id === 'u2')!);

// Add all other participants, using their original, un-cleaned name as the key
participantUserList.forEach(pUser => {
    const userObject = USERS.find(u => u.id === pUser.id);
    if (userObject) {
        nameToUserMap.set(pUser.originalName.toUpperCase(), userObject);
    }
});


// --- CARTS ---
export const CARTS: Cart[] = [
  { id: 'c1', name: 'Carrito 1', location: 'Parque Principal' },
  { id: 'c2', name: 'Carrito 2', location: 'Centro Comercial' },
  { id: 'c3', name: 'Carrito 3', location: 'Estación de Metro' },
  { id: 'c4', name: 'Carrito 4', location: 'Plaza' },
];

// --- SCHEDULE DEFINITION ---
export const DAYS: string[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const TIME_SLOTS: string[] = [
  '6:00 a. m. - 8:00 a. m.',
  '8:00 a. m. - 10:00 a. m.',
  '10:00 a. m. - 12:00 p. m.',
  '12:00 p. m. - 2:00 p. m.',
  '2:00 p. m. - 4:00 p. m.',
  '4:00 p. m. - 6:00 p. m.',
  '6:00 p. m. - 8:00 p. m.',
];

// --- MAINTENANCE ---
export const LOW_STOCK_THRESHOLD = 5;


// --- SHIFTS ---
const initialShifts: Shift[] = [];
let shiftIdCounter = 1;

DAYS.forEach(day => {
  TIME_SLOTS.forEach(time => {
    CARTS.forEach(cart => {
      initialShifts.push({
        id: `s${shiftIdCounter++}`,
        day,
        time,
        cartId: cart.id,
        userId: null,
        status: ShiftStatus.EMPTY,
      });
    });
  });
});

// Assign shifts based on scheduleData
DAYS.forEach(day => {
  TIME_SLOTS.forEach(time => {
    const participants = scheduleData[day]?.[time] || [];
    if (participants.length > 0) {
      const dayTimeShifts = initialShifts.filter(s => s.day === day && s.time === time && s.status === ShiftStatus.EMPTY);
      
      participants.forEach((name, index) => {
        // Skip non-participant entries
        if (["NECESITA COMPAÑERA", "NO DISPONIBLE", "DISPONIBLE DE 12M A 2PM"].includes(name)) {
            return;
        }

        if (dayTimeShifts[index]) {
          const user = nameToUserMap.get(name.toUpperCase()); // This lookup now uses the original name
          if (user) {
            dayTimeShifts[index].userId = user.id;
            dayTimeShifts[index].status = ShiftStatus.ASSIGNED;
          } else {
             console.warn(`User not found for name: "${name}"`);
          }
        }
      });
    }
  });
});

export const MOCK_SHIFTS = initialShifts;

// --- AVAILABILITY ---
// Mock data for replacement availability. In a real app, this would come from a database.
export const MOCK_AVAILABILITY: Availability[] = [
    { userId: 'p1', day: 'Lunes', time: '8:00 a. m. - 10:00 a. m.' },
    { userId: 'p5', day: 'Lunes', time: '8:00 a. m. - 10:00 a. m.' },
    { userId: 'p12', day: 'Lunes', time: '8:00 a. m. - 10:00 a. m.' },
    { userId: 'p8', day: 'Martes', time: '2:00 p. m. - 4:00 p. m.' },
    { userId: 'p20', day: 'Miércoles', time: '6:00 p. m. - 8:00 p. m.' },
    { userId: 'p22', day: 'Miércoles', time: '6:00 p. m. - 8:00 p. m.' },
    { userId: 'p3', day: 'Viernes', time: '10:00 a. m. - 12:00 p. m.' },
];