/**
 * Nomes de ícones usados pelos dados do domínio. São os nomes do Lucide
 * (lucide-react na Web, lucide-react-native no celular): cada app só mapeia
 * nome → componente. O domínio continua sem depender de UI.
 */
export const ICON_NAMES = [
  // tarefas e categorias
  "Sparkles", "Backpack", "Library", "House", "BookOpen", "BedDouble", "Croissant", "Pencil", "Puzzle",
  "Sprout", "Brain", "Laptop", "Utensils", "Bath", "ToyBrick", "ShoppingBasket", "Shirt", "Sandwich",
  "CalendarDays", "Dog", "Compass", "CookingPot", "WashingMachine", "Apple", "Heart", "Music", "Guitar",
  "Carrot", "Telescope", "Footprints", "Flower2", "Soup",
  // experiências
  "Clapperboard", "ChefHat", "Dices", "TreeDeciduous", "Moon", "Tent", "Bike", "Pizza", "Palette",
  "Waves", "Mic", "CakeSlice", "Gamepad2", "Rocket",
  // escola, períodos, maestria
  "NotebookPen", "Package", "PartyPopper", "Leaf", "Star", "Sunrise", "Sun",
  // avatares das crianças
  "Cat", "Turtle", "Bird", "Rabbit", "Squirrel", "Fish", "Panda", "Snail",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const CHILD_AVATARS: IconName[] = ["Cat", "Turtle", "Bird", "Rabbit", "Squirrel", "Fish", "Panda", "Snail"];

/** Nome do avatar para leitores de tela. */
export const AVATAR_LABEL: Partial<Record<IconName, string>> = {
  Cat: "Gato", Turtle: "Tartaruga", Bird: "Pássaro", Rabbit: "Coelho", Squirrel: "Esquilo", Fish: "Peixe", Panda: "Panda", Snail: "Caracol",
};

/** Ícones oferecidos ao criar tarefas e ideias da loja. */
export const TASK_ICON_CHOICES: IconName[] = [
  "Sparkles", "BedDouble", "Bath", "Shirt", "Croissant", "Sandwich", "Pencil", "BookOpen", "Brain", "Laptop",
  "Backpack", "CalendarDays", "Utensils", "Sprout", "Dog", "WashingMachine", "ToyBrick", "Puzzle", "Music", "Footprints",
];
export const IDEA_ICON_CHOICES: IconName[] = ["Pizza", "Palette", "Bike", "Waves", "Mic", "CakeSlice", "Tent", "Gamepad2", "Music", "Clapperboard"];
