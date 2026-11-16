import { admin } from './access';
export const select = (record,user) => { if (!user) return false; return admin(user); };
export const insert = (record,user) => { if (!user) return false; return admin(user); };
export const update = () => false;
export const remove = () => false;