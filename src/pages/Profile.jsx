import { Page, State } from '@/components/careerwise/Surface';
import ProfileForm from '@/components/careerwise/ProfileForm';
import { useStudent } from '@/components/careerwise/data';
export const route={path:'/profile',layout:'owner',access:"['Student_c','Parent_c','Counsellor_c','Admin_c','SuperAdmin_c'].includes(profile)"};
export default function Profile(){const {data,loading,error,run}=useStudent();return <Page title="My profile" subtitle="Academic context, location and family budget help you compare realistic options."><State loading={loading} error={error} retry={run}><ProfileForm key={data?.Id ?? 'new'} record={data} onSaved={run}/></State></Page>;}