import type { KnowledgeBase } from '../types';

export const defaultKnowledgeBase: KnowledgeBase = {
  id: 'kb-it-career',
  name: 'Советник по IT-карьере',
  description:
    'Определяет подходящую IT-специальность на основе ваших интересов, стиля мышления и предпочтений.',
  version: '1.0.0',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',

  // ──────────────────────────────────────────────────────────────
  // ФАКТЫ
  // ──────────────────────────────────────────────────────────────
  facts: [
    // --- Входные факты (задаются пользователем) ---
    { id: 'f1',  name: 'likesMath',           displayName: 'Нравится математика',             type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f2',  name: 'likesDesign',          displayName: 'Нравится визуальный дизайн',       type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f3',  name: 'likesPeople',          displayName: 'Нравится работать с людьми',      type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f4',  name: 'logicStyle',           displayName: 'Стиль мышления',                  type: 'string', isInput: true,  isGoal: false, possibleValues: ['logical','creative','systematic'] },
    { id: 'f5',  name: 'workStyle',            displayName: 'Предпочтение по работе',           type: 'string', isInput: true,  isGoal: false, possibleValues: ['solo','team','mixed'] },
    { id: 'f6',  name: 'likesLearning',        displayName: 'Нравится изучать новое',          type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f7',  name: 'patienceLevel',        displayName: 'Уровень терпеливости',            type: 'string', isInput: true,  isGoal: false, possibleValues: ['low','medium','high'] },
    { id: 'f8',  name: 'likesAutomation',      displayName: 'Нравится автоматизация',          type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f9',  name: 'interestedInSecurity', displayName: 'Интерес к безопасности',          type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f10', name: 'likesData',            displayName: 'Нравится работа с данными',       type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f11', name: 'prefersStability',     displayName: 'Предпочитает стабильность',       type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f12', name: 'likesChallenges',      displayName: 'Нравятся сложные задачи',         type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f13', name: 'detailLevel',          displayName: 'Внимание к деталям',              type: 'string', isInput: true,  isGoal: false, possibleValues: ['low','medium','high'] },
    { id: 'f14', name: 'creativeThinking',     displayName: 'Творческое мышление',             type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f15', name: 'likesOptimization',    displayName: 'Нравится оптимизация',            type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f16', name: 'interestedInHardware', displayName: 'Интерес к железу / инфраструктуре', type: 'string', isInput: true, isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f17', name: 'likesDocs',            displayName: 'Нравится писать документацию',   type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },
    { id: 'f18', name: 'likesTesting',         displayName: 'Нравится тестирование',           type: 'string', isInput: true,  isGoal: false, possibleValues: ['yes','no'] },

    // --- Производные промежуточные факты (Tier 1) ---
    { id: 'f20', name: 'technicalMindset',     displayName: 'Технический склад ума',           type: 'string', isInput: false, isGoal: false },
    { id: 'f21', name: 'creativeMindset',      displayName: 'Творческий склад ума',            type: 'string', isInput: false, isGoal: false },
    { id: 'f22', name: 'dataOrientedMindset',  displayName: 'Ориентация на данные',            type: 'string', isInput: false, isGoal: false },
    { id: 'f23', name: 'infraMindset',         displayName: 'Инфраструктурный склад ума',      type: 'string', isInput: false, isGoal: false },
    { id: 'f24', name: 'qualityMindset',       displayName: 'Ориентация на качество',          type: 'string', isInput: false, isGoal: false },
    { id: 'f25', name: 'securityMindset',      displayName: 'Ориентация на безопасность',      type: 'string', isInput: false, isGoal: false },
    { id: 'f26', name: 'teamOriented',         displayName: 'Командная ориентация',            type: 'string', isInput: false, isGoal: false },
    { id: 'f27', name: 'soloOriented',         displayName: 'Ориентация на самостоятельную работу', type: 'string', isInput: false, isGoal: false },

    // --- Производные факты потенциала (Tier 2) ---
    { id: 'f30', name: 'backendPotential',     displayName: 'Потенциал бэкендера',             type: 'string', isInput: false, isGoal: false },
    { id: 'f31', name: 'frontendPotential',    displayName: 'Потенциал фронтендера',           type: 'string', isInput: false, isGoal: false },
    { id: 'f32', name: 'fullstackPotential',   displayName: 'Потенциал фулстекера',            type: 'string', isInput: false, isGoal: false },
    { id: 'f33', name: 'devopsPotential',      displayName: 'Потенциал DevOps-инженера',       type: 'string', isInput: false, isGoal: false },
    { id: 'f34', name: 'dsPotential',          displayName: 'Потенциал Data Scientist',        type: 'string', isInput: false, isGoal: false },
    { id: 'f35', name: 'mlPotential',          displayName: 'Потенциал ML-инженера',           type: 'string', isInput: false, isGoal: false },
    { id: 'f36', name: 'securityPotential',    displayName: 'Потенциал специалиста по ИБ',     type: 'string', isInput: false, isGoal: false },
    { id: 'f37', name: 'designPotential',      displayName: 'Потенциал UI/UX-дизайнера',       type: 'string', isInput: false, isGoal: false },
    { id: 'f38', name: 'qaPotential',          displayName: 'Потенциал QA-инженера',           type: 'string', isInput: false, isGoal: false },
    { id: 'f39', name: 'dbaPotential',         displayName: 'Потенциал DBA',                   type: 'string', isInput: false, isGoal: false },

    // --- Целевой факт (заключение) ---
    { id: 'f50', name: 'role', displayName: 'Рекомендуемая роль в IT', type: 'string', isInput: false, isGoal: true },
  ],

  // ──────────────────────────────────────────────────────────────
  // ВОПРОСЫ
  // ──────────────────────────────────────────────────────────────
  questions: [
    { id: 'q1',  factName: 'likesMath',           order: 1,  text: 'Нравится ли вам математика, алгоритмы и точные науки?',              type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q2',  factName: 'likesDesign',          order: 2,  text: 'Нравится ли вам визуальный дизайн и эстетика интерфейсов?',          type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q3',  factName: 'likesPeople',          order: 3,  text: 'Нравится ли вам общение и взаимодействие с другими людьми?',         type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q4',  factName: 'logicStyle',           order: 4,  text: 'Как вы чаще всего решаете задачи?',                                  type: 'choice',  choices: [{label:'Логически и аналитически',value:'logical'},{label:'Творчески и нестандартно',value:'creative'},{label:'Системно по шагам',value:'systematic'}] },
    { id: 'q5',  factName: 'workStyle',            order: 5,  text: 'Как вы предпочитаете работать?',                                     type: 'choice',  choices: [{label:'Самостоятельно, в тишине',value:'solo'},{label:'В команде',value:'team'},{label:'По-разному — нет предпочтений',value:'mixed'}] },
    { id: 'q6',  factName: 'likesLearning',        order: 6,  text: 'Нравится ли вам постоянно изучать новые технологии и инструменты?',  type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q7',  factName: 'patienceLevel',        order: 7,  text: 'Как бы вы оценили свой уровень терпеливости при монотонной работе?', type: 'choice',  choices: [{label:'Низкий — быстро устаю',value:'low'},{label:'Средний',value:'medium'},{label:'Высокий — могу долго концентрироваться',value:'high'}] },
    { id: 'q8',  factName: 'likesAutomation',      order: 8,  text: 'Нравится ли вам автоматизировать рутинные процессы и писать скрипты?',type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q9',  factName: 'interestedInSecurity', order: 9,  text: 'Интересует ли вас кибербезопасность, взломы, уязвимости?',           type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q10', factName: 'likesData',            order: 10, text: 'Нравится ли вам работать с большими объёмами данных, таблицами, статистикой?', type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q11', factName: 'prefersStability',     order: 11, text: 'Вы предпочитаете стабильность и предсказуемость, а не постоянные изменения?', type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q12', factName: 'likesChallenges',      order: 12, text: 'Нравятся ли вам сложные задачи, которые требуют нестандартного решения?', type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q13', factName: 'detailLevel',          order: 13, text: 'Как бы вы оценили своё внимание к деталям?',                         type: 'choice',  choices: [{label:'Низкое — вижу картину целиком',value:'low'},{label:'Среднее',value:'medium'},{label:'Высокое — замечаю всё',value:'high'}] },
    { id: 'q14', factName: 'creativeThinking',     order: 14, text: 'Считаете ли вы себя творческим человеком?',                          type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q15', factName: 'likesOptimization',    order: 15, text: 'Нравится ли вам улучшать и оптимизировать существующие решения?',    type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q16', factName: 'interestedInHardware', order: 16, text: 'Интересует ли вас железо, сети, инфраструктура серверов?',           type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q17', factName: 'likesDocs',            order: 17, text: 'Нравится ли вам писать документацию и объяснять сложное простыми словами?', type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
    { id: 'q18', factName: 'likesTesting',         order: 18, text: 'Нравится ли вам искать баги и проверять, что всё работает корректно?', type: 'boolean', choices: [{label:'Да',value:'yes'},{label:'Нет',value:'no'}] },
  ],

  // ──────────────────────────────────────────────────────────────
  // ПРАВИЛА — 85 штук
  // ──────────────────────────────────────────────────────────────
  rules: [
    // ═══════════════════════════════════════════
    // TIER 1: Входные факты → Промежуточные (20 правил)
    // ═══════════════════════════════════════════

    // technicalMindset
    {
      id: 'r001', name: 'Тех. склад: математика + логика', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesMath',    operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',   operator: 'eq', value: 'logical' },
      ],
      action: { factName: 'technicalMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r002', name: 'Тех. склад: математика + сложные задачи', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesMath',       operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'technicalMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r003', name: 'Тех. склад: обучение + вызовы + логика', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesLearning',   operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'logicStyle',      operator: 'eq', value: 'logical' },
      ],
      action: { factName: 'technicalMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r004', name: 'Тех. склад: оптимизация + логика', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesOptimization', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',        operator: 'eq', value: 'logical' },
      ],
      action: { factName: 'technicalMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r005', name: 'Тех. склад: систематичность + обучение', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'logicStyle',    operator: 'eq', value: 'systematic' },
        { id: 'c2', factName: 'likesLearning', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'technicalMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // creativeMindset
    {
      id: 'r006', name: 'Творч. склад: дизайн + творчество', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesDesign',      operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'creativeThinking', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'creativeMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r007', name: 'Творч. склад: дизайн + творческий стиль', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesDesign', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',  operator: 'eq', value: 'creative' },
      ],
      action: { factName: 'creativeMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r008', name: 'Творч. склад: творчество + обучение + дизайн', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeThinking', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesLearning',    operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesDesign',      operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'creativeMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // dataOrientedMindset
    {
      id: 'r009', name: 'Данные: математика + данные', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesMath', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesData', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'dataOrientedMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r010', name: 'Данные: детали + данные', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesData',   operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'detailLevel', operator: 'eq', value: 'high' },
      ],
      action: { factName: 'dataOrientedMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r011', name: 'Данные: данные + логика', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesData',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle', operator: 'eq', value: 'logical' },
      ],
      action: { factName: 'dataOrientedMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // infraMindset
    {
      id: 'r012', name: 'Инфра: автоматизация + стабильность', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesAutomation',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'prefersStability', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'infraMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r013', name: 'Инфра: автоматизация + железо', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesAutomation',      operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'interestedInHardware', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'infraMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r014', name: 'Инфра: железо + стабильность', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'interestedInHardware', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'prefersStability',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'infraMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // qualityMindset
    {
      id: 'r015', name: 'Качество: тестирование + детали', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesTesting', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'detailLevel',  operator: 'eq', value: 'high' },
      ],
      action: { factName: 'qualityMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r016', name: 'Качество: тестирование + терпение', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesTesting',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'patienceLevel', operator: 'eq', value: 'high' },
      ],
      action: { factName: 'qualityMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // securityMindset
    {
      id: 'r017', name: 'Безопасность: ИБ-интерес + вызовы', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'interestedInSecurity', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges',      operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'securityMindset', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r018', name: 'Безопасность: ИБ-интерес + математика', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'interestedInSecurity', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesMath',            operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'securityMindset', value: 'yes' },
      tags: ['tier1'],
    },

    // teamOriented / soloOriented
    {
      id: 'r019', name: 'Командность: люди + команда', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesPeople', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'workStyle',   operator: 'eq', value: 'team' },
      ],
      action: { factName: 'teamOriented', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r020', name: 'Командность: люди + документация', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesPeople', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesDocs',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'teamOriented', value: 'yes' },
      tags: ['tier1'],
    },
    {
      id: 'r021', name: 'Одиночка: solo + вызовы', priority: 50, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'workStyle',       operator: 'eq', value: 'solo' },
        { id: 'c2', factName: 'likesChallenges', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'soloOriented', value: 'yes' },
      tags: ['tier1'],
    },

    // ═══════════════════════════════════════════
    // TIER 2: Промежуточные → Потенциал (30 правил)
    // ═══════════════════════════════════════════

    // backendPotential
    {
      id: 'r030', name: 'Бэкенд: тех. склад + одиночка', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'soloOriented',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'backendPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r031', name: 'Бэкенд: тех. склад + систематичность', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',       operator: 'eq', value: 'systematic' },
      ],
      action: { factName: 'backendPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r032', name: 'Бэкенд: тех. склад + терпение', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'patienceLevel',    operator: 'eq', value: 'high' },
      ],
      action: { factName: 'backendPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r033', name: 'Бэкенд: тех. склад + оптимизация + математика', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesOptimization', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesMath',         operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'backendPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // frontendPotential
    {
      id: 'r034', name: 'Фронтенд: тех. + творч. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'creativeMindset',  operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'frontendPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r035', name: 'Фронтенд: творч. склад + дизайн + обучение', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesDesign',     operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesLearning',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'frontendPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r036', name: 'Фронтенд: творч. + тех. + творч. стиль', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',       operator: 'eq', value: 'creative' },
        { id: 'c3', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'frontendPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // fullstackPotential
    {
      id: 'r037', name: 'Фулстек: оба потенциала', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'backendPotential',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'frontendPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'fullstackPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r038', name: 'Фулстек: тех. + обучение + команда', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesLearning',    operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'teamOriented',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'fullstackPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r039', name: 'Фулстек: фронтенд + команда + обучение', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'frontendPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'teamOriented',      operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesLearning',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'fullstackPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // devopsPotential
    {
      id: 'r040', name: 'DevOps: инфра + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'infraMindset',     operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'devopsPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r041', name: 'DevOps: инфра + автоматизация', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'infraMindset',    operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesAutomation', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'devopsPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r042', name: 'DevOps: оптимизация + инфра', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesOptimization', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'infraMindset',      operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'devopsPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r043', name: 'DevOps: систематичность + инфра', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'logicStyle',   operator: 'eq', value: 'systematic' },
        { id: 'c2', factName: 'infraMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'devopsPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // dsPotential
    {
      id: 'r044', name: 'Data Science: данные + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset',    operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'dsPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r045', name: 'Data Science: данные + математика', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesMath',           operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'dsPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r046', name: 'Data Science: данные + оптимизация', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesOptimization',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'dsPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // mlPotential
    {
      id: 'r047', name: 'ML: DS + тех. + математика', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dsPotential',      operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesMath',        operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'mlPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r048', name: 'ML: DS + вызовы + логика', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dsPotential',     operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'logicStyle',      operator: 'eq', value: 'logical' },
      ],
      action: { factName: 'mlPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r049', name: 'ML: данные + вызовы + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges',     operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'technicalMindset',    operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'mlPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // securityPotential
    {
      id: 'r050', name: 'ИБ: ИБ-склад + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'securityMindset',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'securityPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r051', name: 'ИБ: ИБ-склад + вызовы', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'securityMindset',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges',  operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'securityPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r052', name: 'ИБ: ИБ-интерес + тех. + вызовы', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'interestedInSecurity', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset',     operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesChallenges',      operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'securityPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // designPotential
    {
      id: 'r053', name: 'Дизайн: творч. + дизайн + команда', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesDesign',     operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'teamOriented',    operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'designPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r054', name: 'Дизайн: творч. + творч. стиль + люди', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'logicStyle',      operator: 'eq', value: 'creative' },
        { id: 'c3', factName: 'likesPeople',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'designPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r055', name: 'Дизайн: дизайн + люди + творчество', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesDesign',      operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesPeople',      operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'creativeThinking', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'designPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // qaPotential
    {
      id: 'r056', name: 'QA: качество + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'qualityMindset',   operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'qaPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r057', name: 'QA: качество + терпение', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'qualityMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'patienceLevel',  operator: 'eq', value: 'high' },
      ],
      action: { factName: 'qaPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r058', name: 'QA: тестирование + детали + тех. склад', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesTesting',     operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'detailLevel',      operator: 'eq', value: 'high' },
        { id: 'c3', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'qaPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // dbaPotential
    {
      id: 'r059', name: 'DBA: данные + инфра', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'infraMindset',        operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'dbaPotential', value: 'yes' },
      tags: ['tier2'],
    },
    {
      id: 'r060', name: 'DBA: данные + стабильность + детали', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'likesData',        operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'prefersStability', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'detailLevel',      operator: 'eq', value: 'high' },
      ],
      action: { factName: 'dbaPotential', value: 'yes' },
      tags: ['tier2'],
    },

    // ═══════════════════════════════════════════
    // TIER 3: Потенциал → Заключение / Роль (35 правил)
    // ═══════════════════════════════════════════

    // Priority 100 — наиболее специфичные пересечения
    {
      id: 'r070', name: 'ML + DS + математика → ML-инженер', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'mlPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'dsPotential', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesMath',   operator: 'eq', value: 'yes' },
        { id: 'c4', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'ML-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r071', name: 'DevSecOps: DevOps + ИБ + инфра', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'securityPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'infraMindset',      operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'devopsPotential',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DevSecOps-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r072', name: 'SDET: QA + DevOps + автоматизация', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'qaPotential',     operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'devopsPotential', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesAutomation', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'SDET-инженер (автоматизация тестирования)' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r073', name: 'Архитектор данных: бэкенд + данные + оптимизация', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'backendPotential',    operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesOptimization',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Архитектор данных / Data Engineer' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r074', name: 'Фронтенд/UI: фронт + дизайн', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'frontendPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'designPotential',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Frontend / UI-разработчик' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r075', name: 'Бэкенд + безопасность', priority: 100, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'backendPotential',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'securityMindset',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Бэкенд-разработчик (с уклоном в безопасность)' },
      tags: ['tier3', 'conclusion'],
    },

    // Priority 80 — основные специализации
    {
      id: 'r076', name: 'ML-инженер (математика)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'mlPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesMath',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'ML-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r077', name: 'Data Scientist (математика + данные)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dsPotential',         operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesMath',           operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Data Scientist' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r078', name: 'Специалист по ИБ (основной)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'securityPotential',    operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'interestedInSecurity', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Специалист по кибербезопасности' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r079', name: 'DevOps-инженер (инфра)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'devopsPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'infraMindset',    operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DevOps-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r080', name: 'UI/UX-дизайнер (основной)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'designPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesPeople',     operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'UI/UX-дизайнер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r081', name: 'DBA (данные + стабильность)', priority: 80, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dbaPotential',     operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'prefersStability', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DBA (Администратор баз данных)' },
      tags: ['tier3', 'conclusion'],
    },

    // Priority 60
    {
      id: 'r082', name: 'Фулстек (команда)', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'fullstackPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'teamOriented',       operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Фулстек-разработчик' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r083', name: 'QA-инженер (детали)', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'qaPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'detailLevel', operator: 'eq', value: 'high' },
      ],
      action: { factName: 'role', value: 'QA-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r084', name: 'DS (основной)', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dsPotential',         operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'dataOrientedMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Data Scientist' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r085', name: 'ML (основной)', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'mlPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'ML-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r086', name: 'DevOps (автоматизация)', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'devopsPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesAutomation', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DevOps-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r087', name: 'Фулстек + бэкенд', priority: 60, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'fullstackPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'backendPotential',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Фулстек-разработчик' },
      tags: ['tier3', 'conclusion'],
    },

    // Priority 40 — общие выводы
    {
      id: 'r088', name: 'Бэкенд (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'backendPotential',  operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'technicalMindset',  operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Бэкенд-разработчик' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r089', name: 'Фронтенд (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'frontendPotential', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'creativeMindset',   operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Фронтенд-разработчик' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r090', name: 'Фулстек (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'fullstackPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Фулстек-разработчик' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r091', name: 'ИБ (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'securityPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Специалист по кибербезопасности' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r092', name: 'DevOps (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'devopsPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DevOps-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r093', name: 'Дизайнер (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'designPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'UI/UX-дизайнер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r094', name: 'QA (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'qaPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'QA-инженер' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r095', name: 'DBA (общий)', priority: 40, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'dbaPotential', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'DBA (Администратор баз данных)' },
      tags: ['tier3', 'conclusion'],
    },

    // Priority 20 — запасные выводы
    {
      id: 'r096', name: 'Tech Lead / Developer Relations', priority: 20, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'teamOriented',     operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesDocs',        operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Tech Lead / Developer Relations' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r097', name: 'Технический менеджер (PM)', priority: 20, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'teamOriented',    operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Технический менеджер / Scrum Master' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r098', name: 'Алгоритмист/Research Engineer', priority: 20, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
        { id: 'c2', factName: 'likesChallenges',  operator: 'eq', value: 'yes' },
        { id: 'c3', factName: 'likesMath',        operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Research Engineer / Алгоритмист' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r099', name: 'Разработчик ПО (общий)', priority: 10, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'technicalMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Разработчик ПО (уточните специализацию)' },
      tags: ['tier3', 'conclusion'],
    },
    {
      id: 'r100', name: 'Творческая роль в IT', priority: 10, enabled: true, conditionLogic: 'AND',
      conditions: [
        { id: 'c1', factName: 'creativeMindset', operator: 'eq', value: 'yes' },
      ],
      action: { factName: 'role', value: 'Дизайнер / Менеджер продукта / Маркетолог в IT' },
      tags: ['tier3', 'conclusion'],
    },
  ],
};
