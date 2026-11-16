import { createPermissions } from '@/services/permissions';
export const PROFILES = {
 SuperAdmin_c:{label:'Super Admin',isDefault:false,isPublic:false,canManageTeam:true,reportsTo:null},
 Admin_c:{label:'Admin',isDefault:false,isPublic:false,canManageTeam:false,reportsTo:'SuperAdmin_c'},
 Counsellor_c:{label:'Career Counsellor',isDefault:false,isPublic:false,canManageTeam:false,reportsTo:'Admin_c'},
 Student_c:{label:'Student',isDefault:true,isPublic:false,canManageTeam:false,reportsTo:'Admin_c'},
 Parent_c:{label:'Parent / Guardian',isDefault:false,isPublic:false,canManageTeam:false,reportsTo:'Admin_c'},
 School_c:{label:'School / Institution',isDefault:false,isPublic:false,canManageTeam:false,reportsTo:'Admin_c'}
};
const tables = ['studentProfiles_c','assessmentResults_c','careerMatches_c','careers_c','courses_c','institutions_c','scholarships_c','admissionTrackers_c','counsellingNotes_c','verificationQueue_c'];
const TABLE_PERMISSIONS = Object.fromEntries(Object.keys(PROFILES).map(p=>[p,Object.fromEntries(tables.map(t=>[t,{access:'Full'}]))]));
export const { getProfileMeta, getTableAccess, getFieldAccess } = createPermissions(PROFILES,TABLE_PERMISSIONS);