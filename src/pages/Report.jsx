import { Page } from '@/components/careerwise/Surface';
import DecisionReport from '@/components/careerwise/DecisionReport';
import DecisionSummary from '@/components/careerwise/DecisionSummary';
export const route={path:'/report',layout:'owner',access:"['Student_c','Parent_c','Counsellor_c'].includes(profile)"};
export default function Report(){return <Page title="Career decision report" subtitle="Evidence, alternatives and questions still to resolve."><DecisionSummary/><DecisionReport/></Page>;}