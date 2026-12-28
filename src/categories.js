export const defaultCategories = [
  { id: 'health', name: 'سلامتی', icon: 'HeartPulse', color: '#e56b73' },
  { id: 'fitness', name: 'ورزش', icon: 'Dumbbell', color: '#ef8d61' },
  { id: 'learning', name: 'یادگیری', icon: 'BookOpen', color: '#d7a24b' },
  { id: 'mindfulness', name: 'ذهن‌آگاهی', icon: 'Brain', color: '#b07cc6' },
  { id: 'work', name: 'کار و تمرکز', icon: 'Briefcase', color: '#7189d4' },
  { id: 'finance', name: 'مالی', icon: 'Wallet', color: '#4fa99b' },
  { id: 'home', name: 'خانه', icon: 'Home', color: '#69a475' },
  { id: 'relationships', name: 'روابط', icon: 'Users', color: '#d478a1' },
  { id: 'creativity', name: 'خلاقیت', icon: 'Palette', color: '#db865b' },
  { id: 'personal', name: 'رشد شخصی', icon: 'Sparkles', color: '#76a9a7' },
];

export function groupHabits(habits, categories = defaultCategories) {
  const categoryMap = new Map(categories.map(category => [category.id, category]));
  const groups = new Map();
  for (const habit of habits) {
    const category = categoryMap.get(habit.categoryId) || categories[0];
    if (!groups.has(category.id)) groups.set(category.id, { category, habits: [] });
    groups.get(category.id).habits.push(habit);
  }
  return [...groups.values()].sort((first, second) => first.category.name.localeCompare(second.category.name, 'fa'));
}
