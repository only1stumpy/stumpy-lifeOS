/** Muscles as in free-exercise-db (the open exercise list the library is built from); the icon is drawn from them. */
export type MuscleCode =
  | "abdominals" | "abductors" | "adductors" | "biceps" | "calves" | "chest" | "forearms" | "glutes" | "hamstrings"
  | "lats" | "lower-back" | "middle-back" | "neck" | "quadriceps" | "shoulders" | "traps" | "triceps";

export const MUSCLE_LABELS: Record<MuscleCode, string> = {
  abdominals: "Пресс",
  abductors: "Отводящие мышцы бедра",
  adductors: "Приводящие мышцы бедра",
  biceps: "Бицепсы",
  calves: "Икры",
  chest: "Грудные",
  forearms: "Предплечья",
  glutes: "Ягодицы",
  hamstrings: "Задняя поверхность бедра",
  lats: "Широчайшие",
  "lower-back": "Поясница",
  "middle-back": "Средняя часть спины",
  neck: "Шея",
  quadriceps: "Квадрицепсы",
  shoulders: "Плечи",
  traps: "Трапеции",
  triceps: "Трицепсы",
};

export type ExerciseCatalogEntry = {
  id: string;
  name: string;
  category: string;
  muscles: string;
  equipment: string;
  instructions: string;
  /** Working muscles: the icon highlights them in the accent colour. */
  primary: MuscleCode[];
  /** Helping muscles: a softer shade. */
  secondary: MuscleCode[];
};

/** Hand-written cues for the basic movements; the long list of exercises is in exercise-library.ts. */
export const exerciseCatalog: ExerciseCatalogEntry[] = [
  { id: "barbell-squat", name: "Приседания со штангой", category: "Ноги и ягодицы", muscles: "Квадрицепсы, ягодицы", equipment: "Штанга, стойка", instructions: "Упри гриф на спину, вдохни и опустись между бёдер. Колени веди по направлению носков, затем встань, сохраняя опору всей стопой.", primary: ["quadriceps", "glutes"], secondary: ["hamstrings", "lower-back"] },
  { id: "goblet-squat", name: "Гоблет-присед", category: "Ноги и ягодицы", muscles: "Квадрицепсы, ягодицы", equipment: "Одна гантель или гиря", instructions: "Держи вес у груди. Сядь между бёдер, не отрывая пятки, и поднимись через всю стопу.", primary: ["quadriceps", "glutes"], secondary: ["abdominals"] },
  { id: "leg-press", name: "Жим ногами", category: "Ноги и ягодицы", muscles: "Квадрицепсы, ягодицы", equipment: "Тренажёр для жима ногами", instructions: "Поставь стопы устойчиво на платформу. Опускай её подконтрольно, не округляя поясницу, и выжимай без резкого запирания коленей.", primary: ["quadriceps", "glutes"], secondary: ["hamstrings", "calves"] },
  { id: "romanian-deadlift", name: "Румынская тяга", category: "Ноги и ягодицы", muscles: "Задняя поверхность бедра, ягодицы", equipment: "Штанга или гантели", instructions: "Слегка согни колени и отведи таз назад. Веди вес близко к ногам, сохраняя спину ровной, затем разогни таз.", primary: ["hamstrings", "glutes"], secondary: ["lower-back"] },
  { id: "deadlift", name: "Становая тяга", category: "Ноги и ягодицы", muscles: "Ягодицы, задняя поверхность бедра, спина", equipment: "Штанга", instructions: "Подойди к грифу вплотную и возьмись за него. Напряги корпус, оттолкнись стопами от пола и закончи движение, выпрямив таз и колени.", primary: ["glutes", "hamstrings", "lower-back"], secondary: ["traps", "forearms", "quadriceps"] },
  { id: "reverse-lunge", name: "Выпады назад", category: "Ноги и ягодицы", muscles: "Квадрицепсы, ягодицы", equipment: "Собственный вес или гантели", instructions: "Шагни назад и мягко опусти заднее колено. Держи корпус устойчиво и вернись вперёд через опорную стопу.", primary: ["quadriceps", "glutes"], secondary: ["hamstrings"] },
  { id: "hip-thrust", name: "Ягодичный мост со штангой", category: "Ноги и ягодицы", muscles: "Ягодицы", equipment: "Скамья, штанга", instructions: "Обопрись верхом спины о скамью. Подними таз до прямой линии корпуса и бёдер, не переразгибая поясницу.", primary: ["glutes"], secondary: ["hamstrings"] },
  { id: "bench-press", name: "Жим штанги лёжа", category: "Грудь и плечи", muscles: "Грудные, трицепсы", equipment: "Скамья, штанга", instructions: "Сведи лопатки и поставь стопы на пол. Опусти гриф к середине груди и выжми его вверх по устойчивой траектории.", primary: ["chest"], secondary: ["triceps", "shoulders"] },
  { id: "incline-dumbbell-press", name: "Жим гантелей на наклонной скамье", category: "Грудь и плечи", muscles: "Верх груди, передние дельты", equipment: "Наклонная скамья, гантели", instructions: "Устройсь на скамье с опорой стоп. Опусти гантели по сторонам груди, затем выжми вверх без столкновения снарядов.", primary: ["chest", "shoulders"], secondary: ["triceps"] },
  { id: "overhead-press", name: "Жим над головой", category: "Грудь и плечи", muscles: "Плечи, трицепсы", equipment: "Штанга или гантели", instructions: "Напряги ягодицы и корпус. Выжми вес над головой, не прогибаясь в пояснице, и опусти к исходному положению.", primary: ["shoulders"], secondary: ["triceps", "traps"] },
  { id: "push-up", name: "Отжимания", category: "Грудь и плечи", muscles: "Грудные, плечи, трицепсы", equipment: "Собственный вес", instructions: "Сохраняй тело прямой линией. Опускайсь, сгибая локти назад под комфортным углом, и оттолкнись от пола.", primary: ["chest"], secondary: ["shoulders", "triceps"] },
  { id: "lat-pulldown", name: "Тяга верхнего блока", category: "Спина", muscles: "Широчайшие, бицепсы", equipment: "Блочный тренажёр", instructions: "Сядь устойчиво и слегка отклони корпус. Потяни рукоять к верхней части груди, сводя лопатки, затем плавно верни её вверх.", primary: ["lats"], secondary: ["biceps", "middle-back"] },
  { id: "seated-cable-row", name: "Горизонтальная тяга блока", category: "Спина", muscles: "Средняя часть спины, бицепсы", equipment: "Блочный тренажёр", instructions: "Сядь с мягко согнутыми коленями. Потяни рукоять к корпусу, сводя лопатки, и верни руки вперёд без раскачивания.", primary: ["middle-back"], secondary: ["lats", "biceps"] },
  { id: "barbell-row", name: "Тяга штанги в наклоне", category: "Спина", muscles: "Широчайшие, ромбовидные, бицепсы", equipment: "Штанга", instructions: "Отведи таз назад и наклони корпус с ровной спиной. Подтяни гриф к нижним рёбрам и опусти под контролем.", primary: ["lats", "middle-back"], secondary: ["biceps", "lower-back"] },
  { id: "pull-up", name: "Подтягивания", category: "Спина", muscles: "Широчайшие, бицепсы", equipment: "Перекладина", instructions: "Возьмись за перекладину и начни движение лопатками. Поднимись подбородком выше перекладины и плавно опустись.", primary: ["lats"], secondary: ["biceps", "forearms"] },
  { id: "face-pull", name: "Тяга каната к лицу", category: "Спина", muscles: "Задние дельты, верх спины", equipment: "Блочный тренажёр, канатная рукоять", instructions: "Потяни канат к уровню глаз, разводя концы в стороны. Держи плечи опущенными и вернись вперёд плавно.", primary: ["shoulders", "traps"], secondary: ["middle-back"] },
  { id: "lateral-raise", name: "Подъёмы гантелей в стороны", category: "Грудь и плечи", muscles: "Средние дельты", equipment: "Гантели", instructions: "Поднимай гантели в стороны до комфортной высоты, сохраняя лёгкий сгиб локтей. Опускай медленно, не раскачивая корпус.", primary: ["shoulders"], secondary: ["traps"] },
  { id: "dumbbell-curl", name: "Сгибания рук с гантелями", category: "Руки", muscles: "Бицепсы", equipment: "Гантели", instructions: "Прижми локти к корпусу и подними гантели сгибанием рук. Опусти их плавно, не раскачивая плечи.", primary: ["biceps"], secondary: ["forearms"] },
  { id: "cable-triceps-pushdown", name: "Разгибание рук на блоке", category: "Руки", muscles: "Трицепсы", equipment: "Блочный тренажёр", instructions: "Зафиксируй локти у корпуса. Разогни руки вниз и верни рукоять, сохраняя плечи неподвижными.", primary: ["triceps"], secondary: [] },
  { id: "plank", name: "Планка", category: "Корпус", muscles: "Мышцы корпуса", equipment: "Собственный вес", instructions: "Обопрись на предплечья и носки. Удерживай корпус ровным, спокойно дыши и заверши подход до потери положения.", primary: ["abdominals"], secondary: ["shoulders", "lower-back"] },
  { id: "cable-crunch", name: "Скручивания на верхнем блоке", category: "Корпус", muscles: "Прямая мышца живота", equipment: "Блочный тренажёр, канатная рукоять", instructions: "Встань на колени перед блоком и зафиксируй таз. Скрути корпус рёбрами к тазу и плавно вернись.", primary: ["abdominals"], secondary: [] },
  { id: "treadmill", name: "Беговая дорожка", category: "Кардио", muscles: "Сердечно-сосудистая система, ноги", equipment: "Беговая дорожка", instructions: "Задай комфортные скорость и наклон. Записывай время или дистанцию; увеличивай нагрузку постепенно.", primary: ["quadriceps", "calves"], secondary: ["hamstrings", "glutes"] },
  { id: "exercise-bike", name: "Велотренажёр", category: "Кардио", muscles: "Сердечно-сосудистая система, ноги", equipment: "Велотренажёр", instructions: "Отрегулируй сиденье так, чтобы колено оставалось слегка согнутым в нижней точке. Держи ровный темп и отмечай время или дистанцию.", primary: ["quadriceps"], secondary: ["calves", "glutes"] },
  { id: "elliptical", name: "Эллиптический тренажёр", category: "Кардио", muscles: "Сердечно-сосудистая система, ноги", equipment: "Эллиптический тренажёр", instructions: "Встань на педали и задай устойчивый темп. Не переноси вес на поручни; записывай время или дистанцию.", primary: ["quadriceps", "glutes"], secondary: ["calves", "hamstrings"] },
  { id: "rowing-machine", name: "Гребной тренажёр", category: "Кардио", muscles: "Ноги, спина, руки", equipment: "Гребной тренажёр", instructions: "Начни толчок ногами, затем подключи корпус и руки. Возвращайсь в обратном порядке: руки, корпус, ноги.", primary: ["lats", "middle-back"], secondary: ["quadriceps", "biceps"] },
];
