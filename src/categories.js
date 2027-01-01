export const defaultCategories = [
  { id: 'quit', name: 'ترک عادت بد', icon: 'Ban', color: '#df3739' },
  { id: 'creativity', name: 'هنر', icon: 'Brush', color: '#e74768' },
  { id: 'mindfulness', name: 'مدیتیشن', icon: 'Brain', color: '#c42da2' },
  { id: 'learning', name: 'مطالعه', icon: 'GraduationCap', color: '#9960db' },
  { id: 'fitness', name: 'ورزش', icon: 'Bike', color: '#4b6bd8' },
  { id: 'entertainment', name: 'سرگرمی', icon: 'Gamepad2', color: '#38a4ad' },
  { id: 'relationships', name: 'اجتماعی', icon: 'Users', color: '#31a47b' },
  { id: 'finance', name: 'مالی', icon: 'Wallet', color: '#46a864' },
  { id: 'health', name: 'سلامتی', icon: 'HeartPulse', color: '#73af36' },
  { id: 'work', name: 'کار', icon: 'Briefcase', color: '#9cad35' },
  { id: 'nutrition', name: 'تغذیه', icon: 'Utensils', color: '#f39a17' },
  { id: 'home', name: 'خانه', icon: 'Home', color: '#f08720' },
  { id: 'outdoor', name: 'طبیعت', icon: 'Mountain', color: '#d36d39' },
  { id: 'other', name: 'سایر', icon: 'Sparkles', color: '#d54f3e' },
];

const legacyDefaults = [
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

export function migrateCategories(data) {
  if (data.categoryDefaultsVersion >= 2) return data;
  const existing = data.categories || [];
  const categories = existing.map(category => {
    const previous = legacyDefaults.find(item => item.id === category.id);
    const updated = defaultCategories.find(item => item.id === category.id);
    return previous && updated && ['name', 'icon', 'color'].every(key => category[key] === previous[key]) ? { ...category, ...updated } : category;
  });
  const ids = new Set(categories.map(category => category.id));
  for (const category of defaultCategories) {
    if (!legacyDefaults.some(item => item.id === category.id) && !ids.has(category.id)) categories.push(category);
  }
  const order = new Map(defaultCategories.map((category, index) => [category.id, index]));
  categories.sort((first, second) => (order.get(first.id) ?? order.size) - (order.get(second.id) ?? order.size));
  return { ...data, categories, categoryDefaultsVersion: 2 };
}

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
