import RecordDetail from '@/components/careerwise/RecordDetail';
export const route={path:'/scholarships/:id',layout:'owner',access:'authenticated'};
export default function ScholarshipDetail(){return <RecordDetail kind="scholarships"/>;}