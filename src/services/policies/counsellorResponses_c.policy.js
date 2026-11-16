import { admin, childVisible } from './access';
const counsellor = u => admin(u) || u?.profile === 'Counsellor_c';
export const select = (record,user,store) => { if (!user) return false; return counsellor(user) || childVisible(record,user,store); };
export const insert = (record,user,store) => { if (!user) return false; return counsellor(user) || (user.profile === 'Student_c' && childVisible(record,user,store)); };
export const update = (record,user,store) => { if (!user) return false; return counsellor(user) || (user.profile === 'Student_c' && childVisible(record,user,store)); };
export const remove = (record,user) => { if (!user) return false; return counsellor(user); };