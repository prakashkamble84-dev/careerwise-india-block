import { admin } from './access';
export const select = (record,user) => { if (!user) return false; return admin(user); };
export const insert = (record,user) => { if (!user) return false; return admin(user); };
export const update = (record,user) => { if (!user) return false; return admin(user); };
export const remove = (record,user) => { if (!user) return false; return admin(user); };