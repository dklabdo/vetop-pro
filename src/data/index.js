export const CUSTOMERS = [
  { id: '14J78', date: 'Mon, 28 Jul', owner: 'Ng. H. Anh',     pet: 'Husky, Cat',        phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccine, Medical, Neuter', note: '—' },
  { id: '54G32', date: 'Mon, 28 Jul', owner: 'Steve',           pet: 'Chameleon',          phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '54D23', date: 'Wed, 2 Aug',  owner: 'Spongy',          pet: 'Dog (2)',            phone: '03128 128 128',   address: 'Hanoi, 110 Tran Phu St.',   service: 'Health care',              note: '—' },
  { id: '16H24', date: 'Mon, 28 Jul', owner: 'Harry Potter',    pet: 'Dog (2), Cat',       phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '18H24', date: 'Mon, 28 Jul', owner: 'Thanh Ha',        pet: 'Alaska, Husky',      phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '27H18', date: 'Mon, 28 Jul', owner: 'Duong Nguyen',    pet: 'Cat (4)',            phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '16H19', date: 'Mon, 28 Jul', owner: 'Dazai Osamu',     pet: 'Dog (3)',            phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '23G21', date: 'Mon, 28 Jul', owner: 'Ha Seven',        pet: 'Coggy',              phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
  { id: '24G51', date: 'Mon, 28 Jul', owner: 'Hodd D. Saloum',  pet: 'Turtle',             phone: '0128 012 128',    address: 'Hanoi, 110 Tran Phu St.',   service: 'Vaccination',              note: '—' },
]

export const STAFF = [
  { id: 'DR3671', name: 'Tom Holland',     phone: '0123 321 456',    username: 'holland984',  role: 'Doctor'       },
  { id: 'RC3670', name: 'William Hoang',   phone: '(+23) 234 23 29', username: 'liam444',     role: 'Receptionist' },
  { id: 'DR3669', name: 'Le Do Huy',       phone: '(+23) 234 23 29', username: 'dohuy128',    role: 'Doctor',  selected: true },
  { id: 'AS3667', name: 'Nguyen Hien',     phone: '(+23) 234 27 29', username: 'hien123',     role: 'Assistant'    },
  { id: 'DR3666', name: 'Hien Thyn',       phone: '(+23) 244 23 29', username: 'hynie123',    role: 'Doctor'       },
  { id: 'MN3665', name: 'Ng. Thuy Hien',   phone: '(+12) 128 12 18', username: 'hienn123',    role: 'Manager'      },
  { id: 'DR3664', name: 'Beak John',       phone: '(+23) 234 23 29', username: 'lohn123',     role: 'Doctor'       },
  { id: 'AS3663', name: 'L. Law Lite',     phone: '(+23) 234 23 29', username: 'llight123',   role: 'Assistant'    },
  { id: 'RC3671', name: 'Roboto Nguyen',   phone: '(+23) 234 23 29', username: 'roboto123',   role: 'Receptionist' },
  { id: 'DR3670', name: 'Tim Rowan',       phone: '(+23) 234 23 29', username: 'rowan123',    role: 'Doctor'       },
]

export const APPTS = [
  { date: '15/8/2024', time: '13:00', doctor: 'Dr. Vo Tien', reason: 'Broken leg', status: 'new',        comment: '—' },
  { date: '12/8/2024', time: '12:00', doctor: 'Dr. Rainy',   reason: 'Re-exam',    status: 'cancelled',  comment: '—' },
  { date: '8/8/2024',  time: '16:00', doctor: 'Dr. Do Huy',  reason: 'Broken leg', status: 'reschedule', comment: '—' },
  { date: '2/8/2024',  time: '10:00', doctor: 'Dr. John',    reason: 'Re-exam',    status: 'arrived',    comment: '—' },
  { date: '7/8/2024',  time: '10:00', doctor: 'Dr. John',    reason: 'Neutering',  status: 'arrived',    comment: '—' },
]

export const BILLS = [
  { date: '13/8/2024', txId: 'UGc89Fg',   total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '12/8/2024', txId: 'CGJ7654D',  total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '10/8/2024', txId: 'VGY67c',    total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '9/8/2024',  txId: 'Sdfa4667',  total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '6/8/2024',  txId: 'Kj9867bN',  total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '5/8/2024',  txId: 'BGA6578C',  total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
  { date: '2/8/2024',  txId: 'Bc67m17',   total: '3,000,000 ₫', paid: '3,000,000 ₫', debt: 0, status: 'paid' },
]

export const BAR_DATA = [
  { h: 20, label: '8h'  }, { h: 35, label: '9h'  }, { h: 62, label: '10h' },
  { h: 50, label: '11h' }, { h: 55, label: '12h' }, { h: 30, label: '13h' },
  { h: 28, label: '14h' }, { h: 38, label: '15h' }, { h: 42, label: '16h' },
  { h: 30, label: '17h' }, { h: 36, label: '18h' }, { h: 45, label: '19h' },
  { h: 25, label: '20h' }, { h: 20, label: '21h' }, { h: 12, label: '22h' },
]

export const CAL_EVENTS = {
  1: [{ name: 'Do Ha',      color: 'red',    time: '8:00'  }, { name: 'Trinh Yen',   color: 'green',  time: '9:00'  }, { name: 'Ngoc Dan',    color: 'orange', time: '11:00' }, { name: 'Thanh Minh',  color: 'orange', time: '11:30' }],
  2: [{ name: 'Yen Trinh',  color: 'blue',   time: '9:30'  }, { name: 'Ha Thu',      color: 'orange', time: '9:30'  }, { name: 'Thao Mai',    color: 'green',  time: '10:00' }, { name: 'Le Thao',     color: 'green',  time: '11:00' }],
  3: [{ name: 'Ha Ha',      color: 'green',  time: '9:30'  }, { name: 'Linh Linh',   color: 'green',  time: '11:00' }, { name: 'Le Tuyet',    color: 'red',    time: '11:30' }, { name: 'Casfi',       color: 'blue',   time: '13:00' }],
  4: [{ name: 'Le Anh',     color: 'red',    time: '8:30'  }, { name: 'Mai Mai',     color: 'green',  time: '10:00' }, { name: 'Hien Hien',   color: 'orange', time: '12:30' }, { name: 'Huyen Linh',  color: 'red',    time: '14:00' }, { name: 'Thao Tam', color: 'red', time: '14:00' }],
  5: [{ name: 'Trinh Mai',  color: 'green',  time: '8:00'  }, { name: 'Tieu Tieu',   color: 'green',  time: '9:30'  }, { name: 'Do Ha',       color: 'green',  time: '10:30' }, { name: 'Nguyen Thu',  color: 'green',  time: '12:30' }, { name: 'Nguyen Dan', color: 'green', time: '14:00' }],
  0: [{ name: 'Spongy',     color: 'blue',   time: '13:00' }, { name: 'Mazino',      color: 'blue',   time: '14:00' }],
  6: [{ name: 'Duong Bao',  color: 'orange', time: '14:30' }],
}

export const PET_LIST = [
  { name: 'Bamboo',   breed: 'Puppy',  note: 'Despite her cute appearance, be careful when touching her — she bites!',                  gender: 'female', color: 'purple', date: '15/8/2024' },
  { name: 'Loky',     breed: 'Shiba',  note: 'A small Shiba hospitalized with a broken leg, needs special care.',                       gender: 'male',   color: 'white',  date: '2/8/2024'  },
  { name: 'Cartein',  breed: 'Corgi',  note: 'A cute orange-white Corgi, came in for neutering.',                                       gender: 'male',   color: 'white',  date: '2/8/2024'  },
]
