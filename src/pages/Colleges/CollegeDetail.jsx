import RecordDetail from '@/components/careerwise/RecordDetail';
export const route={path:'/colleges/:id',layout:'owner',access:'authenticated'};
export default function CollegeDetail(){return <RecordDetail kind="colleges"/>;}