import { admin, own } from './access';
export const select = (record,user) => { if (!user) return false; return admin(user) || own(record,user); };
export const insert = (record,user) => { if (!user) return false; return admin(user) || user.profile === 'Student_c'; };
export const update = (record,user) => { if (!user) return false; return admin(user) || own(record,user); };
export const remove = (record,user) => { if (!user) return false; return admin(user) || own(record,user); };