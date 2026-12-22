export const initialState = {
  slots: ['10:00–11:00', '11:00–12:00', '12:00–1:00'],
  timetable: [
    { id: 'a1', cls: 'SY-A', slot: 0, subject: 'Data Structures', teacher: 'Patil', room: '301', status: 'normal' },
    { id: 'a2', cls: 'SY-A', slot: 1, subject: 'Database Systems', teacher: 'Kulkarni', room: '302', status: 'normal' },
    { id: 'a3', cls: 'SY-A', slot: 2, subject: 'Computer Networks', teacher: 'Joshi', room: '303', status: 'normal' },
    { id: 'b1', cls: 'SY-B', slot: 0, subject: 'Operating Systems', teacher: 'Deshmukh', room: 'Lab 1', status: 'normal' },
    { id: 'b2', cls: 'SY-B', slot: 1, subject: 'Web Technology', teacher: 'Patil', room: 'Lab 2', status: 'normal' },
    { id: 'b3', cls: 'SY-B', slot: 2, subject: 'Software Engineering', teacher: 'Kulkarni', room: '301', status: 'normal' }
  ],
  teachers: ['Patil', 'Kulkarni', 'Joshi', 'Deshmukh'],
  rooms: ['301', '302', '303', 'Lab 1', 'Lab 2'],
  changes: [],
  notices: []
};

export const cloneState = () => JSON.parse(JSON.stringify(initialState));