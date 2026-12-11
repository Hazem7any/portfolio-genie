export const specialties = [
  { id: "", en: "Choose your field", ar: "اختر مجالك" },
  { id: "web", en: "Web development", ar: "تطوير الويب" },
  { id: "mobile", en: "Mobile application development", ar: "تطوير تطبيقات الهاتف" },
  { id: "design", en: "UI UX and graphic design", ar: "تصميم الواجهات والجرافيك" },
  { id: "data", en: "Data analysis and data science", ar: "تحليل البيانات وعلومها" },
  { id: "security", en: "Cybersecurity", ar: "الأمن السيبراني" },
  { id: "marketing", en: "Digital marketing", ar: "التسويق الرقمي" },
  { id: "content", en: "Writing and content creation", ar: "الكتابة وصناعة المحتوى" },
  { id: "business", en: "Business and project management", ar: "إدارة الأعمال والمشروعات" },
  { id: "media", en: "Photography and video editing", ar: "التصوير والمونتاج" },
  { id: "engineering", en: "Engineering and technical fields", ar: "الهندسة والمجالات التقنية" },
  { id: "education", en: "Education and training", ar: "التعليم والتدريب" },
  { id: "other", en: "Another field", ar: "مجال آخر" },
];
export const getSpecialtyName = (id: string, ar: boolean) => {
  const match = specialties.find(s=>s.id === id);
  return match && match.id !== "other" ? (ar ? match.ar : match.en) : id === "other" ? "" : id;
};
