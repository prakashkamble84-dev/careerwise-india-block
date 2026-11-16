import { Page } from '@/components/careerwise/Surface';
import ScholarshipApplications from '@/components/careerwise/ScholarshipApplications';
export const route={path:'/scholarship-applications',layout:'owner',access:"['Student_c','Parent_c'].includes(profile)"};
export const nav={label:'Applications',icon:'ClipboardCheck',profiles:['Student_c','Parent_c'],order:45};
export default function ScholarshipApplicationsPage(){return <Page title="Scholarship Applications" subtitle="Track documents, application status and reminder dates. This tracker does not confirm eligibility."><ScholarshipApplications/></Page>;}