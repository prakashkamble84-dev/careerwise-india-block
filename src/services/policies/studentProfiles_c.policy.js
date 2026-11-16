import { admin, own, visibleStudent, person } from './access';
export const select = (record,user) => { if (!user) return false; return visibleStudent(record,user); };
export const insert = (record,user) => { if (!user) return false; return admin(user) || user.profile === 'Student_c' || user.profile === 'Counsellor_c'; };
export const update = (record,user) => { if (!user) return false; return admin(user) || own(record,user) || (user.profile === 'Parent_c' && person(record.linkedParent_c,user)) || (user.profile === 'Counsellor_c' && person(record.assignedCounsellor_c,user)); };
export const remove = (record,user) => { if (!user) return false; return admin(user) || (user.profile === 'Student_c' && own(record,user)); };