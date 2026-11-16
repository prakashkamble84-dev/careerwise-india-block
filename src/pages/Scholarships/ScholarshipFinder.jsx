import Catalog from '@/components/careerwise/Catalog';
export const route={path:'/scholarships',layout:'owner',access:'authenticated'};
export const nav={label:'Scholarships',icon:'Award',profiles:['Student_c','Parent_c'],order:40};
export default function ScholarshipFinder(){return <Catalog kind="scholarships"/>;}