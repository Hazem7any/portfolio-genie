/** Professional skill group suggestions are only starting points, never required categories. */
const byField: Record<string, [string, string, string, string]> = {
  web: ["Frontend", "Backend", "DevOps", "Development Tools"],
  mobile: ["Mobile Development", "Architecture", "Testing", "Development Tools"],
  design: ["Visual Design", "UX Research", "Interface Design", "Design Tools"],
  data: ["Data Analysis", "Data Engineering", "Data Visualization", "Data Tools"],
  security: ["Security Fundamentals", "Network Security", "Security Testing", "Security Tools"],
  marketing: ["Marketing Strategy", "Content & Creative", "Analytics", "Marketing Tools"],
  content: ["Writing", "Content Strategy", "Creative Production", "Publishing Tools"],
  business: ["Management", "Business Strategy", "Communication", "Business Tools"],
  media: ["Photography", "Video Production", "Creative Direction", "Editing Tools"],
  engineering: ["Engineering Fundamentals", "Technical Design", "Analysis", "Engineering Tools"],
  education: ["Teaching", "Curriculum Design", "Assessment", "Learning Tools"],
};
const generic: [string,string,string,string] = ["Professional Skills", "Specialist Skills", "Creative Skills", "Tools"];
const legacy = ["Core", "Technical", "Creative", "Tools", "Front-End", "Back-End", "Desktop"];
const labelsAr:Record<string,string> = {
  "All":"الكل", "Core":"أساسية", "Technical":"تقنية", "Creative":"إبداعية", "Tools":"أدوات", "Front-End":"واجهات", "Back-End":"خلفيات", "Desktop":"سطح المكتب",
  "Frontend":"الواجهات الأمامية", "Backend":"الواجهات الخلفية", "DevOps":"البنية والنشر", "Development Tools":"أدوات التطوير",
  "Mobile Development":"تطوير التطبيقات", "Architecture":"البنية البرمجية", "Testing":"الاختبار",
  "Visual Design":"التصميم البصري", "UX Research":"أبحاث تجربة المستخدم", "Interface Design":"تصميم الواجهات", "Design Tools":"أدوات التصميم",
  "Data Analysis":"تحليل البيانات", "Data Engineering":"هندسة البيانات", "Data Visualization":"تصور البيانات", "Data Tools":"أدوات البيانات",
  "Security Fundamentals":"أساسيات الأمن", "Network Security":"أمن الشبكات", "Security Testing":"اختبارات الأمن", "Security Tools":"أدوات الأمن",
  "Marketing Strategy":"استراتيجية التسويق", "Content & Creative":"المحتوى والإبداع", "Analytics":"التحليلات", "Marketing Tools":"أدوات التسويق",
  "Writing":"الكتابة", "Content Strategy":"استراتيجية المحتوى", "Creative Production":"الإنتاج الإبداعي", "Publishing Tools":"أدوات النشر",
  "Management":"الإدارة", "Business Strategy":"استراتيجية الأعمال", "Communication":"التواصل", "Business Tools":"أدوات الأعمال",
  "Photography":"التصوير", "Video Production":"إنتاج الفيديو", "Creative Direction":"الإخراج الإبداعي", "Editing Tools":"أدوات المونتاج",
  "Engineering Fundamentals":"أساسيات الهندسة", "Technical Design":"التصميم التقني", "Analysis":"التحليل", "Engineering Tools":"أدوات الهندسة",
  "Teaching":"التدريس", "Curriculum Design":"تصميم المناهج", "Assessment":"التقييم", "Learning Tools":"أدوات التعليم",
  "Professional Skills":"مهارات مهنية", "Specialist Skills":"مهارات تخصصية", "Creative Skills":"مهارات إبداعية"
};
export const getSkillCategoryOptions = (field?:string, current:string[] = []) => Array.from(new Set([...(byField[field || ""] || generic), ...current.filter(Boolean)]));
export const suggestedSkillCategory = (field:string|undefined, aiCategory:string) => {
  const preset = byField[field || ""] || generic;
  const index:Record<string,number> = {Core:0, Technical:1, Creative:2, Tools:3};
  return preset[index[aiCategory] ?? 0];
};
export const skillCategoryLabel = (category:string, ar:boolean) => ar ? (labelsAr[category] || category) : category;
export const cleanSkillCategory = (category:string) => category.replace(/[,|\r\n]/g," ").trim().slice(0,45);
export const legacySkillCategories = legacy;
