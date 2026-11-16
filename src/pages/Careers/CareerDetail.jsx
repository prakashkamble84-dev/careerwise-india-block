import RecordDetail from '@/components/careerwise/RecordDetail';
export const route={path:'/careers/:id',layout:'owner',access:"['Student_c','Parent_c'].includes(profile)"};
export default function CareerDetail(){return <RecordDetail kind="careers"/>;}