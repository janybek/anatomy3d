/* IHSM Тренажёр — индекс предметов и тренажёров, общий для начальной страницы и оболочки сайтов.
   Исходник: D:\MedLessons\shell\trainers.js (в сайты копирует shell/sync.py — правьте только исходник).
   Названия разделов и подразделов взяты из i18n самих сайтов; id = "<slug>/<адрес после #>".
   kw — дополнительные слова для поиска (составлены Claude, можно дополнять). */
(function () {
  var SUBJECTS = [
    { slug: 'anatomy3d', port: 8765, color: '#E0564B', soft: '#FDEBE8', fx: 'bone', lu: 'bone', la: 'Anatomia',
      ru: 'Анатомия', en: 'Anatomy', descRu: '3D-модель тела, тренажёр латыни', descEn: '3D body model, Latin trainer' },
    { slug: 'microlab', port: 8766, color: '#8B5CF6', soft: '#F2ECFE', fx: 'micro', lu: 'microscope', la: 'Microbiologia',
      ru: 'Микробиология', en: 'Microbiology', descRu: 'Окраска по Граму, микроскоп, тесты', descEn: 'Gram stain, microscope, tests' },
    { slug: 'medbio', port: 8767, color: '#16A34A', soft: '#E5F6EB', fx: 'dna', lu: 'dna', la: 'Biologia medica',
      ru: 'Мед. биология', en: 'Medical biology', descRu: 'Клетка, деление, генетика, паразиты', descEn: 'Cell, division, genetics, parasites' },
    { slug: 'physiology', port: 8768, color: '#1F6FEB', soft: '#E5EFFF', fx: 'heart', lu: 'heart-pulse', la: 'Physiologia',
      ru: 'Физиология', en: 'Physiology', descRu: 'Сердце и ЭКГ, дыхание, кровь, почки', descEn: 'Heart & ECG, breathing, blood, kidney' },
    { slug: 'biochem', port: 8770, color: '#D97706', soft: '#FEF1DD', fx: 'tube', lu: 'flask-conical', la: 'Biochemia',
      ru: 'Биохимия', en: 'Biochemistry', descRu: 'Ферменты, обмен веществ, анализы', descEn: 'Enzymes, metabolism, lab tests' },
  ];
  // [subject, path, ru, en, разделRu, разделEn, kw]
  var T = [
    ['anatomy3d', 'atlas', 'Атлас', 'Atlas', 'Анатомия 3D', 'Anatomy 3D', 'скелет кости мышцы сосуды нервы органы skeleton muscles'],
    ['anatomy3d', 'quiz', 'Тренажёр латыни', 'Latin trainer', 'Анатомия 3D', 'Anatomy 3D', 'латынь назови найди на модели latin'],
    ['microlab', 'lab', 'Окраска по Граму', 'Gram stain', 'Микробиология', 'Microbiology', 'грам мазок генциановый фуксин люголь gram'],
    ['microlab', 'cat', 'Каталазный тест', 'Catalase test', 'Микробиология', 'Microbiology', 'каталаза перекись стафилококк стрептококк catalase'],
    ['microlab', 'media', 'Среды и тесты', 'Culture media & tests', 'Микробиология', 'Microbiology', 'среды macconkey эндо emb msa маннит гемолиз кровяной агар коагулаза оксидаза цитрат подвижность тиогликолевая ftm бацитрацин новобиоцин гисс сахара hemolysis coagulase oxidase citrate motility неизвестная культура определи возбудителя unknown identification поставь тест методика ошибки set up'],
    ['microlab', 'pcr', 'ПЦР', 'PCR', 'Микробиология', 'Microbiology', 'пцр полимеразная цепная реакция праймеры taq амплификатор электрофорез гель днк pcr polymerase gel'],
    ['microlab', 'elisa', 'ИФА', 'ELISA', 'Микробиология', 'Microbiology', 'ифа иммуноферментный анализ антитела igg планшет cut-off оптическая плотность elisa'],
    ['microlab', 'quiz', 'Определи по мазку', 'Identify the smear', 'Микробиология', 'Microbiology', 'возбудитель мазок бактерии микроскопия'],
    ['medbio', 'cell/scope', 'Устройство микроскопа', 'Microscope parts', 'Клетка', 'Cell', 'микроскоп окуляр объектив'],
    ['medbio', 'cell/cell3d', 'Строение клетки 3D', 'Cell structure 3D', 'Клетка', 'Cell', 'органоиды ядро митохондрия'],
    ['medbio', 'cell/compare', 'Сравнение клеток', 'Comparing cells', 'Клетка', 'Cell', 'прокариоты эукариоты растительная животная'],
    ['medbio', 'division/onion', 'Митоз в корешке лука', 'Mitosis in onion root tip', 'Деление', 'Cell division', 'лук митоз'],
    ['medbio', 'division/mitosis', 'Митоз по шагам', 'Mitosis step by step', 'Деление', 'Cell division', 'митоз профаза метафаза анафаза телофаза'],
    ['medbio', 'division/meiosis', 'Мейоз по шагам', 'Meiosis step by step', 'Деление', 'Cell division', 'мейоз кроссинговер'],
    ['medbio', 'genetics/punnett', 'Задачи с решёткой Пеннета', 'Punnett square problems', 'Генетика', 'Genetics', 'пеннет скрещивание задачи'],
    ['medbio', 'genetics/pedigree', 'Анализ родословных', 'Pedigree analysis', 'Генетика', 'Genetics', 'родословная наследование'],
    ['medbio', 'genetics/karyotype', 'Кариотип', 'Karyotype', 'Генетика', 'Genetics', 'хромосомы кариотип'],
    ['medbio', 'parasites/eggs', 'Яйца гельминтов', 'Helminth eggs', 'Паразиты', 'Parasites', 'гельминты яйца аскарида'],
    ['medbio', 'parasites/protozoa', 'Простейшие', 'Protozoa', 'Паразиты', 'Parasites', 'простейшие лямблия малярия'],
    ['medbio', 'parasites/cycles', 'Жизненные циклы', 'Life cycles', 'Паразиты', 'Parasites', 'цикл развития хозяин'],
    ['medbio', 'parasites/arthropods', 'Членистоногие', 'Arthropods', 'Паразиты', 'Parasites', 'клещи вши блохи'],
    ['medbio', 'onto/stages', 'Стадии эмбриогенеза', 'Stages of embryogenesis', 'Онтогенез', 'Development', 'эмбриогенез зигота бластула гаструла'],
    ['medbio', 'onto/layers', 'Производные зародышевых листков', 'Germ layer derivatives', 'Онтогенез', 'Development', 'эктодерма мезодерма энтодерма'],
    ['medbio', 'onto/quiz', 'Яйцеклетки, дробление, критические периоды', 'Eggs, cleavage, critical periods', 'Онтогенез', 'Development', 'дробление яйцеклетка'],
    ['physiology', 'heart/cycle', 'Сердечный цикл', 'Cardiac cycle', 'Сердце и ЭКГ', 'Heart & ECG', 'систола диастола клапаны'],
    ['physiology', 'heart/ecg', 'ЭКГ', 'ECG', 'Сердце и ЭКГ', 'Heart & ECG', 'экг электрокардиограмма зубцы отведения ecg ekg'],
    ['physiology', 'heart/ap', 'Потенциалы сердца', 'Cardiac potentials', 'Сердце и ЭКГ', 'Heart & ECG', 'кардиомиоцит пейсмекер'],
    ['physiology', 'excit/rest', 'Потенциал покоя', 'Resting potential', 'Возбудимые ткани', 'Excitable tissues', 'мембрана калий'],
    ['physiology', 'excit/ap', 'Потенциал действия', 'Action potential', 'Возбудимые ткани', 'Excitable tissues', 'ходжкин хаксли натрий'],
    ['physiology', 'excit/synapse', 'Синапс и проведение', 'Synapse & conduction', 'Возбудимые ткани', 'Excitable tissues', 'синапс медиатор нервное волокно'],
    ['physiology', 'excit/muscle', 'Сокращение мышцы', 'Muscle contraction', 'Возбудимые ткани', 'Excitable tissues', 'тетанус мышца'],
    ['physiology', 'neuro/arc', 'Рефлекторная дуга', 'Reflex arc', 'Нервная система', 'Nervous system', 'рефлекс дуга'],
    ['physiology', 'neuro/reflex', 'Рефлексы человека', 'Human reflexes', 'Нервная система', 'Nervous system', 'коленный рефлекс'],
    ['physiology', 'neuro/ans', 'Вегетативная регуляция', 'Autonomic control', 'Нервная система', 'Nervous system', 'симпатическая парасимпатическая вегетатика'],
    ['physiology', 'neuro/cns', 'Торможение и центры', 'Inhibition & centres', 'Нервная система', 'Nervous system', 'торможение цнс'],
    ['physiology', 'resp/spiro', 'Спирометрия', 'Spirometry', 'Дыхание', 'Respiration', 'жел спирограмма объёмы лёгких'],
    ['physiology', 'resp/mech', 'Механика дыхания', 'Mechanics of breathing', 'Дыхание', 'Respiration', 'вдох выдох плевра'],
    ['physiology', 'resp/gas', 'Газообмен и транспорт', 'Gas exchange & transport', 'Дыхание', 'Respiration', 'кислород гемоглобин диссоциация'],
    ['physiology', 'resp/reg', 'Регуляция дыхания', 'Control of breathing', 'Дыхание', 'Respiration', 'дыхательный центр хеморецепторы'],
    ['physiology', 'blood/groups', 'Группа крови', 'Blood groups', 'Кровь', 'Blood', 'ab0 резус группы'],
    ['physiology', 'blood/count', 'Подсчёт в камере Горяева', 'Goryaev chamber count', 'Кровь', 'Blood', 'эритроциты лейкоциты горяев'],
    ['physiology', 'blood/smear', 'Мазок и формула', 'Smear & differential', 'Кровь', 'Blood', 'лейкоцитарная формула мазок крови'],
    ['physiology', 'blood/hemo', 'Гемостаз и СОЭ', 'Haemostasis & ESR', 'Кровь', 'Blood', 'свёртывание соэ тромбоциты'],
    ['physiology', 'circ/korotkov', 'Давление по Короткову', 'Korotkoff blood pressure', 'Давление и почки', 'Blood pressure & kidney', 'артериальное давление тоны короткова ад'],
    ['physiology', 'circ/hemodyn', 'Гемодинамика и барорефлекс', 'Haemodynamics & baroreflex', 'Давление и почки', 'Blood pressure & kidney', 'гемодинамика барорефлекс'],
    ['physiology', 'circ/nephron', 'Нефрон и мочеобразование', 'Nephron & urine formation', 'Давление и почки', 'Blood pressure & kidney', 'почка нефрон моча фильтрация'],
    ['physiology', 'circ/quiz', 'Тест: давление и почки', 'Quiz: blood pressure & kidney', 'Давление и почки', 'Blood pressure & kidney', 'тест'],
    ['biochem', 'enzymes/kinetics', 'Кинетика и ингибиторы', 'Kinetics & inhibitors', 'Ферменты', 'Enzymes', 'михаэлис ментен км vmax лайнуивер берк ингибирование конкурентное michaelis lineweaver inhibition'],
    ['biochem', 'enzymes/classes', 'Классы ферментов', 'Enzyme classes', 'Ферменты', 'Enzymes', 'оксидоредуктазы трансферазы гидролазы лиазы изомеразы лигазы транслоказы ec классификация'],
    ['biochem', 'enzymes/clinical', 'Ферменты в диагностике', 'Enzymes in diagnosis', 'Ферменты', 'Enzymes', 'алт аст кк-mb креатинкиназа амилаза щелочная фосфатаза ггт лдг инфаркт гепатит панкреатит alt ast'],
    ['biochem', 'carbs/glycolysis', 'Гликолиз по шагам', 'Glycolysis step by step', 'Углеводы', 'Carbohydrates', 'гликолиз гексокиназа фосфофруктокиназа пируваткиназа лактат glycolysis'],
    ['biochem', 'carbs/ogtt', 'Сахарная кривая (ГТТ)', 'Glucose tolerance test', 'Углеводы', 'Carbohydrates', 'глюкоза гтт сахарный диабет нарушенная толерантность гликемия инсулин ogtt diabetes'],
    ['biochem', 'energy/tca', 'Цикл Кребса', 'Krebs cycle', 'Энергетический обмен', 'Energy metabolism', 'цтк трикарбоновых кислот цитрат оксалоацетат nadh tca citric acid'],
    ['biochem', 'energy/etc', 'Дыхательная цепь', 'Electron transport chain', 'Энергетический обмен', 'Energy metabolism', 'окислительное фосфорилирование комплексы атф-синтаза разобщители ингибиторы цианид oxidative phosphorylation'],
    ['biochem', 'energy/atp', 'Подсчёт АТФ', 'ATP yield', 'Энергетический обмен', 'Energy metabolism', 'атф выход бета-окисление пальмитат глюкоза энергетический баланс beta oxidation'],
    ['biochem', 'proteins/aa', 'Аминокислоты', 'Amino acids', 'Белки и аминокислоты', 'Proteins & amino acids', 'аминокислоты радикал незаменимые полярные заряженные структура amino acids'],
    ['biochem', 'proteins/electro', 'Электрофорез белков сыворотки', 'Serum protein electrophoresis', 'Белки и аминокислоты', 'Proteins & amino acids', 'протеинограмма альбумин глобулины миеломная болезнь нефротический синдром цирроз electrophoresis'],
    ['biochem', 'lab/photo', 'Фотометрия', 'Photometry', 'Клиническая биохимия', 'Clinical biochemistry', 'фотометр оптическая плотность калибровочный график бугера ламберта бера спектрофотометр beer lambert'],
    ['biochem', 'lab/jaundice', 'Желтухи', 'Jaundice', 'Клиническая биохимия', 'Clinical biochemistry', 'билирубин прямой непрямой уробилиноген гемолитическая печёночная механическая желтуха bilirubin'],
    ['biochem', 'lab/cases', 'Разбор анализов', 'Lab result cases', 'Клиническая биохимия', 'Clinical biochemistry', 'биохимический анализ крови креатинин мочевина мочевая кислота кетоацидоз холестерин случаи cases'],
  ];
  var TRAINERS = T.map(function (r) {
    return { id: r[0] + '/' + r[1], subject: r[0], path: r[1], ru: r[2], en: r[3], secRu: r[4], secEn: r[5], kw: r[6] };
  });
  // «Что нового» (колокольчик на начальной странице). Новые — сверху.
  var NEWS = [
    { date: '2026-12-10', ru: 'Новый предмет: биохимия — ферменты, обмен веществ, анализы', en: 'New subject: biochemistry — enzymes, metabolism, lab tests' },
    { date: '2026-12-08', ru: 'Новая начальная страница и единый вид всех сайтов', en: 'New home page and a common look for all sites' },
    { date: '2026-12-08', ru: 'Физиология: сердце и ЭКГ, дыхание, кровь, давление и почки', en: 'Physiology: heart & ECG, breathing, blood, pressure & kidney' },
    { date: '2026-12-04', ru: 'Микробиология и медицинская биология выложены в интернет', en: 'Microbiology and medical biology are online' },
  ];
  window.IHSM_DATA = { SUBJECTS: SUBJECTS, TRAINERS: TRAINERS, NEWS: NEWS };
})();
