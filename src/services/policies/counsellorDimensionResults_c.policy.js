import { admin, childVisible } from './access';
const counsellor = u => admin(u) || u?.profile === 'Counsellor_c';
export const select = (record,user,store) => { if (!user) return false; return counsellor(user) || (record.resultStatus_c === 'Published' && childVisible(record,user,store)); };
export const insert = (record,user) => { if (!user) return false; return counsellor(user); };
export const update = (record,user) => { if (!user) return false; return counsellor(user); };
export const remove = (record,user) => { if (!user) return false; return counsellor(user); };