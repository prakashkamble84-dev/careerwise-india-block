import { admin, childVisible, studentFor, person } from './access';
const writer = (r,u,s) => admin(u) || (u.profile === 'Counsellor_c' && person(studentFor(r,s)?.assignedCounsellor_c,u));
export const select = (record,user,store) => { if (!user) return false; return admin(user) || (childVisible(record,user,store) && (user.profile === 'Counsellor_c' || record.reportFinalized_c === true)); };
export const insert = (record,user,store) => { if (!user) return false; return writer(record,user,store); };
export const update = (record,user,store) => { if (!user) return false; return writer(record,user,store); };
export const remove = (record,user,store) => { if (!user) return false; return writer(record,user,store); };