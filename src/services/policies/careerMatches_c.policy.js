import { childVisible, childWritable } from './access';
export const select = (record,user,store) => { if (!user) return false; return childVisible(record,user,store); };
export const insert = (record,user,store) => { if (!user) return false; return childWritable(record,user,store); };
export const update = (record,user,store) => { if (!user) return false; return childWritable(record,user,store); };
export const remove = (record,user,store) => { if (!user) return false; return childWritable(record,user,store); };