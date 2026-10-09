export interface TimelineItem {
  id: string; // معرّف فريد لكل محطة — تُستخدم في track بدل name (اللي ممكن يتكرر زي NTI)
  logo?: string; // مسار شعار الجامعة/الجهة، عند توفره
  name: string; // اسم الجهة (الجامعة، NTI...)
  role?: string; // المسمى/البرنامج (مثلاً "Front-End Trainee")
  period: string;
  description: string;
  highlights: string[]; // المشاريع أو الحاجات اللي اتعملت هناك
}
