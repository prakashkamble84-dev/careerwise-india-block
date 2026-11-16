import Catalog from '@/components/careerwise/Catalog';
export const route={path:'/colleges',layout:'owner',access:'authenticated'};
export const nav={label:'Colleges',icon:'Building2',profiles:['Student_c','Parent_c'],order:50};
export default function CollegeSearch(){return <Catalog kind="colleges"/>;}