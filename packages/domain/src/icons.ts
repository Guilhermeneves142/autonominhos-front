/**
 * Icon names used by the domain data. They are Lucide names
 * (lucide-react on the Web, lucide-react-native on the phone): each app only maps
 * name → component. The domain stays free of any UI dependency.
 */
export const ICON_NAMES = [
  // tasks and categories
  "Sparkles", "Backpack", "Library", "House", "BookOpen", "BedDouble", "Croissant", "Pencil", "Puzzle",
  "Sprout", "Brain", "Laptop", "Utensils", "Bath", "ToyBrick", "ShoppingBasket", "Shirt", "Sandwich",
  "CalendarDays", "Dog", "Compass", "CookingPot", "WashingMachine", "Apple", "Heart", "Music", "Guitar",
  "Carrot", "Telescope", "Footprints", "Flower2", "Soup",
  // experiences
  "Clapperboard", "ChefHat", "Dices", "TreeDeciduous", "Moon", "Tent", "Bike", "Pizza", "Palette",
  "Waves", "Mic", "CakeSlice", "Gamepad2", "Rocket",
  // school, periods, mastery
  "NotebookPen", "Package", "PartyPopper", "Leaf", "Star", "Sunrise", "Sun",
  // children's avatars
  "Cat", "Turtle", "Bird", "Rabbit", "Squirrel", "Fish", "Panda", "Snail",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const CHILD_AVATARS: IconName[] = ["Cat", "Turtle", "Bird", "Rabbit", "Squirrel", "Fish", "Panda", "Snail"];

/** Icons offered when creating tasks and store ideas. */
export const TASK_ICON_CHOICES: IconName[] = [
  "Sparkles", "BedDouble", "Bath", "Shirt", "Croissant", "Sandwich", "Pencil", "BookOpen", "Brain", "Laptop",
  "Backpack", "CalendarDays", "Utensils", "Sprout", "Dog", "WashingMachine", "ToyBrick", "Puzzle", "Music", "Footprints",
];
export const IDEA_ICON_CHOICES: IconName[] = ["Pizza", "Palette", "Bike", "Waves", "Mic", "CakeSlice", "Tent", "Gamepad2", "Music", "Clapperboard"];
