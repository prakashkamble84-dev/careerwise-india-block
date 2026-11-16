import Catalog from '@/components/careerwise/Catalog';
export const route={path:'/careers',layout:'owner',access:"['Student_c','Parent_c'].includes(profile)"};
export const nav={label:'Career Explorer',icon:'Compass',profiles:['Student_c','Parent_c'],order:30};
export default function CareerExplorer(){return <Catalog kind="careers"/>;}