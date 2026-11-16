export const admin = user => ['Admin_c','SuperAdmin_c'].includes(user?.profile);
export const own = (r,u) => String(r.Owner?.Id ?? r.Owner) === String(u?.Id);
export const person = (values,u) => (values ?? []).some(p => String(p.User?.Id ?? p.User) === String(u?.Id));
export const visibleStudent = (r,u) => admin(u) || own(r,u) ||
 (u?.profile === 'Counsellor_c' && person(r.assignedCounsellor_c,u)) ||
 (u?.profile === 'Parent_c' && person(r.linkedParent_c,u));
export const studentFor = (r,s) => s.getAll('studentProfiles_c').find(p => String(p.Id) === String(r.student_c?.Id ?? r.student_c));
export const childVisible = (r,u,s) => {
 const p = studentFor(r,s);
 return Boolean(p && visibleStudent(p,u));
};
export const childWritable = (r,u,s) => {
 const p = studentFor(r,s);
 return Boolean(p && (admin(u) || (u?.profile === 'Student_c' && own(p,u))));
};