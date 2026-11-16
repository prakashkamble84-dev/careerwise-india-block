export const STATES = 'Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Andaman and Nicobar Islands,Chandigarh,Dadra and Nagar Haveli and Daman and Diu,Delhi,Jammu and Kashmir,Ladakh,Lakshadweep,Puducherry'.split(',');
export const LANGUAGES = 'English,Hindi,Marathi,Gujarati,Tamil,Telugu,Kannada,Malayalam,Bengali,Punjabi,Odia,Assamese'.split(',');
export const CLASSES = 'Class 8,Class 9,Class 10,Class 11,Class 12,After Class 12'.split(',');
export const BOARDS = 'CBSE,CISCE/ICSE,State Board,NIOS,Other Recognised Board'.split(',');
export const MODULES = ['Academic Profile','Aptitude','Interest','Skills','Work Preferences'];
export const DOMAINS = 'Medicine,Engineering,Technology,AI and Data,Science,Commerce and Finance,Law,Government Services,Design and Architecture,Media and Communication,Education and Psychology,Social and Environment,Skilled Trades,Hospitality and Tourism,Sports and Creative,Research'.split(',');
export const INTERESTS = 'Medicine,Engineering,Technology,AI and Data,Science,Commerce,Finance,Accounting,Management,Law,Government Services,Defence,Design,Architecture,Media and Film,Communication,Teaching,Psychology,Social Sector,Agriculture,Environment,Skilled Trades,Entrepreneurship,Hospitality and Tourism,Sports,Creative Careers,Research'.split(',');
export const LEVELS = ['Developing','Moderate','Strong'];
export const RATINGS = ['Low','Moderate','High'];
export const CLARITY = ['Unclear','Partial','Clear'];
export const ALIGNMENT = ['Strong Alignment','Moderate Alignment','Further Exploration Needed'];
export const MOTIVATIONS = 'Interest,Passion,Salary,Job Security,Family Expectation,Social Status,Peer Influence,Perceived Scope,Role Model,Existing Knowledge,Other'.split(',');
export const FUNDING = ['Government','Government-Aided','Public University','Affordable Private','Other Private'];
export const PROVIDERS = ['Central Government','State Government','University/Institutional','Private Foundation','CSR Programme','Trust','Other'];
export const VERIFY = ['Verified','Needs Verification','Outdated','Expired','Information Unavailable'];
export const QUEUE_STATUS = ['Pending','Verified','Rejected','Needs More Info'];
export const RECORD_TYPES = ['Scholarship','Institution','Course','Career','Admission Deadline','Fee Information','Eligibility','Other'];
export const ADMISSION = ['Planning','Applied','Entrance Pending','Result Awaited','Counselling','Admitted','Withdrawn'];
export const FIELDS = {
 studentProfiles_c:['Name','Owner','dateOfBirth_c','gender_c','state_c','district_c','city_c','pincode_c','domicileState_c','preferredLanguage_c','currentClass_c','board_c','schoolName_c','overallPercentage_c','class10Percentage_c','class12Percentage_c','academicStrengths_c','academicDifficulties_c','annualBudget_c','totalBudget_c','hostelRequired_c','linkedParent_c','assignedCounsellor_c'],
 assessmentResults_c:['Name','student_c','assessmentType_c','score_c','rawResponses_c','completedOn_c','aptitudeNumerical_c','aptitudeLogical_c','aptitudeVerbal_c','aptitudeSpatial_c','interestDomains_c','skillCommunication_c','skillDigitalLiteracy_c','skillCoding_c','workPreference_c','careerMotivation_c','parentInfluenceFlag_c'],
 careerMatches_c:['Name','student_c','career_c','alignmentLevel_c','evidenceSummary_c','missingInformation_c','exploredExperiment_c','savedOn_c'],
 careers_c:['Name','careerDomain_c','description_c','requiredSkills_c','usefulSubjects_c','entranceExams_c','alternativeCareers_c','workEnvironment_c','verificationStatus_c'],
 courses_c:['Name','career_c','duration_c','eligibility_c','entranceExam_c','subjectsRequired_c','approximateFees_c','careerRelevance_c','furtherEducation_c','pathwayType_c','verificationStatus_c','lastVerifiedDate_c','officialSource_c'],
 institutions_c:['Name','institutionType_c','fundingType_c','state_c','district_c','city_c','address_c','website_c','courses_c','admissionProcess_c','annualFees_c','hostelAvailable_c','accreditation_c','contactInfo_c','officialSource_c','lastVerifiedDate_c','verificationStatus_c'],
 scholarships_c:['Name','provider_c','providerType_c','state_c','eligibilitySummary_c','academicRequirement_c','incomeRequirement_c','courseRequirement_c','genderRequirement_c','amountPerYear_c','renewalRules_c','applicationStartDate_c','applicationClosingDate_c','applicationMethod_c','officialWebsite_c','officialPortal_c','lastVerifiedDate_c','verificationStatus_c','documents_c'],
 admissionTrackers_c:['Name','student_c','institution_c','course_c','applicationDeadline_c','entranceExamDate_c','counsellingDate_c','admissionStatus_c','documentsChecklist_c','scholarshipDeadline_c','notes_c'],
 counsellingNotes_c:['Name','student_c','counsellor_c','sessionDate_c','communicationRating_c','confidenceRating_c','motivationRating_c','careerClarityRating_c','genuineInterestRating_c','parentInfluenceRating_c','observations_c','careerPathwaysRecommended_c','reportFinalized_c'],
 verificationQueue_c:['Name','recordType_c','source_c','dateDiscovered_c','previousValue_c','newValue_c','verifiedBy_c','verificationStatus_c','notes_c','targetTable_c','targetRecordId_c','proposedChanges_c','appliedOn_c','appliedBy_c']
,costPlans_c:['Name','student_c','institution_c','courseYears_c','expenses_c','annualCost_c','totalCost_c']
,institutionCourses_c:['Name','institution_c','course_c','admissionRequirements_c','officialSource_c','verificationStatus_c','lastVerifiedDate_c']
,verificationAudit_c:['Name','queueItem_c','targetTable_c','targetRecordId_c','changes_c','action_c','appliedBy_c','appliedOn_c']
,scholarshipApplications_c:['Name','student_c','scholarship_c','applicationStatus_c','documentChecklist_c','reminderDate_c','submittedOn_c','notes_c']
};
export const money = v => v === null || v === undefined || v === '' ? 'Unavailable' : new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(v));
export const date = v => v ? new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric'}).format(new Date(v)) : 'Not verified';
export const days = v => v ? Math.ceil((new Date(v+'T23:59:59').getTime()-Date.now())/86400000) : null;
export const toArray = v => Array.isArray(v) ? v : typeof v === 'string' && v ? v.split(',') : [];
export const idOf = v => v?.Id ?? v;
export const sampleNotice = 'DEMO DATA — VERIFY BEFORE USE. Live institution, fee, scholarship and admission information is not connected.';
export const caveat = 'Potentially aligned based on available evidence. Verify with a qualified counsellor; the final decision remains yours.';
export const scholarshipMatch = (r,s) => {
 if(r.verificationStatus_c === 'Expired' || (days(r.applicationClosingDate_c) ?? 1) < 0) return 'Not Currently Eligible';
 if(!s) return 'Potential Match — Verify';
 if(r.state_c && r.state_c !== 'All India' && r.state_c !== s.domicileState_c) return 'Not Currently Eligible';
 if(r.genderRequirement_c === 'Female Only' && s.gender_c !== 'Female') return 'Not Currently Eligible';
 if(r.genderRequirement_c === 'Male Only' && s.gender_c !== 'Male') return 'Not Currently Eligible';
 return 'Potential Match — Verify';
};
export const alignmentFor = (domain,assessments=[]) => {
 const completed = MODULES.filter(m => assessments.some(a => a.assessmentType_c === m && a.completedOn_c));
 const missing = MODULES.filter(m => !completed.includes(m));
 const interested = assessments.some(a => a.assessmentType_c === 'Interest' && (Array.isArray(a.interestDomains_c) ? a.interestDomains_c : String(a.interestDomains_c ?? '').split(',').filter(Boolean)).includes(domain));
 const level = interested && !missing.length ? ALIGNMENT[0] : interested ? ALIGNMENT[1] : ALIGNMENT[2];
 return {level,completed,missing};
};