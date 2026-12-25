/**
 * ZCode Theme Manager - Glaze Porcelain & Chinese Classical Aesthetics Edition (v3.0.0)
 * Integrates dsh-glaze-theme (16 OKLCH Morandi palettes, 6 Oriental master presets,
 * panoramic canvas textures, seamless/deep/layered sidebar tones, composer/bubble/thinking
 * craft styles, 0% idle GPU) alongside the 10 classic Chinese presets &白描 line-art.
 * Preserves the official theme preference and does not access provider data.
 * MIT. Part of lbg2002/zcode-model-puller Linux extension.
 */
(() => {
  'use strict';
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const VERSION = '3.0.0';
  const STORAGE_KEY = 'zcode-puller-theme-v1';
  const SLOTS_STORAGE_KEY = 'zcode-puller-theme-slots-v1';
  const LEGACY_COLOR_KEYS = ['background', 'sidebar', 'panel', 'card', 'foreground', 'accent', 'border'];
  const EXTRA_COLOR_KEYS = ['keyword', 'function', 'string', 'comment', 'selection', 'cursor'];
  const COLOR_KEYS = [...LEGACY_COLOR_KEYS, ...EXTRA_COLOR_KEYS];
  const LABELS = {
    background: '宣纸 / 主背景',
    sidebar: '立轴 / 侧边栏',
    panel: '轩窗 / 面板顶栏',
    card: '笺纸 / 卡片容器',
    foreground: '松烟 / 正文文字',
    accent: '朱砂 / 强调主色',
    border: '阑干 / 边框线条',
    keyword: '语法 · 关键字',
    function: '语法 · 函数名',
    string: '语法 · 字符串',
    comment: '语法 · 批注注释',
    selection: '语法 · 选中背景',
    cursor: '语法 · 毫端光标',
  };

  // Map legacy v1.x Western preset IDs to their Chinese counterparts for seamless migration
  const LEGACY_PRESET_MAP = Object.freeze({
    'tokyo-night': 'zi-jin-zhu-qiang',
    'catppuccin-mocha': 'dun-huang-fei-tian',
    'github-dimmed': 'jiang-nan-yan-yu',
    'nord': 'song-yan-chen-xiang',
    'solarized-light': 'ru-yao-tian-qing',
    'paper': 'xuan-zhi-shu-juan',
  });

  // 100% Classical Chinese Aesthetic Presets (6 Dark + 4 Light) - Keys preserved for backward compatibility
  const PRESETS = Object.freeze({
    'mo-yun-han-xiang': {
      name: '墨韵寒香',
      desc: '玄青水墨 · 朱砂点梅与石青',
      poem: '疏影横斜水清浅，暗香浮动月黄昏',
      tag: '水墨暗色',
      mode: 'dark',
      pattern: 'mei-zhu',
      ornament: 'hui-wen',
      colors: {
        background: '#181C1D',
        sidebar: '#222627',
        panel: '#222627',
        card: '#2A2F30',
        foreground: '#E6E6E6',
        accent: '#E35C58',
        border: '#3A4142',
        keyword: '#E35C58',
        function: '#5C92B5',
        string: '#C4A671',
        comment: '#747B81',
        selection: '#3A4750',
        cursor: '#FFFFFF',
      },
    },
    'qian-li-jiang-shan': {
      name: '千里江山',
      desc: '青绿重彩 · 矿石绿与泥金绢本',
      poem: '江山千里望无垠，元气淋漓障犹湿',
      tag: '青绿暗色',
      mode: 'dark',
      pattern: 'shan-shui',
      ornament: 'hui-wen',
      colors: {
        background: '#252321',
        sidebar: '#1E1C1B',
        panel: '#1E1C1B',
        card: '#2B2724',
        foreground: '#F0E9D1',
        accent: '#5CB390',
        border: '#403933',
        keyword: '#5CB390',
        function: '#4A859E',
        string: '#DDAA55',
        comment: '#7C8770',
        selection: '#4D3E29',
        cursor: '#E58A3B',
      },
    },
    'zi-jin-zhu-qiang': {
      name: '紫禁朱墙',
      desc: '宫墙丹漆 · 琉璃金瓦与玄夜',
      poem: '金阙晓钟开万户，玉阶仙仗拥千官',
      tag: '宫廷暗色',
      mode: 'dark',
      pattern: 'chuang-hua',
      ornament: 'hui-wen',
      colors: {
        background: '#1D1718',
        sidebar: '#151112',
        panel: '#261E20',
        card: '#2E2426',
        foreground: '#F2E8DF',
        accent: '#D8524B',
        border: '#473538',
        keyword: '#E06B64',
        function: '#E5B35A',
        string: '#74B396',
        comment: '#8E7A7C',
        selection: '#4A2B2D',
        cursor: '#F2E8DF',
      },
    },
    'dun-huang-fei-tian': {
      name: '敦煌飞天',
      desc: '莫高窟影 · 赭石泥金与石绿',
      poem: '大漠孤烟凝壁彩，飞天曳带落天花',
      tag: '壁画暗色',
      mode: 'dark',
      pattern: 'xiang-yun',
      ornament: 'hui-wen',
      colors: {
        background: '#211B17',
        sidebar: '#191411',
        panel: '#2B231E',
        card: '#332923',
        foreground: '#EFE3D2',
        accent: '#DF7A4E',
        border: '#4A3B31',
        keyword: '#E5A952',
        function: '#6BA1C4',
        string: '#69B08B',
        comment: '#8F7E70',
        selection: '#493628',
        cursor: '#F5D6A7',
      },
    },
    'jiang-nan-yan-yu': {
      name: '江南烟雨',
      desc: '青砖黛瓦 · 烟雨朦胧与荷青',
      poem: '春水碧于天，画船听雨眠',
      tag: '黛瓦暗色',
      mode: 'dark',
      pattern: 'shui-bo',
      ornament: 'shuang-xian',
      colors: {
        background: '#1C2226',
        sidebar: '#161B1E',
        panel: '#242C31',
        card: '#2B343A',
        foreground: '#DAE3E8',
        accent: '#5FA8A0',
        border: '#3B474F',
        keyword: '#D48893',
        function: '#6EA4C8',
        string: '#8BB882',
        comment: '#788994',
        selection: '#2F434A',
        cursor: '#DAE3E8',
      },
    },
    'song-yan-chen-xiang': {
      name: '松烟沉香',
      desc: '寒松古墨 · 沉香木与冷玉青',
      poem: '松风吹解带，山月照弹琴',
      tag: '文房暗色',
      mode: 'dark',
      pattern: 'song-feng',
      ornament: 'shuang-xian',
      colors: {
        background: '#1D201D',
        sidebar: '#161916',
        panel: '#262A26',
        card: '#2E332E',
        foreground: '#E2E8E1',
        accent: '#76AA92',
        border: '#3D453D',
        keyword: '#76AA92',
        function: '#78A5B3',
        string: '#C8A46E',
        comment: '#7D887C',
        selection: '#334239',
        cursor: '#E2E8E1',
      },
    },
    'qing-hua-ci-ying': {
      name: '青花瓷影',
      desc: '瓷白与霁蓝 · 清雅明亮',
      poem: '白釉青花一火成，花从釉里透分明',
      tag: '古瓷浅色',
      mode: 'light',
      pattern: 'xiang-yun',
      ornament: 'hui-wen',
      colors: {
        background: '#FAFAFA',
        sidebar: '#F2F4F5',
        panel: '#F2F4F5',
        card: '#FFFFFF',
        foreground: '#1C2A39',
        accent: '#295C9D',
        border: '#DCE3E8',
        keyword: '#295C9D',
        function: '#1F83A3',
        string: '#C25E73',
        comment: '#889AA8',
        selection: '#D4E4F0',
        cursor: '#1C2A39',
      },
    },
    'xuan-zhi-shu-juan': {
      name: '宣纸书卷',
      desc: '泾县宣纸 · 松烟墨字与朱印',
      poem: '书卷多情似故人，晨昏忧乐每相亲',
      tag: '书卷浅色',
      mode: 'light',
      pattern: 'song-feng',
      ornament: 'shuang-xian',
      colors: {
        background: '#FAF6EE',
        sidebar: '#F0EAE0',
        panel: '#FDFBF6',
        card: '#FFFDF9',
        foreground: '#26221E',
        accent: '#C03F3C',
        border: '#DED5C5',
        keyword: '#B53835',
        function: '#2C5E8A',
        string: '#367A5E',
        comment: '#8A8072',
        selection: '#EFE2D0',
        cursor: '#26221E',
      },
    },
    'ru-yao-tian-qing': {
      name: '汝窑天青',
      desc: '雨过天青 · 冰裂纹釉与素肌玉骨',
      poem: '雨过天青云破处，这般颜色做将来',
      tag: '宋瓷浅色',
      mode: 'light',
      pattern: 'chuang-hua',
      ornament: 'hui-wen',
      colors: {
        background: '#F2F6F5',
        sidebar: '#E4ECEA',
        panel: '#F7FAFA',
        card: '#FFFFFF',
        foreground: '#203132',
        accent: '#3A8279',
        border: '#CADAD7',
        keyword: '#286B63',
        function: '#2E6E91',
        string: '#B35847',
        comment: '#738A88',
        selection: '#D5E7E4',
        cursor: '#203132',
      },
    },
    'yu-lu-ming-cha': {
      name: '玉露茗茶',
      desc: '狮峰新茗 · 嫩芽茶汤与竹影清风',
      poem: '竹下忘言对紫茶，全胜羽客醉流霞',
      tag: '春茗浅色',
      mode: 'light',
      pattern: 'mei-zhu',
      ornament: 'shuang-xian',
      colors: {
        background: '#F5F7F2',
        sidebar: '#E8EFE2',
        panel: '#FAFBF8',
        card: '#FFFFFF',
        foreground: '#223025',
        accent: '#488A57',
        border: '#CFDCD0',
        keyword: '#3A7848',
        function: '#35748D',
        string: '#BA7B32',
        comment: '#778A7A',
        selection: '#D7E8D8',
        cursor: '#223025',
      },
    },
  });

  /* ═══ dsh-glaze-theme ("瓷釉") 16 OKLCH Palettes & 6 Oriental Master Presets ═══ */
  const GLAZE_PALETTES = Object.freeze({
    ripple: {
      zh: '天青', en: 'Ripple', poem: '雨过天青云破处',
      accentL: 'oklch(48% 0.13 196)', accentD: 'oklch(75% 0.125 195)', morandi: '82, 162, 174',
      bgL: 'oklch(95.6% 0.019 194)', bgD: 'oklch(20% 0.02 195)',
      txL: 'oklch(24% 0.022 195)', txD: 'oklch(96% 0.01 195)',
      sfL: 'oklch(93.4% 0.023 194)', sfD: 'oklch(28% 0.02 195)',
      sf2L: 'oklch(90.6% 0.026 196)', sf2D: 'oklch(38% 0.02 195)',
      sbL: 'oklch(92.2% 0.025 195)', sbD: 'oklch(16.2% 0.022 195)', sbDeep: 'oklch(17% 0.024 198)',
      motionL: ['oklch(65% 0.145 196)', 'oklch(65% 0.14 236)', 'oklch(67% 0.135 160)'],
      motionD: ['oklch(75% 0.125 195)', 'oklch(76% 0.14 230)', 'oklch(77% 0.12 162)'],
    },
    mist: {
      zh: '黛蓝', en: 'Mist', poem: '山色有无中',
      accentL: 'oklch(48% 0.11 242)', accentD: 'oklch(73% 0.125 240)', morandi: '120, 152, 184',
      bgL: 'oklch(95.6% 0.018 238)', bgD: 'oklch(28% 0.02 240)',
      txL: 'oklch(24% 0.022 240)', txD: 'oklch(96% 0.01 240)',
      sfL: 'oklch(93.4% 0.022 238)', sfD: 'oklch(34% 0.02 240)',
      sf2L: 'oklch(90.6% 0.025 240)', sf2D: 'oklch(40% 0.02 240)',
      sbL: 'oklch(92.4% 0.024 238)', sbD: 'oklch(22.5% 0.022 240)', sbDeep: 'oklch(20% 0.022 240)',
      motionL: ['oklch(64% 0.145 240)', 'oklch(66% 0.135 200)', 'oklch(66% 0.125 288)'],
      motionD: ['oklch(72% 0.125 240)', 'oklch(74% 0.13 205)', 'oklch(74% 0.115 280)'],
    },
    cinnabar: {
      zh: '朱砂', en: 'Cinnabar', poem: '日出江花红胜火',
      accentL: 'oklch(50% 0.185 26)', accentD: 'oklch(73% 0.14 26)', morandi: '208, 92, 82',
      bgL: 'oklch(95.8% 0.017 34)', bgD: 'oklch(28% 0.02 25)',
      txL: 'oklch(24% 0.022 25)', txD: 'oklch(96% 0.01 25)',
      sfL: 'oklch(93.6% 0.021 32)', sfD: 'oklch(34% 0.02 25)',
      sf2L: 'oklch(90.8% 0.024 30)', sf2D: 'oklch(40% 0.02 25)',
      sbL: 'oklch(92.5% 0.023 32)', sbD: 'oklch(22.5% 0.022 25)', sbDeep: 'oklch(20% 0.024 25)',
      motionL: ['oklch(64% 0.19 26)', 'oklch(71% 0.155 72)', 'oklch(66% 0.16 346)'],
      motionD: ['oklch(72% 0.135 26)', 'oklch(76% 0.14 68)', 'oklch(73% 0.135 348)'],
    },
    petal: {
      zh: '桃夭', en: 'Petal', poem: '灼灼其华',
      accentL: 'oklch(50% 0.195 352)', accentD: 'oklch(75% 0.18 350)', morandi: '222, 128, 152',
      bgL: 'oklch(96.0% 0.018 352)', bgD: 'oklch(28% 0.02 350)',
      txL: 'oklch(24% 0.022 354)', txD: 'oklch(98% 0.01 350)',
      sfL: 'oklch(93.8% 0.023 352)', sfD: 'oklch(34% 0.02 350)',
      sf2L: 'oklch(91.0% 0.026 352)', sf2D: 'oklch(40% 0.02 350)',
      sbL: 'oklch(92.6% 0.025 352)', sbD: 'oklch(22.5% 0.022 350)', sbDeep: 'oklch(20.5% 0.024 350)',
      motionL: ['oklch(66% 0.19 352)', 'oklch(66% 0.145 308)', 'oklch(69% 0.15 28)'],
      motionD: ['oklch(75% 0.18 350)', 'oklch(75% 0.14 310)', 'oklch(76% 0.14 24)'],
    },
    sage: {
      zh: '竹青', en: 'Sage', poem: '绿竹猗猗',
      accentL: 'oklch(47.5% 0.118 118)', accentD: 'oklch(72.5% 0.125 116)', morandi: '132, 154, 86',
      bgL: 'oklch(95.8% 0.019 116)', bgD: 'oklch(20% 0.019 113)',
      txL: 'oklch(24% 0.022 116)', txD: 'oklch(96% 0.011 118)',
      sfL: 'oklch(93.6% 0.022 115)', sfD: 'oklch(27.9% 0.02 116)',
      sf2L: 'oklch(90.8% 0.025 115)', sf2D: 'oklch(34% 0.03 116)',
      sbL: 'oklch(92.4% 0.024 115)', sbD: 'oklch(16.2% 0.021 115)', sbDeep: 'oklch(17.5% 0.022 115)',
      motionL: ['oklch(65% 0.145 118)', 'oklch(70% 0.145 78)', 'oklch(65% 0.125 162)'],
      motionD: ['oklch(72.5% 0.125 116)', 'oklch(73% 0.13 82)', 'oklch(72% 0.115 156)'],
    },
    stone: {
      zh: '赭石', en: 'Stone', poem: '秋山敛余照',
      accentL: 'oklch(48% 0.09 28)', accentD: 'oklch(75% 0.125 30)', morandi: '176, 138, 126',
      bgL: 'oklch(95.6% 0.017 34)', bgD: 'oklch(20.1% 0.019 30)',
      txL: 'oklch(24% 0.022 29)', txD: 'oklch(95.9% 0.01 25)',
      sfL: 'oklch(93.5% 0.020 34)', sfD: 'oklch(27.9% 0.02 28)',
      sf2L: 'oklch(90.6% 0.022 34)', sf2D: 'oklch(33.9% 0.03 28)',
      sbL: 'oklch(92.2% 0.021 34)', sbD: 'oklch(16.4% 0.02 30)', sbDeep: 'oklch(18% 0.02 30)',
      motionL: ['oklch(64% 0.125 28)', 'oklch(68% 0.13 62)', 'oklch(64% 0.115 352)'],
      motionD: ['oklch(75% 0.125 30)', 'oklch(76% 0.13 62)', 'oklch(74% 0.12 355)'],
    },
    lapis: {
      zh: '青金', en: 'Lapis', poem: '碧海青天夜夜心',
      accentL: 'oklch(48% 0.15 256)', accentD: 'oklch(74% 0.115 255)', morandi: '68, 114, 184',
      bgL: 'oklch(95.7% 0.017 244)', bgD: 'oklch(23.1% 0.019 249)',
      txL: 'oklch(23% 0.022 249)', txD: 'oklch(96.1% 0.008 237)',
      sfL: 'oklch(93.5% 0.021 244)', sfD: 'oklch(30.1% 0.022 251)',
      sf2L: 'oklch(90.6% 0.025 245)', sf2D: 'oklch(35.9% 0.025 251)',
      sbL: 'oklch(92.4% 0.023 245)', sbD: 'oklch(18.5% 0.022 250)', sbDeep: 'oklch(18% 0.026 252)',
      motionL: ['oklch(62% 0.175 256)', 'oklch(65% 0.145 200)', 'oklch(70% 0.145 72)'],
      motionD: ['oklch(74% 0.115 255)', 'oklch(75% 0.12 204)', 'oklch(76% 0.115 72)'],
    },
    amber: {
      zh: '琥珀', en: 'Amber', poem: '玉碗盛来琥珀光',
      accentL: 'oklch(48.5% 0.135 66)', accentD: 'oklch(78% 0.12 70)', morandi: '184, 126, 48',
      bgL: 'oklch(96.0% 0.020 76)', bgD: 'oklch(26% 0.018 60)',
      txL: 'oklch(24% 0.022 72)', txD: 'oklch(95% 0.008 70)',
      sfL: 'oklch(93.8% 0.024 76)', sfD: 'oklch(32% 0.020 60)',
      sf2L: 'oklch(91.0% 0.027 74)', sf2D: 'oklch(38% 0.022 60)',
      sbL: 'oklch(92.6% 0.025 75)', sbD: 'oklch(21% 0.02 60)', sbDeep: 'oklch(20% 0.022 55)',
      motionL: ['oklch(68% 0.165 72)', 'oklch(65% 0.16 36)', 'oklch(68% 0.14 108)'],
      motionD: ['oklch(78% 0.12 70)', 'oklch(77% 0.125 38)', 'oklch(78% 0.115 104)'],
    },
    aurora: {
      zh: '落霞', en: 'Afterglow', poem: '落霞与孤鹜齐飞',
      accentL: 'oklch(48.5% 0.155 48)', accentD: 'oklch(80% 0.135 68)', morandi: '212, 138, 86',
      bgL: 'oklch(95.9% 0.019 62)', bgD: 'oklch(24.5% 0.008 70)',
      txL: 'oklch(24% 0.018 64)', txD: 'oklch(95% 0.005 72)',
      sfL: 'oklch(93.7% 0.023 58)', sfD: 'oklch(30.5% 0.01 70)',
      sf2L: 'oklch(90.9% 0.026 56)', sf2D: 'oklch(36.5% 0.012 70)',
      sbL: 'oklch(92.5% 0.024 58)', sbD: 'oklch(19.5% 0.012 70)', sbDeep: 'oklch(19% 0.014 68)',
      motionL: ['oklch(68% 0.175 44)', 'oklch(65% 0.165 344)', 'oklch(66% 0.13 212)'],
      motionD: ['oklch(79% 0.135 52)', 'oklch(77% 0.135 348)', 'oklch(76% 0.115 210)'],
    },
    lavender: {
      zh: '青莲', en: 'Lavender', poem: '清水出芙蓉',
      accentL: 'oklch(49% 0.14 295)', accentD: 'oklch(75% 0.12 295)', morandi: '154, 128, 192',
      bgL: 'oklch(95.8% 0.019 294)', bgD: 'oklch(26% 0.02 295)',
      txL: 'oklch(24% 0.022 295)', txD: 'oklch(96% 0.012 295)',
      sfL: 'oklch(93.6% 0.023 294)', sfD: 'oklch(32% 0.022 295)',
      sf2L: 'oklch(90.8% 0.026 294)', sf2D: 'oklch(38% 0.024 295)',
      sbL: 'oklch(92.4% 0.024 294)', sbD: 'oklch(21% 0.022 295)', sbDeep: 'oklch(20% 0.024 295)',
      motionL: ['oklch(64% 0.155 295)', 'oklch(65% 0.135 245)', 'oklch(66% 0.155 334)'],
      motionD: ['oklch(75% 0.12 295)', 'oklch(75% 0.115 250)', 'oklch(76% 0.13 332)'],
    },
    lanting: {
      zh: '兰亭', en: 'Lanting', poem: '茂林修竹 · 墨韵生香',
      accentL: 'oklch(48% 0.155 27)', accentD: 'oklch(73% 0.14 35)', morandi: '164, 126, 98',
      bgL: 'oklch(95.8% 0.020 82)', bgD: 'oklch(21.5% 0.012 250)',
      txL: 'oklch(23% 0.018 65)', txD: 'oklch(95.5% 0.01 85)',
      sfL: 'oklch(93.4% 0.024 80)', sfD: 'oklch(28% 0.014 248)',
      sf2L: 'oklch(90.6% 0.027 78)', sf2D: 'oklch(34% 0.015 248)',
      sbL: 'oklch(92.2% 0.025 80)', sbD: 'oklch(17.5% 0.014 250)', sbDeep: 'oklch(18.5% 0.015 55)',
      motionL: ['oklch(64% 0.18 28)', 'oklch(63% 0.12 215)', 'oklch(65% 0.13 150)'],
      motionD: ['oklch(73% 0.14 35)', 'oklch(74% 0.115 215)', 'oklch(72% 0.105 155)'],
    },
    qianli: {
      zh: '千里', en: 'Qianli', poem: '青绿设色 · 江山如画',
      accentL: 'oklch(47.5% 0.125 174)', accentD: 'oklch(75% 0.125 176)', morandi: '68, 148, 136',
      bgL: 'oklch(95.6% 0.020 158)', bgD: 'oklch(21% 0.024 195)',
      txL: 'oklch(23% 0.022 180)', txD: 'oklch(95.5% 0.01 170)',
      sfL: 'oklch(93.3% 0.024 162)', sfD: 'oklch(28% 0.025 196)',
      sf2L: 'oklch(90.4% 0.027 166)', sf2D: 'oklch(35% 0.026 196)',
      sbL: 'oklch(92.0% 0.025 164)', sbD: 'oklch(16.8% 0.025 198)', sbDeep: 'oklch(18.5% 0.028 215)',
      motionL: ['oklch(64% 0.16 166)', 'oklch(63% 0.16 238)', 'oklch(68% 0.15 74)'],
      motionD: ['oklch(75% 0.125 170)', 'oklch(74% 0.13 235)', 'oklch(76% 0.115 74)'],
    },
    dunhuang: {
      zh: '敦煌', en: 'Dunhuang', poem: '飞天壁画 · 岩彩泥金',
      accentL: 'oklch(48.5% 0.15 38)', accentD: 'oklch(76% 0.135 52)', morandi: '198, 126, 68',
      bgL: 'oklch(95.6% 0.022 72)', bgD: 'oklch(22% 0.02 45)',
      txL: 'oklch(24% 0.025 45)', txD: 'oklch(95.5% 0.012 78)',
      sfL: 'oklch(93.3% 0.026 70)', sfD: 'oklch(29% 0.022 45)',
      sf2L: 'oklch(90.4% 0.028 68)', sf2D: 'oklch(35.5% 0.024 46)',
      sbL: 'oklch(92.0% 0.026 69)', sbD: 'oklch(17.8% 0.022 44)', sbDeep: 'oklch(19.5% 0.026 38)',
      motionL: ['oklch(65% 0.18 36)', 'oklch(65% 0.15 188)', 'oklch(70% 0.15 78)'],
      motionD: ['oklch(76% 0.135 42)', 'oklch(74% 0.125 190)', 'oklch(78% 0.125 78)'],
    },
    zijin: {
      zh: '丹宸', en: 'Imperial', poem: '紫禁宫墙 · 朱漆赤金',
      accentL: 'oklch(48% 0.18 26)', accentD: 'oklch(74% 0.145 34)', morandi: '186, 78, 66',
      bgL: 'oklch(95.8% 0.018 55)', bgD: 'oklch(21% 0.02 24)',
      txL: 'oklch(23% 0.022 25)', txD: 'oklch(95.5% 0.01 65)',
      sfL: 'oklch(93.5% 0.022 48)', sfD: 'oklch(28% 0.022 24)',
      sf2L: 'oklch(90.6% 0.025 44)', sf2D: 'oklch(34.5% 0.024 25)',
      sbL: 'oklch(92.2% 0.023 46)', sbD: 'oklch(16.8% 0.022 24)', sbDeep: 'oklch(21% 0.042 24)',
      motionL: ['oklch(63% 0.20 26)', 'oklch(70% 0.16 76)', 'oklch(63% 0.15 235)'],
      motionD: ['oklch(74% 0.145 30)', 'oklch(78% 0.13 74)', 'oklch(73% 0.12 232)'],
    },
    tingzhu: {
      zh: '听竹', en: 'Bamboo', poem: '江南烟雨 · 苍竹素绢',
      accentL: 'oklch(48% 0.125 144)', accentD: 'oklch(74% 0.125 142)', morandi: '88, 152, 114',
      bgL: 'oklch(95.8% 0.019 145)', bgD: 'oklch(21% 0.02 148)',
      txL: 'oklch(23% 0.022 145)', txD: 'oklch(95.5% 0.01 142)',
      sfL: 'oklch(93.5% 0.023 144)', sfD: 'oklch(28% 0.022 148)',
      sf2L: 'oklch(90.6% 0.026 144)', sf2D: 'oklch(34.5% 0.024 148)',
      sbL: 'oklch(92.2% 0.024 144)', sbD: 'oklch(16.8% 0.022 148)', sbDeep: 'oklch(18.2% 0.024 148)',
      motionL: ['oklch(65% 0.16 144)', 'oklch(65% 0.13 206)', 'oklch(68% 0.13 62)'],
      motionD: ['oklch(74% 0.125 144)', 'oklch(74% 0.115 204)', 'oklch(76% 0.11 66)'],
    },
    ruyao: {
      zh: '汝窑', en: 'Ruyao', poem: '天青铁足 · 宋韵极简',
      accentL: 'oklch(48% 0.105 206)', accentD: 'oklch(75% 0.11 205)', morandi: '102, 154, 168',
      bgL: 'oklch(95.6% 0.020 202)', bgD: 'oklch(21.5% 0.018 212)',
      txL: 'oklch(24% 0.020 210)', txD: 'oklch(95.5% 0.008 205)',
      sfL: 'oklch(93.4% 0.024 202)', sfD: 'oklch(28.5% 0.02 212)',
      sf2L: 'oklch(90.6% 0.026 202)', sf2D: 'oklch(35% 0.022 212)',
      sbL: 'oklch(92.0% 0.024 202)', sbD: 'oklch(17.2% 0.018 212)', sbDeep: 'oklch(18.8% 0.02 215)',
      motionL: ['oklch(66% 0.13 202)', 'oklch(67% 0.13 352)', 'oklch(66% 0.12 172)'],
      motionD: ['oklch(75% 0.11 204)', 'oklch(75% 0.105 352)', 'oklch(75% 0.105 174)'],
    },
  });

  const GLAZE_TO_CLASSIC_PRESET = Object.freeze({
    ripple: 'jiang-nan-yan-yu',
    mist: 'mo-yun-han-xiang',
    cinnabar: 'zi-jin-zhu-qiang',
    petal: 'zi-jin-zhu-qiang',
    sage: 'song-yan-chen-xiang',
    stone: 'dun-huang-fei-tian',
    lapis: 'qing-hua-ci-ying',
    amber: 'dun-huang-fei-tian',
    aurora: 'dun-huang-fei-tian',
    lavender: 'jiang-nan-yan-yu',
    lanting: 'xuan-zhi-shu-juan',
    qianli: 'qian-li-jiang-shan',
    dunhuang: 'dun-huang-fei-tian',
    zijin: 'zi-jin-zhu-qiang',
    tingzhu: 'yu-lu-ming-cha',
    ruyao: 'ru-yao-tian-qing',
  });

  const GLAZE_MASTER_PRESETS = Object.freeze({
    lanting: {
      id: 'lanting',
      name: '兰亭水墨',
      desc: '沉檀深栏 · 宣纸素笺 · 墨卷朱批楷书',
      variant: 'lanting',
      sidebarTone: 'deep',
      canvasPattern: 'xuan-paper',
      thinkingStyle: 'scroll-note',
      thinkingKaiti: true,
      composerStyle: 'xuan-scroll',
      sendButtonStyle: 'seal',
      bubbleStyle: 'letter-paper',
      font: 'kai',
      pattern: 'mei-zhu',
      ornament: 'hui-wen',
    },
    qianli: {
      id: 'qianli',
      name: '千里江山',
      desc: '无界长卷 · 青绿泥金 · 竹简经折',
      variant: 'qianli',
      sidebarTone: 'seamless',
      canvasPattern: 'landscape',
      thinkingStyle: 'bamboo-slip',
      thinkingKaiti: true,
      composerStyle: 'xuan-scroll',
      sendButtonStyle: 'jade-pill',
      bubbleStyle: 'glaze',
      font: 'serif',
      pattern: 'shan-shui',
      ornament: 'hui-wen',
    },
    dunhuang: {
      id: 'dunhuang',
      name: '敦煌飞天',
      desc: '岩彩流金 · 祥云瑞霭 · 文武双线框',
      variant: 'dunhuang',
      sidebarTone: 'layered',
      canvasPattern: 'cloud',
      thinkingStyle: 'scroll-note',
      thinkingKaiti: false,
      composerStyle: 'imperial-seal',
      sendButtonStyle: 'seal',
      bubbleStyle: 'letter-paper',
      font: 'serif',
      pattern: 'xiang-yun',
      ornament: 'hui-wen',
    },
    zijin: {
      id: 'zijin',
      name: '紫禁丹宸',
      desc: '朱漆深栏 · 宫格窗棂 · 朱印方章',
      variant: 'zijin',
      sidebarTone: 'deep',
      canvasPattern: 'lattice',
      thinkingStyle: 'scroll-note',
      thinkingKaiti: false,
      composerStyle: 'imperial-seal',
      sendButtonStyle: 'seal',
      bubbleStyle: 'letter-paper',
      font: 'serif',
      pattern: 'chuang-hua',
      ornament: 'hui-wen',
    },
    tingzhu: {
      id: 'tingzhu',
      name: '江南听竹',
      desc: '无界烟雨 · 苍竹远山 · 水墨细框',
      variant: 'tingzhu',
      sidebarTone: 'seamless',
      canvasPattern: 'landscape',
      thinkingStyle: 'bamboo-slip',
      thinkingKaiti: true,
      composerStyle: 'porcelain',
      sendButtonStyle: 'jade-pill',
      bubbleStyle: 'ink-outline',
      font: 'kai',
      pattern: 'shui-bo',
      ornament: 'shuang-xian',
    },
    ruyao: {
      id: 'ruyao',
      name: '宋韵汝窑',
      desc: '无界天青 · 冰裂开片 · 极简禅意',
      variant: 'ruyao',
      sidebarTone: 'seamless',
      canvasPattern: 'lattice',
      thinkingStyle: 'zen-line',
      thinkingKaiti: false,
      composerStyle: 'porcelain',
      sendButtonStyle: 'jade-pill',
      bubbleStyle: 'glaze',
      font: 'serif',
      pattern: 'chuang-hua',
      ornament: 'shuang-xian',
    },
  });

  const ENGINES = Object.freeze(['classic', 'glaze']);
  const GLAZE_MODES = Object.freeze(['dark', 'light']);
  const SIDEBAR_TONES = Object.freeze({
    layered: { name: '分明书案', desc: '经典双栏层次，带柔和分隔线' },
    deep: { name: '沉檀深栏', desc: '深邃沉稳侧栏，衬托亮/暗对话区' },
    seamless: { name: '无界通透', desc: '侧栏与对话区底纹全贯通，浑然一体' },
  });
  const CANVAS_PATTERNS = Object.freeze({
    ambience: { name: '四隅流光', desc: '静谧瓷釉多向柔光晕染（0% 空载 GPU）' },
    'xuan-paper': { name: '宣纸洒金', desc: '淡雅宣纸横纹与金箔微点' },
    landscape: { name: '远山含黛', desc: '底部层峦叠嶂静态山水剪影' },
    lattice: { name: '宋锦冰裂', desc: '雅致几何窗格与宋瓷开片纹' },
    cloud: { name: '祥云瑞霭', desc: '敦煌古卷流云纹饰' },
    none: { name: '纯净素色', desc: '关闭全景底纹，保留纯色桌面' },
  });
  const SURFACE_MODES = Object.freeze({
    glaze: { name: '瓷釉零模糊', desc: '零显卡开销 · 1px 高光与柔影（推荐）' },
    frosted: { name: '轻雾毛玻璃', desc: '侧栏与输入卡启用静态毛玻璃通透质感' },
  });
  const COMPOSER_STYLES = Object.freeze({
    native: { name: '官方原貌', desc: '保持 ZCode 原生输入框样式' },
    porcelain: { name: '温润瓷砚', desc: '柔光瓷边与淡雅环晕' },
    'xuan-scroll': { name: '花笺四角', desc: '文人花笺四隅直角装裱线' },
    'imperial-seal': { name: '文武双线', desc: '古籍善本双线边框' },
    'floating-jade': { name: '悬浮流云', desc: '大圆角悬浮玉石质感' },
  });
  const SEND_BUTTON_STYLES = Object.freeze({
    round: { name: '圆融明珠' },
    seal: { name: '朱印方章' },
    'jade-pill': { name: '温玉圆方' },
  });
  const BUBBLE_STYLES = Object.freeze({
    glaze: { name: '瓷釉柔框' },
    'letter-paper': { name: '素笺批注' },
    'ink-outline': { name: '水墨细框' },
  });
  const THINKING_STYLES = Object.freeze({
    native: { name: '官方原生' },
    'scroll-note': { name: '墨卷朱批' },
    'bamboo-slip': { name: '竹简经折' },
    'zen-line': { name: '极简禅意' },
  });

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function oklchToHex(spec) {
    const m = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)\s*\)/i.exec(String(spec || ''));
    if (!m) return '#808080';
    const L = Number(m[1]) / 100;
    const C = Number(m[2]);
    const H = (Number(m[3]) * Math.PI) / 180;
    const a = C * Math.cos(H);
    const b = C * Math.sin(H);
    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    const l = l_ * l_ * l_;
    const mc = m_ * m_ * m_;
    const s = s_ * s_ * s_;
    const lr = clamp01(+4.0767416621 * l - 3.3077115913 * mc + 0.2309699292 * s);
    const lg = clamp01(-1.2684380046 * l + 2.6097574011 * mc - 0.3413193965 * s);
    const lb = clamp01(-0.0041960863 * l - 0.7034186147 * mc + 1.7076147010 * s);
    const compand = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * (c ** (1 / 2.4)) - 0.055);
    const toHex = (c) => Math.round(clamp01(compand(c)) * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(lr)}${toHex(lg)}${toHex(lb)}`;
  }

  function glazeColorsFor(variantId, mode) {
    const p = GLAZE_PALETTES[variantId] || GLAZE_PALETTES.ripple;
    const dark = mode !== 'light';
    const bg = oklchToHex(dark ? p.bgD : p.bgL);
    const sb = oklchToHex(dark ? p.sbD : p.sbL);
    const sf = oklchToHex(dark ? p.sfD : p.sfL);
    const sf2 = oklchToHex(dark ? p.sf2D : p.sf2L);
    const tx = oklchToHex(dark ? p.txD : p.txL);
    const ac = oklchToHex(dark ? p.accentD : p.accentL);
    const motion = dark ? p.motionD : p.motionL;
    const m1 = oklchToHex(motion[0]);
    const m2 = oklchToHex(motion[1]);
    const m3 = oklchToHex(motion[2]);
    const [mr, mg, mb] = p.morandi.split(',').map((x) => Number(x.trim()));
    const blend = (c, base, w) => {
      const p1 = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      const p2 = [1, 3, 5].map((i) => parseInt(base.slice(i, i + 2), 16));
      return (
        '#' +
        [0, 1, 2]
          .map((i) => Math.round(p1[i] * w + p2[i] * (1 - w)).toString(16).padStart(2, '0').toUpperCase())
          .join('')
      );
    };
    const morandiHex = '#' + [mr, mg, mb].map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0').toUpperCase()).join('');
    return {
      background: bg,
      sidebar: sb,
      panel: sf,
      card: dark ? sf : blend('#FFFFFF', sf, 0.72),
      foreground: tx,
      accent: ac,
      border: blend(morandiHex, bg, dark ? 0.34 : 0.38),
      keyword: m1,
      function: m2,
      string: m3,
      comment: blend(tx, bg, 0.45),
      selection: blend(ac, bg, dark ? 0.28 : 0.22),
      cursor: tx,
    };
  }

  // Traditional Chinese Line-Art Drawings (白描勾勒意境画)
  const PATTERNS = Object.freeze({
    'shan-shui': {
      name: '远山云水',
      desc: '宋式白描层峦、流云与江舟水波',
      seal: '山河',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round">
          <path d="M20 265 Q110 150 210 235 T395 165 T560 225 L635 190" stroke-width="1.8" opacity="0.72"/>
          <path d="M85 275 Q185 110 305 215 T515 125 L635 205" stroke-width="1.3" opacity="0.55"/>
          <path d="M220 280 Q335 165 445 245 T630 185" stroke-width="1.1" opacity="0.45"/>
          <circle cx="485" cy="68" r="24" stroke-width="1.4" opacity="0.62"/>
          <path d="M420 82 C445 72, 468 72, 495 80 C520 88, 548 86, 575 76" stroke-width="1.2" opacity="0.58"/>
          <path d="M135 96 C160 86, 185 88, 205 95 C228 102, 252 100, 275 90" stroke-width="1.1" opacity="0.42"/>
          <path d="M358 142 L375 125 L392 142 M363 142 L363 158 L387 158 L387 142" stroke-width="1.2" opacity="0.65"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.38">
          <path d="M40 282 Q130 274 220 282 T400 282 T580 282" stroke-width="1" stroke-dasharray="10 6"/>
          <path d="M90 292 Q190 285 290 292 T490 292" stroke-width="0.9" stroke-dasharray="6 8"/>
          <path d="M245 268 Q265 262 288 268 L280 273 L252 273 Z" stroke-width="1.1"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.68">
          <path d="M-10 380 Q65 270 145 350 T290 280" stroke-width="1.6"/>
          <path d="M15 405 Q105 295 195 365 T290 325" stroke-width="1.2" opacity="0.75"/>
          <circle cx="215" cy="195" r="16" stroke-width="1.2" opacity="0.6"/>
          <path d="M155 210 C180 202, 205 204, 235 212" stroke-width="1.1"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.35">
          <path d="M10 408 Q90 400 170 408 T275 408" stroke-width="1" stroke-dasharray="8 5"/>
        </g>
      </svg>`,
    },
    'mei-zhu': {
      name: '寒梅修竹',
      desc: '折枝寒梅、风竹疏影与五瓣梅萼白描',
      seal: '清雅',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${fg}" stroke-linecap="round" stroke-linejoin="round" opacity="0.48">
          <path d="M635 265 C540 215, 455 160, 340 145 C275 136, 215 102, 165 65" stroke-width="2.1"/>
          <path d="M465 182 C425 140, 385 98, 330 68" stroke-width="1.4"/>
          <path d="M385 153 C345 185, 295 208, 240 218" stroke-width="1.2"/>
          <path d="M555 295 L575 40 M565 168 L585 168 M559 235 L579 235" stroke-width="1.5"/>
          <path d="M570 112 Q602 96 622 108 Q595 118 570 112 Z" stroke-width="1.1"/>
          <path d="M565 155 Q530 138 510 152 Q538 162 565 155 Z" stroke-width="1.1"/>
        </g>
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.82">
          <circle cx="340" cy="145" r="10" stroke-width="1.5"/>
          <circle cx="340" cy="131" r="6" stroke-width="1.2"/><circle cx="353" cy="140" r="6" stroke-width="1.2"/>
          <circle cx="348" cy="155" r="6" stroke-width="1.2"/><circle cx="332" cy="155" r="6" stroke-width="1.2"/>
          <circle cx="327" cy="140" r="6" stroke-width="1.2"/>
          <circle cx="242" cy="112" r="8" stroke-width="1.4"/>
          <circle cx="242" cy="100" r="5" stroke-width="1.1"/><circle cx="253" cy="108" r="5" stroke-width="1.1"/>
          <circle cx="249" cy="121" r="5" stroke-width="1.1"/><circle cx="235" cy="121" r="5" stroke-width="1.1"/>
          <circle cx="231" cy="108" r="5" stroke-width="1.1"/>
          <circle cx="330" cy="68" r="5" stroke-width="1.4"/>
          <circle cx="282" cy="198" r="4.5" stroke-width="1.3"/>
          <circle cx="192" cy="84" r="4" stroke-width="1.3"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${fg}" stroke-linecap="round" opacity="0.45">
          <path d="M0 365 C75 320, 145 265, 225 225" stroke-width="1.8"/>
          <path d="M105 305 C135 260, 165 225, 210 190" stroke-width="1.2"/>
          <path d="M38 420 L55 180 M44 300 L60 300" stroke-width="1.4"/>
          <path d="M50 240 Q82 225 98 236 Q74 246 50 240 Z" stroke-width="1.1"/>
        </g>
        <g stroke="${accent}" stroke-linecap="round" opacity="0.8">
          <circle cx="155" cy="262" r="7" stroke-width="1.4"/>
          <circle cx="155" cy="251" r="4.5" stroke-width="1.1"/><circle cx="165" cy="258" r="4.5" stroke-width="1.1"/>
          <circle cx="161" cy="269" r="4.5" stroke-width="1.1"/><circle cx="149" cy="269" r="4.5" stroke-width="1.1"/>
          <circle cx="145" cy="258" r="4.5" stroke-width="1.1"/>
          <circle cx="210" cy="190" r="4.5" stroke-width="1.3"/>
        </g>
      </svg>`,
    },
    'xiang-yun': {
      name: '祥云瑞鹤',
      desc: '敦煌卷草流云纹与仙鹤展翅勾线',
      seal: '瑞云',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
          <path d="M390 215 C365 215, 355 192, 378 184 C382 162, 415 158, 428 176 C448 164, 476 178, 468 200 C488 202, 488 222, 465 224 L375 224 C345 224, 325 238, 295 238" stroke-width="1.6"/>
          <path d="M402 200 C412 192, 426 196, 422 206 C418 212, 408 210, 410 203" stroke-width="1.3"/>
          <path d="M180 258 C160 258, 152 240, 170 234 C174 216, 200 214, 212 228 C228 220, 248 232, 242 248 L165 248 C140 248, 122 260, 95 260" stroke-width="1.4"/>
          <path d="M475 110 Q510 75 548 92 Q522 108 498 118 Q535 122 565 142 Q524 142 492 128 L452 145" stroke-width="1.5"/>
          <path d="M498 118 L468 96 L448 99" stroke-width="1.4"/>
          <path d="M310 88 Q338 62 368 75 Q348 88 328 96 Q356 99 380 115 Q348 115 322 104 L292 118" stroke-width="1.3"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.38">
          <path d="M250 165 C285 152, 325 152, 360 165" stroke-width="1.1" stroke-dasharray="8 6"/>
          <path d="M435 255 C485 242, 545 242, 595 255" stroke-width="1.1" stroke-dasharray="10 6"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.68">
          <path d="M65 355 C45 355, 38 335, 58 328 C62 310, 90 308, 102 322 C118 312, 142 324, 136 342 L55 342 C32 342, 18 354, 0 354" stroke-width="1.5"/>
          <path d="M145 265 Q175 238 205 250 Q185 262 165 270 Q195 274 218 288 Q186 288 160 278 L132 290" stroke-width="1.4"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.32">
          <path d="M30 388 C95 376, 165 376, 235 388" stroke-width="1" stroke-dasharray="8 6"/>
        </g>
      </svg>`,
    },
    'chuang-hua': {
      name: '轩窗回纹',
      desc: '江南园林海棠花窗、回字纹与汝窑冰裂纹',
      seal: '轩窗',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${accent}" stroke-linecap="square" stroke-linejoin="miter" opacity="0.68">
          <rect x="430" y="70" width="160" height="160" rx="2" stroke-width="1.6"/>
          <rect x="438" y="78" width="144" height="144" rx="1" stroke-width="1"/>
          <path d="M438 150 H475 M545 150 H582 M510 78 V115 M510 185 V222" stroke-width="1.3"/>
          <polygon points="510,110 550,150 510,190 470,150" stroke-width="1.4"/>
          <circle cx="510" cy="150" r="18" stroke-width="1.2"/>
          <path d="M446 86 h22 v16 h-14 v-8 h6 M574 86 h-22 v16 h14 v-8 h-6 M446 214 h22 v-16 h-14 v8 h6 M574 214 h-22 v-16 h14 v8 h-6" stroke-width="1.2"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.36">
          <path d="M310 195 L355 165 L395 182 L430 150 M355 165 L342 120 L388 95 L430 112 M395 182 L382 238 L430 222" stroke-width="1"/>
          <path d="M250 245 L310 195 L335 255 L280 278 Z" stroke-width="1"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${accent}" stroke-linecap="square" opacity="0.65">
          <rect x="50" y="250" width="180" height="120" stroke-width="1.4"/>
          <polygon points="140,262 188,310 140,358 92,310" stroke-width="1.2"/>
          <circle cx="140" cy="310" r="16" stroke-width="1.1"/>
          <path d="M58 258 h18 v14 h-12 v-7 h5 M222 258 h-18 v14 h12 v-7 h-5 M58 362 h18 v-14 h-12 v7 h5 M222 362 h-18 v-14 h12 v7 h-5" stroke-width="1.1"/>
        </g>
        <g stroke="${fg}" opacity="0.3">
          <path d="M20 392 H260" stroke-width="1" stroke-dasharray="12 4"/>
        </g>
      </svg>`,
    },
    'shui-bo': {
      name: '曲水荷风',
      desc: '白描荷叶莲瓣、同心水波纹与双鲤戏水',
      seal: '听荷',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.74">
          <path d="M470 220 C425 215, 395 185, 415 162 C435 142, 485 138, 525 152 C565 165, 578 198, 542 216 C518 228, 492 224, 470 220 Z" stroke-width="1.5"/>
          <path d="M482 186 L440 165 M482 186 L485 146 M482 186 L532 162 M482 186 L545 198 M482 186 L482 285" stroke-width="1.1"/>
          <path d="M355 175 C355 142, 372 118, 372 118 C372 118, 389 142, 389 175 Z" stroke-width="1.4"/>
          <path d="M355 175 C334 152, 336 128, 336 128 C354 136, 366 155, 372 175" stroke-width="1.3"/>
          <path d="M389 175 C410 152, 408 128, 408 128 C390 136, 378 155, 372 175" stroke-width="1.3"/>
          <path d="M372 175 L372 285" stroke-width="1.3"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.42">
          <ellipse cx="372" cy="255" rx="68" ry="14" stroke-width="1.1" stroke-dasharray="18 8"/>
          <ellipse cx="482" cy="265" rx="92" ry="18" stroke-width="1" stroke-dasharray="22 10"/>
          <path d="M245 235 Q272 222 296 235 Q272 248 245 235 Z M296 235 L312 226 M296 235 L312 244" stroke-width="1.2"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${accent}" stroke-linecap="round" stroke-linejoin="round" opacity="0.7">
          <path d="M140 310 C140 278, 156 255, 156 255 C156 255, 172 278, 172 310 Z" stroke-width="1.4"/>
          <path d="M140 310 C122 290, 124 268, 124 268 C140 276, 150 292, 156 310" stroke-width="1.2"/>
          <path d="M172 310 C190 290, 188 268, 188 268 C172 276, 162 292, 156 310" stroke-width="1.2"/>
          <path d="M156 310 L156 395" stroke-width="1.2"/>
        </g>
        <g stroke="${fg}" stroke-linecap="round" opacity="0.38">
          <ellipse cx="156" cy="382" rx="75" ry="14" stroke-width="1" stroke-dasharray="14 8"/>
        </g>
      </svg>`,
    },
    'song-feng': {
      name: '松风琴韵',
      desc: '迎客苍松针叶、太湖石与七弦流水纹',
      seal: '松琴',
      renderMain: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" fill="none">
        <g stroke="${fg}" stroke-linecap="round" stroke-linejoin="round" opacity="0.48">
          <path d="M640 120 C560 125, 495 148, 425 135 C375 126, 335 145, 295 162" stroke-width="2.2"/>
          <path d="M495 138 C465 168, 425 188, 378 195" stroke-width="1.5"/>
          <path d="M520 295 L535 225 L568 205 L595 232 L615 295" stroke-width="1.4"/>
        </g>
        <g stroke="${accent}" stroke-linecap="round" opacity="0.76">
          <path d="M295 162 L272 145 M295 162 L268 158 M295 162 L274 172 M295 162 L285 140 M295 162 L305 142" stroke-width="1.3"/>
          <path d="M355 142 L332 124 M355 142 L328 138 M355 142 L336 152 M355 142 L348 120 M355 142 L368 122" stroke-width="1.3"/>
          <path d="M378 195 L354 180 M378 195 L352 194 M378 195 L360 208 M378 195 L372 175" stroke-width="1.2"/>
          <path d="M80 252 C210 232, 350 272, 490 250" stroke-width="1"/>
          <path d="M80 262 C210 242, 350 282, 490 260" stroke-width="1"/>
          <path d="M80 272 C210 252, 350 292, 490 270" stroke-width="1"/>
          <path d="M80 282 C210 262, 350 302, 490 280" stroke-width="1"/>
        </g>
      </svg>`,
      renderSidebar: (accent, fg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 420" fill="none">
        <g stroke="${fg}" stroke-linecap="round" opacity="0.45">
          <path d="M0 245 C65 250, 125 268, 195 255" stroke-width="1.9"/>
        </g>
        <g stroke="${accent}" stroke-linecap="round" opacity="0.72">
          <path d="M195 255 L218 238 M195 255 L222 252 M195 255 L215 266 M195 255 L204 234" stroke-width="1.3"/>
          <path d="M15 365 C95 350, 185 380, 265 365" stroke-width="1"/>
          <path d="M15 377 C95 362, 185 392, 265 377" stroke-width="1"/>
          <path d="M15 389 C95 374, 185 404, 265 389" stroke-width="1"/>
        </g>
      </svg>`,
    },
    'none': {
      name: '素面无纹',
      desc: '仅保留中式传统矿物配色，不绘制白描底纹',
      seal: '素心',
      renderMain: () => '',
      renderSidebar: () => '',
    },
  });

  const INK_LEVELS = Object.freeze({
    light: { name: '淡墨轻岚', opacity: '0.09' },
    medium: { name: '清墨雅致', opacity: '0.16' },
    strong: { name: '浓墨重彩', opacity: '0.26' },
  });

  const ORNAMENTS = Object.freeze({
    'hui-wen': { name: '回纹博古角花', desc: '卡片与弹窗四角呈现古典回纹装饰与朱印' },
    'shuang-xian': { name: '宋式双阑框线', desc: '古籍善本双线边框与卷轴装裱感' },
    'none': { name: '极简无框饰', desc: '仅保留现代干净的单线边框' },
  });

  const FONTS = Object.freeze({
    sans: {
      name: '思源黑体 · 清朗',
      stack: '"Source Han Sans SC", "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    },
    serif: {
      name: '思源宋体 · 书卷',
      stack: '"Source Han Serif SC", "Noto Serif CJK SC", "Songti SC", "STSong", "SimSun", Georgia, serif',
    },
    kai: {
      name: '霞鹜楷体 · 雅集',
      stack: '"LXGW WenKai", "STKaiti", "Kaiti SC", "KaiTi", "Source Han Serif SC", serif',
    },
    system: {
      name: '系统原生 · 默认',
      stack: 'system-ui, -apple-system, BlinkMacSystemFont, "Noto Sans CJK SC", sans-serif',
    },
  });

  const DEFAULT_PRESET = 'mo-yun-han-xiang';
  const HEX = /^#[0-9a-f]{6}$/i;
  const root = document.documentElement;
  const isHex = (s) => typeof s === 'string' && HEX.test(s);
  const resolvePresetId = (id) => {
    if (typeof id !== 'string') return null;
    if (Object.prototype.hasOwnProperty.call(PRESETS, id)) return id;
    if (Object.prototype.hasOwnProperty.call(LEGACY_PRESET_MAP, id)) return LEGACY_PRESET_MAP[id];
    return null;
  };

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  function cleanBrandName(val) {
    if (val === undefined) return '';
    if (typeof val !== 'string') return null;
    if (/[<>]/.test(val)) return null;
    return val.replace(/[\r\n\0]/g, ' ').trim().slice(0, 40);
  }

  const clone = (p) => ({
    preset: p.preset,
    custom: Boolean(p.custom),
    pattern: p.pattern || PRESETS[p.preset]?.pattern || 'shan-shui',
    ink: p.ink || 'medium',
    ornament: p.ornament || PRESETS[p.preset]?.ornament || 'hui-wen',
    font: p.font || 'sans',
    engine: p.engine === 'glaze' ? 'glaze' : 'classic',
    glazeVariant: p.glazeVariant || '',
    glazeMode: p.glazeMode === 'light' ? 'light' : 'dark',
    glazeMaster: p.glazeMaster || '',
    sidebarTone: hasOwn(SIDEBAR_TONES, p.sidebarTone) ? p.sidebarTone : 'layered',
    canvasPattern: hasOwn(CANVAS_PATTERNS, p.canvasPattern) ? p.canvasPattern : 'none',
    surfaceMode: hasOwn(SURFACE_MODES, p.surfaceMode) ? p.surfaceMode : 'glaze',
    composerStyle: hasOwn(COMPOSER_STYLES, p.composerStyle) ? p.composerStyle : 'native',
    composerOpacity: Number.isFinite(Number(p.composerOpacity)) ? Math.max(50, Math.min(100, Math.round(Number(p.composerOpacity)))) : 92,
    sendButtonStyle: hasOwn(SEND_BUTTON_STYLES, p.sendButtonStyle) ? p.sendButtonStyle : 'round',
    bubbleStyle: hasOwn(BUBBLE_STYLES, p.bubbleStyle) ? p.bubbleStyle : 'glaze',
    thinkingStyle: hasOwn(THINKING_STYLES, p.thinkingStyle) ? p.thinkingStyle : 'native',
    thinkingKaiti: Boolean(p.thinkingKaiti),
    greeting: p.greeting || '',
    brandName: typeof p.brandName === 'string' ? p.brandName : '',
    colors: { ...p.colors },
  });

  const valid = (obj) => {
    if (!obj || typeof obj !== 'object') return null;
    const resolvedId = resolvePresetId(obj.preset);
    if (!resolvedId) return null;
    const basePreset = PRESETS[resolvedId];
    const pattern = obj.pattern === undefined ? basePreset.pattern : (hasOwn(PATTERNS, obj.pattern) ? obj.pattern : null);
    const ink = obj.ink === undefined ? 'medium' : (hasOwn(INK_LEVELS, obj.ink) ? obj.ink : null);
    const ornament = obj.ornament === undefined ? basePreset.ornament : (hasOwn(ORNAMENTS, obj.ornament) ? obj.ornament : null);
    const font = obj.font === undefined ? 'sans' : (hasOwn(FONTS, obj.font) ? obj.font : null);
    if (!pattern || !ink || !ornament || !font) return null;

    // Validate optional Glaze v3.0 extensions strictly
    const engine = obj.engine === undefined ? 'classic' : (ENGINES.includes(obj.engine) ? obj.engine : null);
    if (!engine) return null;
    const glazeVariant =
      obj.glazeVariant === undefined || obj.glazeVariant === ''
        ? ''
        : (hasOwn(GLAZE_PALETTES, obj.glazeVariant) ? obj.glazeVariant : null);
    if (glazeVariant === null) return null;
    const glazeMode = obj.glazeMode === undefined ? 'dark' : (GLAZE_MODES.includes(obj.glazeMode) ? obj.glazeMode : null);
    if (!glazeMode) return null;
    const glazeMaster =
      obj.glazeMaster === undefined || obj.glazeMaster === ''
        ? ''
        : (hasOwn(GLAZE_MASTER_PRESETS, obj.glazeMaster) ? obj.glazeMaster : null);
    if (glazeMaster === null) return null;
    const sidebarTone = obj.sidebarTone === undefined ? 'layered' : (hasOwn(SIDEBAR_TONES, obj.sidebarTone) ? obj.sidebarTone : null);
    const canvasPattern = obj.canvasPattern === undefined ? 'none' : (hasOwn(CANVAS_PATTERNS, obj.canvasPattern) ? obj.canvasPattern : null);
    const surfaceMode = obj.surfaceMode === undefined ? 'glaze' : (hasOwn(SURFACE_MODES, obj.surfaceMode) ? obj.surfaceMode : null);
    const composerStyle = obj.composerStyle === undefined ? 'native' : (hasOwn(COMPOSER_STYLES, obj.composerStyle) ? obj.composerStyle : null);
    const sendButtonStyle = obj.sendButtonStyle === undefined ? 'round' : (hasOwn(SEND_BUTTON_STYLES, obj.sendButtonStyle) ? obj.sendButtonStyle : null);
    const bubbleStyle = obj.bubbleStyle === undefined ? 'glaze' : (hasOwn(BUBBLE_STYLES, obj.bubbleStyle) ? obj.bubbleStyle : null);
    const thinkingStyle = obj.thinkingStyle === undefined ? 'native' : (hasOwn(THINKING_STYLES, obj.thinkingStyle) ? obj.thinkingStyle : null);
    if (!sidebarTone || !canvasPattern || !surfaceMode || !composerStyle || !sendButtonStyle || !bubbleStyle || !thinkingStyle) return null;

    let composerOpacity = 92;
    if (obj.composerOpacity !== undefined) {
      if (typeof obj.composerOpacity !== 'number' || !Number.isFinite(obj.composerOpacity) || obj.composerOpacity < 50 || obj.composerOpacity > 100) {
        return null;
      }
      composerOpacity = Math.round(obj.composerOpacity);
    }
    if (obj.thinkingKaiti !== undefined && typeof obj.thinkingKaiti !== 'boolean') return null;
    const thinkingKaiti = Boolean(obj.thinkingKaiti);
    const brandName = cleanBrandName(obj.brandName);
    const greeting = cleanBrandName(obj.greeting);
    if (brandName === null || greeting === null) return null;

    const glazeMeta = {
      engine,
      glazeVariant,
      glazeMode,
      glazeMaster,
      sidebarTone,
      canvasPattern,
      surfaceMode,
      composerStyle,
      composerOpacity,
      sendButtonStyle,
      bubbleStyle,
      thinkingStyle,
      thinkingKaiti,
      brandName,
      greeting,
    };

    if (obj.custom !== true) {
      const colors =
        engine === 'glaze' && glazeVariant
          ? glazeColorsFor(glazeVariant, glazeMode)
          : { ...basePreset.colors };
      return {
        preset: resolvedId,
        custom: false,
        pattern,
        ink,
        ornament,
        font,
        ...glazeMeta,
        colors,
      };
    }
    if (!obj.colors || LEGACY_COLOR_KEYS.some((key) => !isHex(obj.colors[key]))) return null;
    if (EXTRA_COLOR_KEYS.some((key) => obj.colors[key] !== undefined && !isHex(obj.colors[key]))) return null;
    return {
      preset: resolvedId,
      custom: true,
      pattern,
      ink,
      ornament,
      font,
      ...glazeMeta,
      colors: Object.fromEntries(
        COLOR_KEYS.map((key) => [key, (obj.colors[key] ?? basePreset.colors[key]).toUpperCase()])
      ),
    };
  };

  const readStored = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? valid(JSON.parse(raw)) : null;
    } catch (_error) {
      return null;
    }
  };
  const persist = (p) => {
    try {
      if (p) localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
      else localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (_error) {
      return false;
    }
  };

  const readSlots = () => {
    try {
      const raw = localStorage.getItem(SLOTS_STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr
        .filter((item) => item && typeof item.title === 'string' && valid(item.theme))
        .slice(0, 6)
        .map((item) => ({ title: item.title.slice(0, 24), theme: valid(item.theme) }));
    } catch (_error) {
      return [];
    }
  };
  const saveSlots = (slots) => {
    try {
      localStorage.setItem(SLOTS_STORAGE_KEY, JSON.stringify(slots.slice(0, 6)));
      return true;
    } catch (_error) {
      return false;
    }
  };

  const makePreset = (id) => {
    const resolved = resolvePresetId(id) || DEFAULT_PRESET;
    const p = PRESETS[resolved];
    return {
      preset: resolved,
      custom: false,
      pattern: p.pattern,
      ink: 'medium',
      ornament: p.ornament,
      font: 'sans',
      engine: 'classic',
      glazeVariant: '',
      glazeMode: p.mode,
      glazeMaster: '',
      sidebarTone: 'layered',
      canvasPattern: 'none',
      surfaceMode: 'glaze',
      composerStyle: 'native',
      composerOpacity: 92,
      sendButtonStyle: 'round',
      bubbleStyle: 'glaze',
      thinkingStyle: 'native',
      thinkingKaiti: false,
      brandName: '',
      greeting: '',
      colors: { ...p.colors },
    };
  };

  function makeGlazeTheme(variantId, mode = 'dark', masterId = '') {
    const master = masterId && GLAZE_MASTER_PRESETS[masterId] ? GLAZE_MASTER_PRESETS[masterId] : null;
    const vId = hasOwn(GLAZE_PALETTES, variantId) ? variantId : (master ? master.variant : 'ripple');
    const cleanMode = mode === 'light' ? 'light' : 'dark';
    const basePreset = GLAZE_TO_CLASSIC_PRESET[vId] || DEFAULT_PRESET;
    return {
      preset: basePreset,
      custom: false,
      pattern: master ? master.pattern : PRESETS[basePreset].pattern,
      ink: 'light',
      ornament: master ? master.ornament : 'hui-wen',
      font: master ? master.font : 'sans',
      engine: 'glaze',
      glazeVariant: vId,
      glazeMode: cleanMode,
      glazeMaster: master ? master.id : '',
      sidebarTone: master ? master.sidebarTone : 'layered',
      canvasPattern: master ? master.canvasPattern : 'ambience',
      surfaceMode: 'glaze',
      composerStyle: master ? master.composerStyle : 'porcelain',
      composerOpacity: 92,
      sendButtonStyle: master ? master.sendButtonStyle : 'round',
      bubbleStyle: master ? master.bubbleStyle : 'glaze',
      thinkingStyle: master ? master.thinkingStyle : 'scroll-note',
      thinkingKaiti: master ? Boolean(master.thinkingKaiti) : false,
      brandName: '',
      greeting: '',
      colors: glazeColorsFor(vId, cleanMode),
    };
  }

  let committed = readStored();
  let draft = null;
  let modal = null;
  let activeTab = 'glaze';
  let lastFocus = null;

  function svgToDataUri(svg) {
    if (!svg) return 'none';
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
  }

  function svgRawDataUri(svg) {
    return `url("data:image/svg+xml,${encodeURIComponent(svg.trim())}")`;
  }

  const SVG_XUAN_LIGHT = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="48" viewBox="0 0 120 48"><path d="M0 12h120M0 36h120" stroke="#6b533b" stroke-opacity="0.065" stroke-width="0.6"/><circle cx="18" cy="22" r="0.8" fill="#c59b46" fill-opacity="0.16"/><circle cx="52" cy="14" r="0.6" fill="#6b533b" fill-opacity="0.06"/><circle cx="74" cy="8" r="0.7" fill="#c59b46" fill-opacity="0.15"/><circle cx="102" cy="40" r="0.85" fill="#c59b46" fill-opacity="0.14"/></svg>'
  );
  const SVG_XUAN_DARK = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="48" viewBox="0 0 120 48"><path d="M0 12h120M0 36h120" stroke="#e8e2d8" stroke-opacity="0.045" stroke-width="0.6"/><circle cx="18" cy="22" r="0.7" fill="#e8e2d8" fill-opacity="0.055"/><circle cx="74" cy="8" r="0.6" fill="#e8e2d8" fill-opacity="0.05"/><circle cx="102" cy="40" r="0.8" fill="#e8e2d8" fill-opacity="0.05"/></svg>'
  );
  const SVG_LANDSCAPE_LIGHT = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 260" preserveAspectRatio="none"><path d="M0 260V172c130-40 250-14 370-50 115-34 225 10 350-28 145-40 255-10 390-34 135-24 235 14 330-10V260z" fill="#2d5978" fill-opacity="0.072"/><path d="M0 260V198c165-34 300 12 450-28 155-40 275 10 425-30 160-40 315 8 565-18V260z" fill="#2c6e63" fill-opacity="0.092"/><path d="M0 260V224c190-20 340 14 520-14 180-28 320 12 480-16 160-28 290 10 440-10V260z" fill="#946f3a" fill-opacity="0.06"/></svg>'
  );
  const SVG_LANDSCAPE_DARK = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 240" preserveAspectRatio="none"><path d="M0 240V165c120-45 240-15 360-58 110-40 210 10 340-36 140-48 250-12 380-46 130-34 250 8 360-20V240z" fill="#dbe6e3" fill-opacity="0.045"/><path d="M0 240V195c160-32 290 14 440-26 150-40 270 12 420-28 160-42 320 6 580-18V240z" fill="#dbe6e3" fill-opacity="0.06"/></svg>'
  );
  const SVG_LATTICE_LIGHT = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none"><path d="M0 32h64M32 0v64M16 16h32v32H16z" stroke="#35505e" stroke-opacity="0.078" stroke-width="0.85"/><path d="M0 0l16 16M64 0L48 16M0 64l16-16M64 64L48 48" stroke="#5c4f42" stroke-opacity="0.052" stroke-width="0.7"/><circle cx="32" cy="32" r="1.4" fill="#b08a42" fill-opacity="0.095"/><circle cx="16" cy="16" r="1" fill="#35505e" fill-opacity="0.075"/><circle cx="48" cy="48" r="1" fill="#35505e" fill-opacity="0.075"/></svg>'
  );
  const SVG_LATTICE_DARK = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none"><path d="M0 32h64M32 0v64M16 16h32v32H16z" stroke="#dfe7f0" stroke-opacity="0.045" stroke-width="0.8"/><path d="M0 0l16 16M64 0L48 16M0 64l16-16M64 64L48 48" stroke="#dfe7f0" stroke-opacity="0.032" stroke-width="0.7"/></svg>'
  );
  const SVG_CLOUD_LIGHT = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64" fill="none"><path d="M12 44c6 0 10-4 14-8 4-4 10-4 14 0s10 4 14 0 10-4 14 0 8 8 16 8" stroke="#8c583a" stroke-opacity="0.078" stroke-width="1.05" stroke-linecap="round"/><path d="M4 22c8 0 10-6 16-6s8 6 14 6 10-6 16-6 10 6 16 6" stroke="#b8893a" stroke-opacity="0.07" stroke-width="1" stroke-linecap="round"/></svg>'
  );
  const SVG_CLOUD_DARK = svgRawDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="64" viewBox="0 0 96 64" fill="none"><path d="M12 44c6 0 10-4 14-8 4-4 10-4 14 0s10 4 14 0 10-4 14 0 8 8 16 8M4 22c8 0 10-6 16-6s8 6 14 6 10-6 16-6 10 6 16 6" stroke="#f0dfc8" stroke-opacity="0.045" stroke-width="1" stroke-linecap="round"/></svg>'
  );

  function cornerFretworkDataUri(accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <g stroke="${accent}" stroke-width="1.3" stroke-linecap="square" opacity="0.42">
        <path d="M4 26 V4 H26 M8 20 V8 H20 v6 h-6"/>
        <path d="M94 4 H116 V26 M100 8 H112 V20 h-6 v-6"/>
        <path d="M4 94 V116 H26 M8 100 V112 H20 v-6 h-6"/>
        <path d="M94 116 H116 V94 M100 112 H112 V100 h-6 v6"/>
      </g>
    </svg>`;
    return svgToDataUri(svg);
  }

  const AMBIENCE_REPEAT = 'no-repeat, no-repeat, no-repeat, no-repeat, no-repeat';
  const AMBIENCE_POS = 'center, center, center, center, center';
  const AMBIENCE_SIZE = 'cover, cover, cover, cover, cover';

  const tokens = `
    :root[data-zpt-theme-active="true"],
    html[data-zpt-theme-active="true"],
    html[data-zpt-theme-active="true"].dark,
    html[data-zpt-theme-active="true"].theme-zai-dark,
    html[data-zpt-theme-active="true"].theme-zai-light {
      --color-background: var(--zpt-background) !important;
      --color-background-alt: var(--zpt-sidebar) !important;
      --color-background-win-alt: var(--zpt-sidebar) !important;
      --color-sidebar: var(--zpt-sidebar) !important;
      --color-panel: var(--zpt-panel) !important;
      --color-header: var(--zpt-panel) !important;
      --color-surface: var(--zpt-card) !important;
      --color-surface-hover: var(--zpt-hover) !important;
      --color-hover: var(--zpt-hover) !important;
      --color-selected: var(--zpt-selected) !important;
      --color-card: var(--zpt-card) !important;
      --color-card-selected: var(--zpt-panel) !important;
      --color-card-border: var(--zpt-border) !important;
      --color-foreground: var(--zpt-foreground) !important;
      --color-foreground-subtle: var(--zpt-foreground-muted) !important;
      --color-foreground-subtlest: var(--zpt-foreground-subtlest) !important;
      --color-foreground-inverse: var(--zpt-background) !important;
      --color-remote-foreground-muted: var(--zpt-foreground-muted) !important;
      --color-muted-foreground: var(--zpt-foreground-muted) !important;
      --color-brand: var(--zpt-accent) !important;
      --color-primary: var(--zpt-accent) !important;
      --color-primary-foreground: var(--zpt-accent-contrast) !important;
      --color-secondary: var(--zpt-panel) !important;
      --color-icon-blue: var(--zpt-accent) !important;
      --color-resize-handle: var(--zpt-accent) !important;
      --color-ring: var(--zpt-accent) !important;
      --color-border: var(--zpt-border) !important;
      --color-border-hover: var(--zpt-accent) !important;
      --color-input: var(--zpt-panel) !important;
      --color-input-focused: var(--zpt-card) !important;
      --color-input-border: var(--zpt-border) !important;
      --color-input-border-hover: var(--zpt-accent) !important;
      --color-input-border-focused: var(--zpt-accent) !important;
      --color-accent: var(--zpt-highlight) !important;
      --color-sidebar-border: var(--zpt-border) !important;
      --color-sidebar-background: var(--zpt-sidebar) !important;
      --color-sidebar-foreground: var(--zpt-foreground) !important;
      --color-sidebar-accent: var(--zpt-selected) !important;
      --color-sidebar-accent-foreground: var(--zpt-foreground) !important;
      --color-sidebar-primary: var(--zpt-accent) !important;
      --color-sidebar-primary-foreground: var(--zpt-accent-contrast) !important;
      --color-popover: var(--zpt-card) !important;
      --color-popover-foreground: var(--zpt-foreground) !important;
      --color-popover-header: var(--zpt-panel) !important;
      --color-popover-border: var(--zpt-border) !important;
      --color-menu: var(--zpt-card) !important;
      --color-menu-hover: var(--zpt-hover) !important;
      --color-tab: var(--zpt-sidebar) !important;
      --color-tab-active: var(--zpt-card) !important;
      --color-tab-border: var(--zpt-border) !important;
      --color-tag: var(--zpt-panel) !important;
      --color-toast: var(--zpt-card) !important;
      --color-tooltip: var(--zpt-panel) !important;
      --color-tooltip-foreground: var(--zpt-foreground) !important;
      --color-tooltip-tag: var(--zpt-card) !important;
      --color-tooltip-tag-foreground: var(--zpt-foreground-muted) !important;
      --color-user-message-bubble: var(--glaze-bubble-bg, var(--zpt-highlight)) !important;
      --color-terminal-bg: var(--zpt-background) !important;
      --color-terminal-fg: var(--zpt-foreground) !important;
      --color-terminal-cursor: var(--zpt-cursor) !important;
      --color-terminal-cursor-accent: var(--zpt-background) !important;
      --color-terminal-selection: var(--zpt-selection) !important;
      --color-text-primary: var(--zpt-foreground) !important;
      --color-text-secondary: var(--zpt-foreground-muted) !important;
      --color-code-keyword: var(--zpt-keyword) !important;
      --color-code-function: var(--zpt-function) !important;
      --color-code-string: var(--zpt-string) !important;
      --color-code-comment: var(--zpt-comment) !important;
      --color-selection: var(--zpt-selection) !important;
      --color-caret: var(--zpt-cursor) !important;
      --animated-gradient-text-strong: var(--zpt-foreground) !important;
      --animated-gradient-text-soft: var(--zpt-foreground-muted) !important;
      --zpt-radius: 6px;
      color-scheme: var(--zpt-scheme);
    }

    html[data-zpt-theme-active="true"] body {
      background-color: var(--zpt-background) !important;
      color: var(--zpt-foreground) !important;
      font-family: var(--zpt-font-ui, "Source Han Sans SC", "Noto Sans CJK SC", system-ui, sans-serif);
      scrollbar-color: var(--zpt-border) var(--zpt-background);
    }

    /* Glaze Panoramic Canvas Textures (0% idle GPU) */
    html[data-zpt-theme-active="true"] {
      --glaze-ambience:
        radial-gradient(1250px circle at 4% 6%, color-mix(in oklch, var(--glaze-aurora-stream-1, var(--zpt-accent)), transparent 38%), transparent 56%),
        radial-gradient(1120px circle at 96% 8%, color-mix(in oklch, var(--glaze-aurora-stream-2, var(--zpt-function)), transparent 40%), transparent 58%),
        radial-gradient(1040px circle at 92% 96%, color-mix(in oklch, var(--glaze-aurora-stream-3, var(--zpt-string)), transparent 40%), transparent 60%),
        radial-gradient(960px circle at 14% 92%, color-mix(in oklch, var(--zpt-accent), transparent 70%), transparent 58%),
        radial-gradient(920px circle at 54% 42%, color-mix(in oklch, var(--glaze-aurora-stream-2, var(--zpt-function)), transparent 60%), transparent 66%);
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-mode="dark"] {
      --glaze-ambience:
        radial-gradient(1300px circle at 4% 4%, color-mix(in oklch, var(--zpt-accent), transparent 80%), transparent 54%),
        radial-gradient(1080px circle at 96% 8%, color-mix(in oklch, var(--glaze-aurora-stream-2, var(--zpt-function)), transparent 54%), transparent 60%),
        radial-gradient(940px circle at 92% 96%, color-mix(in oklch, var(--glaze-aurora-stream-3, var(--zpt-string)), transparent 54%), transparent 62%),
        radial-gradient(960px circle at 10% 94%, color-mix(in oklch, var(--glaze-aurora-stream-1, var(--zpt-accent)), transparent 56%), transparent 60%),
        radial-gradient(880px circle at 54% 44%, color-mix(in oklch, var(--glaze-aurora-stream-2, var(--zpt-function)), transparent 72%), transparent 68%);
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="ambience"] {
      --glaze-canvas-image: var(--glaze-ambience);
      --glaze-canvas-repeat: ${AMBIENCE_REPEAT};
      --glaze-canvas-pos: ${AMBIENCE_POS};
      --glaze-canvas-size: ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="xuan-paper"] {
      --glaze-canvas-image: ${SVG_XUAN_LIGHT}, var(--glaze-ambience);
      --glaze-canvas-repeat: repeat, ${AMBIENCE_REPEAT};
      --glaze-canvas-pos: top left, ${AMBIENCE_POS};
      --glaze-canvas-size: 120px 48px, ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-mode="dark"][data-zpt-canvas-pattern="xuan-paper"] {
      --glaze-canvas-image: ${SVG_XUAN_DARK}, var(--glaze-ambience);
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="landscape"] {
      --glaze-canvas-image: ${SVG_LANDSCAPE_LIGHT}, var(--glaze-ambience);
      --glaze-canvas-repeat: no-repeat, ${AMBIENCE_REPEAT};
      --glaze-canvas-pos: bottom center, ${AMBIENCE_POS};
      --glaze-canvas-size: 100% 260px, ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-mode="dark"][data-zpt-canvas-pattern="landscape"] {
      --glaze-canvas-image: ${SVG_LANDSCAPE_DARK}, var(--glaze-ambience);
      --glaze-canvas-size: 100% 240px, ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="lattice"] {
      --glaze-canvas-image: ${SVG_LATTICE_LIGHT}, var(--glaze-ambience);
      --glaze-canvas-repeat: repeat, ${AMBIENCE_REPEAT};
      --glaze-canvas-pos: top left, ${AMBIENCE_POS};
      --glaze-canvas-size: 64px 64px, ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-mode="dark"][data-zpt-canvas-pattern="lattice"] {
      --glaze-canvas-image: ${SVG_LATTICE_DARK}, var(--glaze-ambience);
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="cloud"] {
      --glaze-canvas-image: ${SVG_CLOUD_LIGHT}, var(--glaze-ambience);
      --glaze-canvas-repeat: repeat, ${AMBIENCE_REPEAT};
      --glaze-canvas-pos: top left, ${AMBIENCE_POS};
      --glaze-canvas-size: 96px 64px, ${AMBIENCE_SIZE};
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-mode="dark"][data-zpt-canvas-pattern="cloud"] {
      --glaze-canvas-image: ${SVG_CLOUD_DARK}, var(--glaze-ambience);
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern]:not([data-zpt-canvas-pattern="none"]) body {
      background-color: var(--zpt-background);
      background-attachment: fixed;
      background-image: var(--glaze-canvas-image);
      background-repeat: var(--glaze-canvas-repeat);
      background-position: var(--glaze-canvas-pos);
      background-size: var(--glaze-canvas-size);
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern]:not([data-zpt-canvas-pattern="none"]) [data-desktop-window-frame="true"] {
      background-color: var(--zpt-background) !important;
      background-image: var(--glaze-canvas-image) !important;
      background-repeat: var(--glaze-canvas-repeat) !important;
      background-position: var(--glaze-canvas-pos) !important;
      background-size: var(--glaze-canvas-size) !important;
      background-attachment: fixed !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern]:not([data-zpt-canvas-pattern="none"]) :is([data-workspace-shell="true"], [data-settings-panel-frame="true"], #content, section[data-workspace-conversation-frame="true"], main.bg-background, [data-desktop-window-frame="true"] > div, [data-desktop-window-frame="true"] > main) {
      background-color: transparent !important;
    }

    /* Only the native frame paints the desktop canvas. Keep its rounded corners transparent. */
    html[data-zpt-theme-active="true"]:has([data-desktop-window-frame="true"]),
    html[data-zpt-theme-active="true"]:has([data-desktop-window-frame="true"]) :is(body,#root) {
      background: transparent !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-settings-panel-frame="true"] {
      border-color: transparent !important;
      box-shadow: none !important;
    }

    /* Match the native visible title and its hidden ResizeObserver measurement. */
    html[data-zpt-has-greeting] [data-v4-draft-greeting="true"] > span:not([aria-hidden]) {
      display: none;
    }
    html[data-zpt-has-greeting] [data-v4-draft-greeting="true"] > span[aria-hidden="true"] > span {
      font-size: 0;
    }
    html[data-zpt-has-greeting] [data-v4-draft-greeting="true"] > span[aria-hidden="true"] > span::after {
      content: var(--zpt-greeting);
      font-size: 1.875rem;
    }
    html[data-zpt-has-greeting] [data-v4-draft-greeting="true"]::after {
      content: var(--zpt-greeting);
      overflow-wrap: anywhere;
      text-wrap: balance;
    }

    /* Outer shell & left sidebar full-coverage adaptation (both Workspace and Settings) */
    html[data-zpt-theme-active="true"]:not([data-zpt-sidebar-tone="seamless"])[data-zpt-canvas-pattern="none"] [data-desktop-window-frame="true"],
    html[data-zpt-theme-active="true"]:not([data-zpt-sidebar-tone="seamless"]):not([data-zpt-canvas-pattern]) [data-desktop-window-frame="true"] {
      background-color: var(--zpt-sidebar) !important;
    }
    html[data-zpt-theme-active="true"] [data-desktop-window-frame="true"] {
      color: var(--zpt-foreground) !important;
    }
    html[data-zpt-theme-active="true"] [data-zpt-shell-sidebar="true"],
    html[data-zpt-theme-active="true"] [data-workspace-sidebar-panel="true"],
    html[data-zpt-theme-active="true"] #sidebar,
    html[data-zpt-theme-active="true"] [data-active-section] > aside,
    html[data-zpt-theme-active="true"] [data-project-sidebar-panel="navigation"],
    html[data-zpt-theme-active="true"] [data-zpt-shell-sidebar="true"] > :is(div, aside, nav, section),
    html[data-zpt-theme-active="true"] [data-zpt-shell-sidebar="true"] :is(div, aside, nav, section):is([class*="bg-"], [data-slot*="sidebar"], [class*="sidebar"], [class*="Sidebar"]) {
      background-color: var(--zpt-sidebar) !important;
      border-color: var(--zpt-border) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) {
      color: var(--zpt-foreground) !important;
      border-right: 1px solid var(--zpt-border) !important;
      font-family: var(--zpt-font-ui, "Source Han Sans SC", "Noto Sans CJK SC", system-ui, sans-serif);
      background-image: var(--zpt-sidebar-art-image, none) !important;
      background-repeat: no-repeat !important;
      background-position: center bottom !important;
      background-size: 100% auto !important;
    }
    /* Glaze Sidebar Architectural Tones: deep / seamless */
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="deep"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside),
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="deep"] [data-zpt-shell-sidebar="true"] :is(div, aside, nav, section):is([class*="bg-"], [data-slot*="sidebar"], [class*="sidebar"], [class*="Sidebar"]) {
      background-color: var(--glaze-sidebar-deep-bg, #171B22) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="deep"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(h1,h2,h3,h4,button,a,label,p,span,svg,[role="treeitem"],[role="listitem"]) {
      color: #F2EFEA !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="deep"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(small,time,[id^="settings-sidebar-group-"],[class*="text-muted"],[class*="text-remote-foreground-muted"],[class*="text-foreground-subtle"]) {
      color: rgba(242, 239, 234, 0.68) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-desktop-window-frame="true"] {
      background-color: var(--zpt-background) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside, [data-project-sidebar-panel="navigation"]),
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-zpt-shell-sidebar="true"] > :is(div, aside, nav, section),
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-zpt-shell-sidebar="true"] :is(div, aside, nav, section):is([class*="bg-"], [data-slot*="sidebar"], [class*="sidebar"], [class*="Sidebar"]) {
      background-color: transparent !important;
      background-image: none !important;
      border-right: 0 !important;
      box-shadow: none !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-sidebar-divider-extension="true"] {
      display: none !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-testid="resizable-handle"] {
      background: transparent !important;
      width: 4px !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-workspace-shell="true"] #content {
      padding: 0 !important;
      background-color: transparent !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] [data-workspace-shell="true"] #content > div:first-child:empty {
      display: none !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] section[data-workspace-conversation-frame="true"] {
      background-color: transparent !important;
      border: 0 !important;
      border-radius: 0 !important;
      box-shadow: none !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-sidebar-tone="seamless"] section[data-workspace-conversation-frame="true"] > :first-child {
      background-color: transparent !important;
      border-bottom-color: color-mix(in oklch, var(--zpt-border), transparent 55%) !important;
    }
    /* Opt-in Static Frosted Mode (disabled on seamless wide-screen sidebar so no seam appears) */
    html[data-zpt-theme-active="true"][data-zpt-surface="frosted"]:not([data-zpt-sidebar-tone="seamless"]) :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar) {
      backdrop-filter: blur(16px) saturate(1.2);
      -webkit-backdrop-filter: blur(16px) saturate(1.2);
    }

    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(h1,h2,h3,h4,button,a,label,p,span,svg,[role="treeitem"],[role="listitem"]) {
      color: var(--zpt-foreground) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(small,time,[id^="settings-sidebar-group-"],[class*="text-muted"],[class*="text-remote-foreground-muted"],[class*="text-foreground-subtle"],[class*="text-gray-"],[class*="text-slate-"],[class*="text-zinc-"],[class*="text-neutral-"]) {
      color: var(--zpt-foreground-muted) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(.border-t,.border-b,hr) {
      border-color: var(--zpt-border) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :where([aria-label*="返回"]),
    html[data-zpt-theme-active="true"] [data-active-section] > aside :where(button.bg-surface) {
      background-color: transparent !important;
      color: var(--zpt-foreground) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :where(button,a,[role="button"],[role="treeitem"],[role="listitem"]):hover {
      background-color: var(--zpt-hover) !important;
      color: var(--zpt-foreground) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is([aria-selected="true"],[aria-current="page"],[data-state="active"],[data-active="true"],.active,.selected) {
      background-color: var(--zpt-selected) !important;
      color: var(--zpt-foreground) !important;
      box-shadow: none !important;
      border-color: transparent !important;
    }
    html[data-zpt-theme-active="true"] :is(#sidebar,[data-zpt-shell-sidebar="true"],[data-workspace-sidebar-panel="true"],[data-active-section] > aside) :is(button,a,[role="button"],[role="treeitem"]):not([aria-invalid="true"]),
    html[data-zpt-theme-active="true"] [data-draft-suggested-prompt] {
      border-color: transparent !important;
      box-shadow: none !important;
    }
    html[data-zpt-theme-active="true"] [data-draft-suggested-prompt]:not(:disabled):hover {
      background-color: var(--zpt-hover) !important;
    }
    html[data-zpt-theme-active="true"] :is(#sidebar,[data-zpt-shell-sidebar="true"],[data-workspace-sidebar-panel="true"],[data-active-section] > aside,[data-v4-draft-suggested-prompts]) :is(button,a,[role="button"],[role="treeitem"]):focus-visible {
      outline: 2px solid var(--zpt-accent) !important;
      outline-offset: -2px;
    }
    html[data-zpt-theme-active="true"] :is([data-zpt-shell-sidebar="true"], [data-workspace-sidebar-panel="true"], #sidebar, [data-active-section] > aside) :is(input,textarea) {
      background-color: var(--zpt-card) !important;
      color: var(--zpt-foreground) !important;
      border-color: var(--zpt-border) !important;
    }

    /* Optional Custom Brand Name beside Top-Left Logo */
    html[data-zpt-theme-active="true"][data-zpt-has-brand-name="true"] :is([data-zpt-shell-sidebar="true"], #sidebar) [data-zpt-brand-badge] {
      display: inline-flex;
      align-items: center;
      font-weight: 650;
      font-size: 13.5px;
      letter-spacing: 0.03em;
      color: var(--zpt-foreground);
      margin-left: 8px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 150px;
    }

    /* Glaze Thinking / History Card Styles */
    html[data-zpt-theme-active="true"][data-zpt-thinking-style="scroll-note"] :is([data-testid^="chat-assistant-history-trigger"], [data-conversation-share-history-trigger="true"], [data-testid^="chat-reasoning-trigger"]) {
      padding: 4px 10px;
      border-radius: 8px;
      border: 1px solid var(--zpt-border);
      background: var(--glaze-think-bg, var(--zpt-panel));
    }
    html[data-zpt-theme-active="true"][data-zpt-thinking-style="scroll-note"] :is([data-testid^="chat-assistant-history-trigger"], [data-conversation-share-history-trigger="true"])::before {
      content: '批';
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 17px;
      height: 17px;
      margin-right: 7px;
      border-radius: 4px;
      font-size: 10.5px;
      font-weight: 600;
      background: var(--zpt-accent);
      color: var(--zpt-accent-contrast);
      flex: none;
    }
    html[data-zpt-theme-active="true"][data-zpt-thinking-style="bamboo-slip"] :is([data-testid^="chat-assistant-history-trigger"], [data-conversation-share-history-trigger="true"], [data-testid^="chat-reasoning-trigger"]) {
      padding: 4px 10px;
      border-radius: 4px;
      border-left: 3px solid var(--zpt-accent);
      border-top: 1px solid var(--zpt-border);
      border-bottom: 1px solid var(--zpt-border);
      background: color-mix(in oklch, var(--glaze-think-bg, var(--zpt-panel)), transparent 22%);
    }
    html[data-zpt-theme-active="true"][data-zpt-thinking-style="bamboo-slip"] :is([data-testid^="chat-assistant-history-trigger"], [data-conversation-share-history-trigger="true"])::before {
      content: '简';
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 17px;
      height: 17px;
      margin-right: 7px;
      border-radius: 3px;
      font-size: 10.5px;
      font-weight: 600;
      border: 1px solid var(--zpt-accent);
      color: var(--zpt-accent);
      flex: none;
    }
    html[data-zpt-theme-active="true"][data-zpt-thinking-style="zen-line"] :is([data-testid^="chat-assistant-history-trigger"], [data-conversation-share-history-trigger="true"]) {
      padding: 2px 0 2px 10px;
      border-left: 2px solid var(--zpt-accent);
    }
    html[data-zpt-theme-active="true"][data-zpt-thinking-kaiti="true"] :is([data-testid^="chat-reasoning-content"], [data-reasoning-content="true"]) {
      font-family: "LXGW WenKai", "Kaiti SC", "STKaiti", "楷体", serif !important;
    }

    /* Glaze Composer Card Styles */
    html[data-zpt-theme-active="true"][data-zpt-composer-style]:not([data-zpt-composer-style="native"]) [data-testid="v4-composer"] .chat-composer-input-surface {
      position: relative;
      background-color: color-mix(in oklch, var(--zpt-card), transparent calc(100% - var(--zpt-composer-opacity, 92) * 1%)) !important;
      border: 1px solid color-mix(in oklch, var(--zpt-accent), transparent 60%) !important;
      box-shadow: 0 14px 40px -18px color-mix(in oklch, var(--zpt-accent), transparent 68%), inset 0 1px 0 rgba(255,255,255,0.14);
    }
    html[data-zpt-theme-active="true"][data-zpt-composer-style="xuan-scroll"] [data-testid="v4-composer"] .chat-composer-input-surface {
      border-radius: 10px !important;
      background-image:
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)),
        linear-gradient(var(--zpt-accent), var(--zpt-accent)) !important;
      background-size:
        12px 1.5px, 1.5px 12px,
        12px 1.5px, 1.5px 12px,
        12px 1.5px, 1.5px 12px,
        12px 1.5px, 1.5px 12px !important;
      background-position:
        top 5px left 5px, top 5px left 5px,
        top 5px right 5px, top 5px right 5px,
        bottom 5px left 5px, bottom 5px left 5px,
        bottom 5px right 5px, bottom 5px right 5px !important;
      background-repeat: no-repeat !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-composer-style="imperial-seal"] [data-testid="v4-composer"] .chat-composer-input-surface {
      border-radius: 8px !important;
      border: 1.5px solid var(--zpt-accent) !important;
      box-shadow: inset 0 0 0 3px var(--zpt-card), inset 0 0 0 4px var(--zpt-border), 0 16px 42px -18px color-mix(in oklch, var(--zpt-accent), transparent 62%) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-composer-style="floating-jade"] [data-testid="v4-composer"] .chat-composer-input-surface {
      border-radius: 24px !important;
      box-shadow: 0 20px 52px -16px color-mix(in oklch, var(--zpt-accent), transparent 62%), inset 0 1px 0 rgba(255,255,255,0.22) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-surface="frosted"] [data-testid="v4-composer"] .chat-composer-input-surface {
      backdrop-filter: blur(16px) saturate(1.25);
      -webkit-backdrop-filter: blur(16px) saturate(1.25);
    }

    /* Glaze Send Button & User Bubble Styles */
    html[data-zpt-theme-active="true"][data-zpt-send-btn="seal"] [data-testid="v4-composer-send"] {
      border-radius: 7px !important;
      box-shadow: inset 0 0 0 1.5px rgba(255,255,255,0.28), 0 2px 6px rgba(0,0,0,0.22);
    }
    html[data-zpt-theme-active="true"][data-zpt-send-btn="jade-pill"] [data-testid="v4-composer-send"] {
      border-radius: 10px !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-bubble-style="letter-paper"] .group\\/user-row > div:not([data-v4-user-input-automation-origin]):not(.zpt-turn-usage-pill) {
      border-radius: 12px 4px 4px 12px !important;
      border-right: 3px solid var(--zpt-accent) !important;
    }
    html[data-zpt-theme-active="true"][data-zpt-bubble-style="ink-outline"] .group\\/user-row > div:not([data-v4-user-input-automation-origin]):not(.zpt-turn-usage-pill) {
      background: transparent !important;
      border: 1px solid var(--zpt-border) !important;
      border-radius: 10px !important;
      box-shadow: none !important;
    }

    /* Main content frame & Chinese line-art canvas overlay */
    html[data-zpt-theme-active="true"][data-zpt-canvas-pattern="none"] :is([data-settings-panel-frame="true"], #content),
    html[data-zpt-theme-active="true"]:not([data-zpt-canvas-pattern]) :is([data-settings-panel-frame="true"], #content) {
      background-color: var(--zpt-background) !important;
      border-color: var(--zpt-border) !important;
    }
    #zpt-art-backdrop {
      position: fixed;
      right: 18px;
      bottom: 12px;
      width: min(540px, 46vw);
      height: min(255px, 34vh);
      pointer-events: none !important;
      user-select: none !important;
      z-index: 5;
      opacity: var(--zpt-art-opacity, 0.16);
      transition: opacity 0.25s ease;
      display: none;
    }
    html[data-zpt-theme-active="true"] #zpt-art-backdrop[data-has-art="true"] {
      display: block;
    }
    #zpt-art-backdrop svg {
      width: 100%;
      height: 100%;
      display: block;
    }

    /* Traditional Chinese Ornamentation Styles (回纹博古角花 / 宋式双阑框线) */
    html[data-zpt-theme-active="true"][data-zpt-theme-ornament="hui-wen"] :is([data-active-section] .bg-card, .zpt-dialog, .zpt-preview) {
      background-image: var(--zpt-corner-ornament, none);
      background-repeat: no-repeat;
      background-size: 100% 100%;
    }
    html[data-zpt-theme-active="true"][data-zpt-theme-ornament="shuang-xian"] :is([data-active-section] .bg-card, [data-settings-panel-frame="true"], .zpt-dialog, .zpt-preview) {
      box-shadow: inset 0 0 0 2px var(--zpt-card), inset 0 0 0 3px var(--zpt-border) !important;
    }

    /* Native controls (Switch, Select, Input) adaptation */
    html[data-zpt-theme-active="true"] [data-slot="switch"][data-state="checked"],
    html[data-zpt-theme-active="true"] [role="switch"][aria-checked="true"] {
      background-color: var(--zpt-accent) !important;
      border-color: var(--zpt-accent) !important;
    }
    html[data-zpt-theme-active="true"] [data-slot="switch"][data-state="unchecked"],
    html[data-zpt-theme-active="true"] [role="switch"][aria-checked="false"] {
      background-color: var(--zpt-border) !important;
    }
    html[data-zpt-theme-active="true"] [data-slot="switch-thumb"] {
      background-color: var(--zpt-accent-contrast) !important;
    }
    html[data-zpt-theme-active="true"] :is([data-slot="select-trigger"], input[type="number"], input[type="text"], input[type="search"]) {
      background-color: var(--zpt-panel) !important;
      color: var(--zpt-foreground) !important;
      border: 1px solid var(--zpt-border) !important;
    }

    html[data-zpt-theme-active="true"] :is([role="dialog"],[role="menu"],[role="listbox"],[data-slot="popover-content"]) {
      border-color: var(--zpt-border) !important;
    }
    html[data-zpt-theme-active="true"] :is([role="tab"],[data-zpt-shell-sidebar="true"] button) {
      border-radius: var(--zpt-radius) !important;
    }
    html[data-zpt-theme-active="true"] :is(input,textarea,[contenteditable="true"],.cm-content) {
      caret-color: var(--zpt-cursor) !important;
    }
    html[data-zpt-theme-active="true"] ::selection {
      background: var(--zpt-selection) !important;
      color: var(--zpt-foreground) !important;
    }
    /* Syntax tokens only for renderers with stable named token classes */
    html[data-zpt-theme-active="true"] :is(.hljs-keyword,.hljs-selector-tag,.token.keyword,.cm-keyword) { color: var(--zpt-keyword) !important; }
    html[data-zpt-theme-active="true"] :is(.hljs-title.function_,.hljs-title.class_,.token.function,.token.class-name,.cm-def) { color: var(--zpt-function) !important; }
    html[data-zpt-theme-active="true"] :is(.hljs-string,.token.string,.cm-string) { color: var(--zpt-string) !important; }
    html[data-zpt-theme-active="true"] :is(.hljs-comment,.token.comment,.cm-comment) { color: var(--zpt-comment) !important; font-style: italic; }
    html[data-zpt-theme-active="true"] :is(pre code,.hljs,.cm-content) { font-family: "JetBrains Mono","Fira Code",ui-monospace,monospace; }

    /* Make theme management dialog follow the selected Chinese palette */
    html[data-zpt-theme-active="true"] .zpt-overlay { color: var(--zpt-foreground); color-scheme: var(--zpt-scheme); }
    html[data-zpt-theme-active="true"] .zpt-dialog { background: var(--zpt-panel); border-color: var(--zpt-border); border-radius: 12px; }
    html[data-zpt-theme-active="true"] :is(.zpt-header,.zpt-footer,.zpt-editor,.zpt-art-studio,.zpt-io-box,.zpt-tabs) { border-color: var(--zpt-border); }
    html[data-zpt-theme-active="true"] :is(.zpt-header h2,.zpt-heading,.zpt-color-row,.zpt-settings-title,.zpt-preset strong,.zpt-sub-label) { color: var(--zpt-foreground); }
    html[data-zpt-theme-active="true"] :is(.zpt-note,.zpt-preset small,.zpt-color-value,.zpt-status,.zpt-eyebrow,.zpt-settings-desc,.zpt-poem) { color: var(--zpt-foreground-muted); }
    html[data-zpt-theme-active="true"] :is(.zpt-editor,.zpt-art-studio,.zpt-preset,.zpt-chip,.zpt-btn,.zpt-close,#zpt-settings-open,.zpt-io-input,.zpt-glaze-swatch,.zpt-tab-btn) {
      background: var(--zpt-card); border-color: var(--zpt-border); color: var(--zpt-foreground);
    }
    html[data-zpt-theme-active="true"] :is(.zpt-preset:hover,.zpt-chip:hover,.zpt-glaze-swatch:hover) { border-color: var(--zpt-accent); }
    html[data-zpt-theme-active="true"] :is(.zpt-preset[aria-pressed="true"],.zpt-chip[aria-pressed="true"],.zpt-glaze-swatch[aria-pressed="true"],.zpt-tab-btn[aria-selected="true"]) {
      border-color: var(--zpt-accent);
      box-shadow: inset 0 0 0 1px var(--zpt-accent);
    }
    html[data-zpt-theme-active="true"] .zpt-color-row input { background: var(--zpt-panel); border-color: var(--zpt-border); }
    html[data-zpt-theme-active="true"] .zpt-primary { background: var(--zpt-accent); color: var(--zpt-accent-contrast); border-color: var(--zpt-accent); }
    html[data-zpt-theme-active="true"] .zpt-preview { background: var(--preview-background); color: var(--preview-foreground); }

    /* Integrated in ZCode Settings > Appearance */
    #zpt-settings-row { padding: 14px 16px; border-top: 1px solid var(--color-border, #454d60); color: var(--color-foreground, #e6eaf4); }
    .zpt-settings-layout { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 16px; }
    .zpt-settings-title { display: flex; align-items: center; gap: 8px; font-size: var(--ui-font-size, 14px); font-weight: 600; line-height: 1.5; }
    .zpt-seal-badge { display: inline-flex; align-items: center; justify-content: center; padding: 1px 6px; font-size: 11px; font-weight: 700; color: #fff; background: #B83B36; border: 1px solid #E35C58; border-radius: 3px; letter-spacing: 0.08em; line-height: 1.4; }
    .zpt-settings-desc { margin-top: 4px; font-size: var(--ui-font-size, 14px); line-height: 1.6; color: var(--color-foreground-subtle, #9ca3af); }
    #zpt-settings-open { display: inline-flex; justify-content: center; align-items: center; gap: 7px; min-width: 192px; min-height: 36px; border-radius: 9px; padding: 6px 14px; border: 1px solid var(--color-border, #454d60); background: var(--color-surface, #293144); color: var(--color-foreground, #e6eaf4); font: inherit; cursor: pointer; transition: all 0.15s ease; }
    #zpt-settings-open:hover { background: var(--color-surface-hover, #343c50); border-color: var(--zpt-accent, #E35C58); }
    #zpt-settings-open:focus-visible { outline: 2px solid var(--color-brand, #E35C58); outline-offset: 2px; }
    #zpt-settings-open svg { flex: none; width: 16px; height: 16px; }
    @media (max-width: 590px) { .zpt-settings-layout { grid-template-columns: minmax(0,1fr); gap: 10px; } #zpt-settings-open { width: 100%; } }

    /* Modal Dialog Layout */
    .zpt-overlay, .zpt-overlay * { box-sizing: border-box; }
    .zpt-overlay { position: fixed; inset: 0; z-index: 950000; display: flex; align-items: center; justify-content: center; background: #000a; padding: 18px; font-family: var(--zpt-font-ui, system-ui, -apple-system, "Noto Sans CJK SC", sans-serif); color: #e6eaf4; }
    .zpt-dialog { width: min(1020px, 100%); max-height: min(92vh, 880px); overflow: auto; background: #1c1918; border: 1px solid #483d39; border-radius: 16px; box-shadow: 0 30px 90px #000b; }
    .zpt-header { display: flex; align-items: start; justify-content: space-between; gap: 16px; padding: 18px 26px 14px; border-bottom: 1px solid #38302d; }
    .zpt-eyebrow { display: flex; align-items: center; gap: 8px; color: #d87a68; font-size: 11px; font-weight: 700; letter-spacing: .12em; }
    .zpt-header h2 { color: #f6efe9; font-size: 19px; margin: 5px 0 4px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .zpt-note { color: #afa39a; font-size: 12px; line-height: 1.6; margin: 0; }
    .zpt-close { background: transparent; color: #cabeb4; border: 1px solid #4b403c; border-radius: 8px; width: 32px; height: 32px; cursor: pointer; font-size: 20px; }
    .zpt-tabs { display: flex; gap: 8px; padding: 10px 26px; border-bottom: 1px solid #38302d; flex-wrap: wrap; }
    .zpt-tab-btn { padding: 6px 14px; border-radius: 999px; border: 1px solid #4b403c; background: #26211f; color: #e8ded5; font-size: 12.5px; font-weight: 600; cursor: pointer; }
    .zpt-tab-btn[aria-selected="true"] { border-color: #e35c58; font-weight: 700; }
    .zpt-tab-panel[hidden] { display: none; }
    .zpt-content { display: grid; grid-template-columns: minmax(0, 1.42fr) minmax(300px, 1fr); gap: 20px; padding: 18px 26px; }
    .zpt-heading { display: flex; justify-content: space-between; align-items: center; color: #f0e6dd; font-weight: 650; font-size: 13px; margin: 0 0 10px; }
    .zpt-presets { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .zpt-preset { position: relative; text-align: left; padding: 10px 12px; color: #efe7df; background: #26211f; border: 1px solid #463c38; border-radius: 10px; cursor: pointer; transition: border-color 0.15s ease, transform 0.12s ease; }
    .zpt-preset:hover { border-color: #c76b5a; transform: translateY(-1px); }
    .zpt-preset[aria-pressed="true"] { border-color: #e35c58; box-shadow: 0 0 0 1px #e35c58 inset; }
    .zpt-swatch { display: flex; overflow: hidden; border-radius: 5px; height: 24px; margin-bottom: 7px; border: 1px solid #ffffff21; }
    .zpt-swatch span { flex: 1; }
    .zpt-preset-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    .zpt-preset strong { display: block; font-size: 12.5px; }
    .zpt-preset-tag { font-size: 10px; padding: 1px 6px; border-radius: 4px; border: 1px solid currentColor; opacity: 0.78; }
    .zpt-preset small { display: block; color: #b5a99f; font-size: 11px; margin-top: 3px; line-height: 1.4; }
    .zpt-poem { display: block; font-size: 10.5px; font-style: italic; margin-top: 3px; opacity: 0.75; }

    /* 16 Glaze Swatches Grid */
    .zpt-glaze-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 7px; }
    .zpt-glaze-swatch { display: flex; align-items: center; gap: 7px; padding: 7px 8px; border-radius: 8px; border: 1px solid #463c38; background: #26211f; color: #efe7df; font-size: 11.5px; cursor: pointer; text-align: left; }
    .zpt-glaze-dot { width: 12px; height: 12px; border-radius: 50%; flex: none; border: 1px solid rgba(255,255,255,0.28); }

    /* Chinese Line-Art & Craft Studio Section */
    .zpt-art-studio { margin-top: 12px; border-radius: 12px; background: #231e1c; border: 1px solid #433935; padding: 13px 14px; }
    .zpt-art-studio:first-child { margin-top: 0; }
    .zpt-sub-group { margin-top: 10px; }
    .zpt-sub-group:first-child { margin-top: 0; }
    .zpt-sub-label { display: block; font-size: 11.5px; font-weight: 600; margin-bottom: 6px; color: #e2d6cc; }
    .zpt-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .zpt-chip { padding: 5px 10px; border-radius: 6px; border: 1px solid #4c413d; background: #2c2623; color: #e8ded5; font-size: 11.5px; cursor: pointer; transition: all 0.12s; }
    .zpt-chip[aria-pressed="true"] { border-color: #e35c58; font-weight: 600; }

    /* Saved Custom Slots & Import/Export */
    .zpt-slots-bar { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 8px; }
    .zpt-slot-pill { display: inline-flex; align-items: center; gap: 4px; border-radius: 6px; border: 1px solid var(--zpt-border, #4c413d); background: var(--zpt-card, #2c2623); padding: 3px 8px; font-size: 11px; color: inherit; cursor: pointer; }
    .zpt-slot-del { border: none; background: transparent; color: inherit; opacity: 0.65; cursor: pointer; padding: 0 2px; font-size: 12px; }
    .zpt-slot-del:hover { opacity: 1; color: #e35c58; }
    .zpt-io-box { margin-top: 10px; padding-top: 10px; border-top: 1px dashed #463c38; display: none; gap: 8px; flex-direction: column; }
    .zpt-io-box[data-open="true"] { display: flex; }
    .zpt-io-input { width: 100%; min-height: 58px; padding: 7px 9px; border-radius: 6px; border: 1px solid #4c413d; background: #181514; color: #efe7df; font: 11px/1.45 ui-monospace, monospace; resize: vertical; }

    /* Fine Color Editor & Live Chinese Scroll Preview */
    .zpt-editor { border-radius: 12px; background: #231e1c; border: 1px solid #433935; padding: 14px; }
    .zpt-colors { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px 12px; }
    .zpt-color-row { display: flex; align-items: center; gap: 6px; justify-content: space-between; color: #dfd4ca; font-size: 11.5px; }
    .zpt-color-row input { width: 32px; height: 24px; padding: 1px; background: #302926; border: 1px solid #63554f; border-radius: 5px; cursor: pointer; }
    .zpt-color-value { min-width: 58px; text-align: right; font-size: 10.5px; color: #b5a69b; font-family: ui-monospace, monospace; }
    .zpt-preview { position: relative; overflow: hidden; border-radius: 10px; margin-top: 13px; border: 1px solid var(--preview-border); padding: 12px; color: var(--preview-foreground); background: var(--preview-background); }
    .zpt-preview-art { position: absolute; right: 4px; bottom: 2px; width: 72%; height: 82%; pointer-events: none; opacity: var(--preview-art-opacity, 0.22); }
    .zpt-preview-art svg { width: 100%; height: 100%; display: block; }
    .zpt-preview-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 11px; }
    .zpt-preview-dot { display: inline-block; width: 8px; height: 8px; background: var(--preview-accent); border-radius: 50%; margin-right: 5px; }
    .zpt-preview-seal { display: inline-block; padding: 1px 5px; font-size: 10px; font-weight: 700; color: #fff; background: #B83B36; border-radius: 2px; letter-spacing: 0.08em; }
    .zpt-preview-pane { position: relative; z-index: 1; display: flex; gap: 7px; margin-top: 10px; }
    .zpt-preview-sidebar { flex: 0 0 27%; min-height: 48px; padding: 6px; background: var(--preview-sidebar); border: 1px solid var(--preview-border); border-radius: 5px; font-size: 9.5px; display: flex; flex-direction: column; justify-content: space-between; }
    .zpt-preview-card { flex: 1; padding: 8px 10px; background: var(--preview-card); border: 1px solid var(--preview-border); border-radius: 5px; font-size: 10.5px; }
    .zpt-preview-btn { display: inline-block; background: var(--preview-accent); color: var(--preview-background); border-radius: 4px; margin-top: 5px; padding: 2px 7px; font-size: 10px; font-weight: 600; }
    .zpt-preview-code { position: relative; z-index: 1; margin-top: 8px; padding: 7px 9px; border: 1px solid var(--preview-border); border-radius: 4px; background: var(--preview-panel); color: var(--preview-foreground); font: 10px/1.55 "JetBrains Mono","Fira Code",monospace; white-space: nowrap; overflow: hidden; }
    .zpt-preview-stats { position: relative; z-index: 1; margin-top: 7px; text-align: center; font-size: 10px; opacity: 0.78; }
    .zpt-footer { padding: 14px 26px; border-top: 1px solid #38302d; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
    .zpt-actions { display: flex; gap: 8px; flex-wrap: wrap; }
    .zpt-btn { padding: 8px 13px; border-radius: 8px; border: 1px solid #5c4f49; background: #2c2522; color: #f2e9e1; cursor: pointer; font-weight: 600; font-size: 12px; }
    .zpt-btn:hover { filter: brightness(1.12); }
    .zpt-primary { background: #e35c58; color: #ffffff; border-color: #e35c58; }
    .zpt-reset { color: #d6c8bc; }
    .zpt-status { min-height: 15px; color: #b7a89d; font-size: 11px; }
    @media (max-width: 720px) { .zpt-dialog { max-height: 94vh; } .zpt-content { grid-template-columns: 1fr; padding: 14px; } .zpt-header { padding: 16px 14px 12px; } .zpt-footer { padding: 12px 14px; } .zpt-presets, .zpt-colors, .zpt-glaze-grid { grid-template-columns: 1fr; } }
  `;

  function setupCss() {
    if (document.getElementById('zpt-theme-styles')) return;
    const sheet = document.createElement('style');
    sheet.id = 'zpt-theme-styles';
    sheet.textContent = tokens;
    (document.head || document.documentElement).appendChild(sheet);
  }

  const DERIVED_KEYS = [
    'foreground-muted',
    'foreground-subtlest',
    'highlight',
    'hover',
    'selected',
    'accent-contrast',
    'scheme',
    'art-opacity',
    'font-ui',
    'sidebar-art-image',
    'main-art-image',
    'corner-ornament',
    'composer-opacity',
  ];

  const GLAZE_VARS = [
    '--glaze-morandi',
    '--glaze-accent',
    '--glaze-bg',
    '--glaze-tx',
    '--glaze-sidebar-bg',
    '--glaze-sidebar-deep-bg',
    '--glaze-motion-1',
    '--glaze-motion-2',
    '--glaze-motion-3',
    '--glaze-aurora-stream-1',
    '--glaze-aurora-stream-2',
    '--glaze-aurora-stream-3',
    '--glaze-bubble-bg',
    '--glaze-think-bg',
  ];

  function relativeLuminance(hex) {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const linear = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function contrastText(hex) {
    return relativeLuminance(hex) > 0.18 ? '#181C1D' : '#FFFFFF';
  }

  function effectiveMode(p) {
    if (!p) return 'dark';
    if (p.engine === 'glaze' && p.glazeMode) return p.glazeMode === 'light' ? 'light' : 'dark';
    if (!p.custom && PRESETS[p.preset]) return PRESETS[p.preset].mode;
    return relativeLuminance(p.colors.background) > 0.35 ? 'light' : 'dark';
  }

  let shellSidebar = null;
  function mountShellTheme() {
    if (typeof document.querySelectorAll !== 'function') return;
    if (shellSidebar?.isConnected && shellSidebar.getAttribute?.('data-zpt-shell-sidebar') === 'true') {
      if (shellSidebar.matches?.('[data-active-section] > aside')) return;
      const workspace = shellSidebar.id === 'sidebar' || shellSidebar.getAttribute?.('data-workspace-sidebar-panel') === 'true';
      if (workspace && !document.querySelector?.('[data-active-section] > aside')) return;
    }
    const screenW = window.innerWidth || root.clientWidth || 1440;
    const screenH = window.innerHeight || root.clientHeight || 900;
    if (screenW < 420) return;
    let best = null;
    let score = 0;
    const consider = (node) => {
      if (!node || typeof node.getBoundingClientRect !== 'function' || node.closest?.('.zpt-overlay')) return;
      const rect = node.getBoundingClientRect();
      if (
        rect.left < -12 ||
        rect.left > 16 ||
        rect.top > 160 ||
        rect.width < 64 ||
        rect.width > Math.min(480, screenW * 0.48) ||
        rect.height < screenH * 0.52
      ) {
        return;
      }
      const s = rect.width * rect.height - Math.abs(rect.left) * 1000;
      if (s > score) {
        best = node;
        score = s;
      }
    };
    for (const node of document.querySelectorAll(
      '[data-workspace-sidebar-panel="true"],#sidebar,[data-active-section] > aside,aside,[data-sidebar],[data-slot*="sidebar"],[class*="sidebar"],[class*="Sidebar"]'
    )) {
      consider(node);
    }
    if (!best) {
      const base = document.getElementById('root') || document.getElementById('app') || document.body;
      const queue = [{ node: base, depth: 0 }];
      let checked = 0;
      while (queue.length && checked++ < 500) {
        const item = queue.shift();
        if (!item?.node || item.depth > 7) continue;
        consider(item.node);
        if (item.depth < 7 && item.node.children) {
          for (const child of item.node.children) queue.push({ node: child, depth: item.depth + 1 });
        }
      }
    }
    if (best === shellSidebar) return;
    if (shellSidebar?.removeAttribute) shellSidebar.removeAttribute('data-zpt-shell-sidebar');
    shellSidebar = best;
    if (best) best.setAttribute('data-zpt-shell-sidebar', 'true');
  }

  function syncBrandBadge(brandName) {
    if (typeof document.querySelector !== 'function') return;
    const existing = document.getElementById('zpt-brand-badge-node');
    if (!brandName) {
      if (existing) existing.remove();
      return;
    }
    const sidebar = shellSidebar || document.querySelector('[data-zpt-shell-sidebar="true"]') || document.getElementById('sidebar');
    if (!sidebar || typeof sidebar.querySelector !== 'function') return;
    const logoSvg = sidebar.querySelector('svg');
    const host = logoSvg?.parentElement;
    if (!host) return;
    let badge = existing;
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'zpt-brand-badge-node';
      badge.setAttribute('data-zpt-brand-badge', 'true');
      host.appendChild(badge);
    }
    if (badge.textContent !== brandName) badge.textContent = brandName;
  }

  function updateArtBackdrop(p) {
    if (!document.body || typeof document.createElement !== 'function') return;
    let backdrop = document.getElementById('zpt-art-backdrop');
    if (!p || p.pattern === 'none' || !PATTERNS[p.pattern]) {
      if (backdrop) {
        backdrop.setAttribute('data-has-art', 'false');
        backdrop.innerHTML = '';
      }
      return;
    }
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'zpt-art-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      document.body.appendChild(backdrop);
    }
    const svg = PATTERNS[p.pattern].renderMain(p.colors.accent, p.colors.foreground);
    backdrop.innerHTML = svg;
    backdrop.setAttribute('data-has-art', svg ? 'true' : 'false');
  }

  function syncDocumentThemeClasses(mode) {
    if (!root.classList) return;
    if (!mode) {
      let official = null;
      try {
        official = localStorage.getItem('zcode-theme');
      } catch (_e) {}
      if (official === 'zai-light' || official === 'light') {
        root.classList.remove('dark', 'theme-zai-dark');
        root.classList.add('theme-zai-light');
      } else if (official === 'zai-dark' || official === 'dark') {
        root.classList.add('dark', 'theme-zai-dark');
        root.classList.remove('theme-zai-light');
      }
      return;
    }
    const isDark = mode === 'dark';
    root.classList.toggle('dark', isDark);
    root.classList.toggle('theme-zai-dark', isDark);
    root.classList.toggle('theme-zai-light', !isDark);
  }

  function applyGlazeTokens(p, mode) {
    const dark = mode !== 'light';
    const gp = p.glazeVariant && GLAZE_PALETTES[p.glazeVariant] ? GLAZE_PALETTES[p.glazeVariant] : null;
    if (gp) {
      const motion = dark ? gp.motionD : gp.motionL;
      const bg = dark ? gp.bgD : gp.bgL;
      const accent = dark ? gp.accentD : gp.accentL;
      root.style.setProperty('--glaze-morandi', gp.morandi);
      root.style.setProperty('--glaze-accent', accent);
      root.style.setProperty('--glaze-bg', bg);
      root.style.setProperty('--glaze-tx', dark ? gp.txD : gp.txL);
      root.style.setProperty('--glaze-sidebar-bg', dark ? gp.sbD : gp.sbL);
      root.style.setProperty('--glaze-sidebar-deep-bg', oklchToHex(gp.sbDeep));
      root.style.setProperty('--glaze-motion-1', motion[0]);
      root.style.setProperty('--glaze-motion-2', motion[1]);
      root.style.setProperty('--glaze-motion-3', motion[2]);
      root.style.setProperty('--glaze-aurora-stream-1', `color-mix(in oklch, ${motion[0]}, transparent ${dark ? 56 : 50}%)`);
      root.style.setProperty('--glaze-aurora-stream-2', `color-mix(in oklch, ${motion[1]}, transparent ${dark ? 56 : 50}%)`);
      root.style.setProperty('--glaze-aurora-stream-3', `color-mix(in oklch, ${motion[2]}, transparent ${dark ? 56 : 50}%)`);
      root.style.setProperty('--glaze-bubble-bg', `color-mix(in oklch, ${accent} ${dark ? 10 : 13}%, ${bg})`);
      root.style.setProperty('--glaze-think-bg', `color-mix(in oklch, ${accent} ${dark ? 8 : 9}%, ${bg})`);
    } else {
      root.style.setProperty('--glaze-sidebar-deep-bg', '#171B22');
      root.style.setProperty('--glaze-aurora-stream-1', p.colors.accent);
      root.style.setProperty('--glaze-aurora-stream-2', p.colors.function);
      root.style.setProperty('--glaze-aurora-stream-3', p.colors.string);
      root.style.setProperty('--glaze-bubble-bg', p.colors.accent + '22');
      root.style.setProperty('--glaze-think-bg', p.colors.panel);
    }
  }

  function applyGreeting(text) {
    if (text) {
      root.style.setProperty('--zpt-greeting', JSON.stringify(text));
      root.setAttribute('data-zpt-has-greeting', 'true');
    } else {
      root.style.removeProperty('--zpt-greeting');
      root.removeAttribute('data-zpt-has-greeting');
    }
  }

  function applyTheme(p) {
    applyGreeting(p?.greeting);
    if (!p) {
      const attrsToClear = [
        'data-zpt-theme-active',
        'data-zpt-theme-preset',
        'data-zpt-theme-mode',
        'data-zpt-theme-pattern',
        'data-zpt-theme-ornament',
        'data-zpt-engine',
        'data-zpt-glaze-variant',
        'data-zpt-sidebar-tone',
        'data-zpt-canvas-pattern',
        'data-zpt-surface',
        'data-zpt-composer-style',
        'data-zpt-send-btn',
        'data-zpt-bubble-style',
        'data-zpt-thinking-style',
        'data-zpt-thinking-kaiti',
        'data-zpt-has-brand-name',
      ];
      for (const attr of attrsToClear) root.removeAttribute(attr);
      for (const key of [...COLOR_KEYS, ...DERIVED_KEYS]) root.style.removeProperty('--zpt-' + key);
      for (const gvar of GLAZE_VARS) root.style.removeProperty(gvar);
      syncDocumentThemeClasses(null);
      updateArtBackdrop(null);
      syncBrandBadge('');
    } else {
      const mode = effectiveMode(p);
      const patternKey = PATTERNS[p.pattern] ? p.pattern : (PRESETS[p.preset]?.pattern || 'shan-shui');
      const inkKey = INK_LEVELS[p.ink] ? p.ink : 'medium';
      const ornamentKey = ORNAMENTS[p.ornament] ? p.ornament : (PRESETS[p.preset]?.ornament || 'hui-wen');
      const fontKey = FONTS[p.font] ? p.font : 'sans';
      const engineKey = p.engine === 'glaze' ? 'glaze' : 'classic';
      const sidebarTone = hasOwn(SIDEBAR_TONES, p.sidebarTone) ? p.sidebarTone : 'layered';
      const canvasPattern = hasOwn(CANVAS_PATTERNS, p.canvasPattern) ? p.canvasPattern : 'none';
      const surfaceMode = hasOwn(SURFACE_MODES, p.surfaceMode) ? p.surfaceMode : 'glaze';
      const composerStyle = hasOwn(COMPOSER_STYLES, p.composerStyle) ? p.composerStyle : 'native';
      const composerOpacity = Number.isFinite(Number(p.composerOpacity)) ? Math.max(50, Math.min(100, Math.round(Number(p.composerOpacity)))) : 92;
      const sendButtonStyle = hasOwn(SEND_BUTTON_STYLES, p.sendButtonStyle) ? p.sendButtonStyle : 'round';
      const bubbleStyle = hasOwn(BUBBLE_STYLES, p.bubbleStyle) ? p.bubbleStyle : 'glaze';
      const thinkingStyle = hasOwn(THINKING_STYLES, p.thinkingStyle) ? p.thinkingStyle : 'native';
      const thinkingKaiti = Boolean(p.thinkingKaiti);
      const brandName = typeof p.brandName === 'string' ? p.brandName : '';

      for (const key of COLOR_KEYS) root.style.setProperty('--zpt-' + key, p.colors[key]);
      root.style.setProperty('--zpt-foreground-muted', p.colors.foreground + 'B8');
      root.style.setProperty('--zpt-foreground-subtlest', p.colors.foreground + '66');
      root.style.setProperty('--zpt-highlight', p.colors.accent + '22');
      root.style.setProperty('--zpt-hover', p.colors.accent + '18');
      root.style.setProperty('--zpt-selected', p.colors.accent + '38');
      root.style.setProperty('--zpt-accent-contrast', contrastText(p.colors.accent));
      root.style.setProperty('--zpt-scheme', mode);
      root.style.setProperty('--zpt-art-opacity', INK_LEVELS[inkKey].opacity);
      root.style.setProperty('--zpt-font-ui', FONTS[fontKey].stack);
      root.style.setProperty('--zpt-composer-opacity', String(composerOpacity));

      const mainSvg = PATTERNS[patternKey].renderMain(p.colors.accent, p.colors.foreground);
      const sideSvg = PATTERNS[patternKey].renderSidebar(p.colors.accent, p.colors.foreground);
      root.style.setProperty('--zpt-main-art-image', svgToDataUri(mainSvg));
      root.style.setProperty('--zpt-sidebar-art-image', svgToDataUri(sideSvg));
      root.style.setProperty(
        '--zpt-corner-ornament',
        ornamentKey === 'hui-wen' ? cornerFretworkDataUri(p.colors.accent) : 'none'
      );

      applyGlazeTokens(p, mode);

      root.setAttribute('data-zpt-theme-active', 'true');
      root.setAttribute('data-zpt-theme-preset', p.preset);
      root.setAttribute('data-zpt-theme-mode', mode);
      root.setAttribute('data-zpt-theme-pattern', patternKey);
      root.setAttribute('data-zpt-theme-ornament', ornamentKey);
      root.setAttribute('data-zpt-engine', engineKey);
      if (p.glazeVariant) root.setAttribute('data-zpt-glaze-variant', p.glazeVariant);
      else root.removeAttribute('data-zpt-glaze-variant');
      root.setAttribute('data-zpt-sidebar-tone', sidebarTone);
      root.setAttribute('data-zpt-canvas-pattern', canvasPattern);
      root.setAttribute('data-zpt-surface', surfaceMode);
      root.setAttribute('data-zpt-composer-style', composerStyle);
      root.setAttribute('data-zpt-send-btn', sendButtonStyle);
      root.setAttribute('data-zpt-bubble-style', bubbleStyle);
      root.setAttribute('data-zpt-thinking-style', thinkingStyle);
      if (thinkingKaiti) root.setAttribute('data-zpt-thinking-kaiti', 'true');
      else root.removeAttribute('data-zpt-thinking-kaiti');
      if (brandName) root.setAttribute('data-zpt-has-brand-name', 'true');
      else root.removeAttribute('data-zpt-has-brand-name');

      syncDocumentThemeClasses(mode);
      mountShellTheme();
      updateArtBackdrop({ ...p, pattern: patternKey });
      syncBrandBadge(brandName);
    }
    refreshSettingsLabel();
  }

  function presetMarkup(id, p) {
    const swatches = [p.colors.background, p.colors.sidebar, p.colors.panel, p.colors.accent, p.colors.function];
    return `<button class="zpt-preset" type="button" data-preset="${id}" aria-pressed="false">
      <span class="zpt-swatch" aria-hidden="true">${swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</span>
      <span class="zpt-preset-top"><strong>${p.name}</strong><span class="zpt-preset-tag">${p.tag}</span></span>
      <small>${p.desc}</small>
      <span class="zpt-poem">「${p.poem}」</span>
    </button>`;
  }

  function glazeMasterMarkup(id, m, mode) {
    const cols = glazeColorsFor(m.variant, mode);
    const swatches = [cols.background, cols.sidebar, cols.card, cols.accent, cols.function];
    const lbl = GLAZE_PALETTES[m.variant];
    return `<button class="zpt-preset" type="button" data-glaze-master="${id}" aria-pressed="false">
      <span class="zpt-swatch" aria-hidden="true">${swatches.map((c) => `<span style="background:${c}"></span>`).join('')}</span>
      <span class="zpt-preset-top"><strong>${m.name}</strong><span class="zpt-preset-tag">${mode === 'light' ? '瓷釉浅色' : '瓷釉深色'}</span></span>
      <small>${m.desc}</small>
      <span class="zpt-poem">「${lbl.poem}」</span>
    </button>`;
  }

  function renderSlotsMarkup() {
    const slots = readSlots();
    if (!slots.length) return '<span class="zpt-note">暂无收藏方案，调色后点击「收藏当前」可保存多套自定配置</span>';
    return slots
      .map(
        (s, idx) =>
          `<span class="zpt-slot-pill" data-slot-load="${idx}" role="button" tabindex="0" title="点击加载收藏方案：${s.title}">
            <span style="width:8px;height:8px;border-radius:50%;background:${s.theme.colors.accent}"></span>
            <span>${s.title}</span>
            <button type="button" class="zpt-slot-del" data-slot-del="${idx}" title="删除此收藏" aria-label="删除${s.title}">×</button>
          </span>`
      )
      .join('');
  }

  function switchTab(tabId) {
    activeTab = tabId;
    if (!modal) return;
    for (const btn of modal.querySelectorAll('[data-zpt-tab]')) {
      btn.setAttribute('aria-selected', String(btn.dataset.zptTab === tabId));
    }
    for (const panel of modal.querySelectorAll('[data-zpt-panel]')) {
      panel.hidden = panel.dataset.zptPanel !== tabId;
    }
  }

  function previewAndControls() {
    if (!modal || !draft) return;
    for (const node of modal.querySelectorAll('[data-preset]')) {
      node.setAttribute('aria-pressed', String(draft.engine !== 'glaze' && node.dataset.preset === draft.preset));
    }
    for (const node of modal.querySelectorAll('[data-glaze-master]')) {
      node.setAttribute('aria-pressed', String(draft.engine === 'glaze' && node.dataset.glazeMaster === draft.glazeMaster));
    }
    for (const node of modal.querySelectorAll('[data-glaze-variant]')) {
      node.setAttribute('aria-pressed', String(draft.engine === 'glaze' && node.dataset.glazeVariant === draft.glazeVariant));
    }
    for (const node of modal.querySelectorAll('[data-glaze-mode]')) {
      node.setAttribute('aria-pressed', String(node.dataset.glazeMode === (draft.glazeMode || effectiveMode(draft))));
    }
    for (const [attr, val] of [
      ['data-pattern', draft.pattern],
      ['data-ink', draft.ink],
      ['data-ornament', draft.ornament],
      ['data-font', draft.font],
      ['data-sidebar-tone', draft.sidebarTone],
      ['data-canvas-pattern', draft.canvasPattern],
      ['data-surface-mode', draft.surfaceMode],
      ['data-composer-style', draft.composerStyle],
      ['data-send-btn', draft.sendButtonStyle],
      ['data-bubble-style', draft.bubbleStyle],
      ['data-thinking-style', draft.thinkingStyle],
    ]) {
      for (const node of modal.querySelectorAll(`[${attr}]`)) {
        node.setAttribute('aria-pressed', String(node.getAttribute(attr) === val));
      }
    }
    const kaitiBtn = modal.querySelector('[data-thinking-kaiti]');
    if (kaitiBtn) kaitiBtn.setAttribute('aria-pressed', String(Boolean(draft.thinkingKaiti)));
    const opacityInput = modal.querySelector('#zpt-composer-opacity');
    if (opacityInput) opacityInput.value = String(draft.composerOpacity ?? 92);
    const opacityVal = modal.querySelector('#zpt-composer-opacity-val');
    if (opacityVal) opacityVal.textContent = `${draft.composerOpacity ?? 92}%`;
    const greetingInput = modal.querySelector('#zpt-greeting');
    if (greetingInput && document.activeElement !== greetingInput) greetingInput.value = draft.greeting || '';
    const brandInput = modal.querySelector('#zpt-brand-name-input');
    if (brandInput && brandInput.value !== (draft.brandName || '')) brandInput.value = draft.brandName || '';

    for (const key of COLOR_KEYS) {
      const input = modal.querySelector(`[data-color="${key}"]`);
      if (input) input.value = draft.colors[key];
      const output = modal.querySelector(`[data-value="${key}"]`);
      if (output) output.textContent = draft.colors[key];
    }
    const preview = modal.querySelector('.zpt-preview');
    if (preview) {
      for (const key of COLOR_KEYS) preview.style.setProperty('--preview-' + key, draft.colors[key]);
      preview.style.setProperty('--preview-art-opacity', INK_LEVELS[draft.ink || 'medium'].opacity);
    }
    const previewArt = modal.querySelector('.zpt-preview-art');
    if (previewArt) {
      const pat = PATTERNS[draft.pattern] || PATTERNS['shan-shui'];
      previewArt.innerHTML = pat.renderMain(draft.colors.accent, draft.colors.foreground);
    }
    const previewSeal = modal.querySelector('.zpt-preview-seal');
    if (previewSeal) {
      const pat = PATTERNS[draft.pattern] || PATTERNS['shan-shui'];
      previewSeal.textContent = pat.seal;
      previewSeal.style.background = draft.colors.accent;
    }
    const slotsContainer = modal.querySelector('#zpt-slots-list');
    if (slotsContainer) slotsContainer.innerHTML = renderSlotsMarkup();
    const status = modal.querySelector('.zpt-status');
    if (status) {
      const patName = PATTERNS[draft.pattern]?.name || '远山云水';
      const title =
        draft.engine === 'glaze' && draft.glazeVariant
          ? `瓷釉 · ${GLAZE_PALETTES[draft.glazeVariant]?.zh || ''}${draft.glazeMaster ? `（${GLAZE_MASTER_PRESETS[draft.glazeMaster]?.name}）` : ''}`
          : PRESETS[draft.preset].name;
      status.textContent = `${title}${draft.custom ? '（自定义调色）' : ''} · 线条画：${patName} · 底纹：${CANVAS_PATTERNS[draft.canvasPattern]?.name || '素色'} · 实时预览中`;
    }
  }

  function closeModal(commit = false) {
    if (!modal) return;
    if (commit) {
      const clean = draft ? valid(draft) : null;
      if (clean && persist(clean)) committed = clone(clean);
      else if (clean) console.warn('[ZCode Theme Manager] Theme settings could not be saved');
    }
    modal.remove();
    modal = null;
    draft = null;
    applyTheme(committed);
    if (lastFocus?.isConnected) lastFocus.focus();
  }

  function resetToOfficial() {
    persist(null);
    committed = null;
    draft = null;
    closeModal();
  }

  function openModal() {
    if (modal) return;
    lastFocus = document.activeElement;
    draft = committed ? clone(committed) : makeGlazeTheme('ripple', 'dark', 'qianli');
    activeTab = draft.engine === 'glaze' ? 'glaze' : 'classic';
    const statsPrefs = window.__ZPT_STATS_API__?.getPrefs?.() || {
      enabled: true,
      showComposerBar: true,
      showTurnBadge: true,
      showContextPct: true,
    };

    modal = document.createElement('div');
    modal.className = 'zpt-overlay';
    modal.innerHTML = `
      <section class="zpt-dialog" role="dialog" aria-modal="true" aria-labelledby="zpt-title">
        <header class="zpt-header">
          <div>
            <div class="zpt-eyebrow"><span class="zpt-seal-badge">瓷釉</span> ZCODE ENHANCER · 东方瓷釉主题工坊 v3.0</div>
            <h2 id="zpt-title">瓷釉与中式美学主题工坊</h2>
            <p class="zpt-note">融合 dsh-glaze-theme 6 套东方意境全案、16 套 OKLCH 莫兰迪瓷釉色板与 10 套经典白描主题，0% 空载显卡消耗（快捷键 Alt+Shift+T）</p>
          </div>
          <button class="zpt-close" aria-label="关闭并取消预览" type="button">×</button>
        </header>
        <div class="zpt-tabs" role="tablist" aria-label="主题工坊分类">
          <button type="button" class="zpt-tab-btn" role="tab" data-zpt-tab="glaze" aria-selected="false">瓷釉全案 · 16 色板</button>
          <button type="button" class="zpt-tab-btn" role="tab" data-zpt-tab="classic" aria-selected="false">经典十雅 · 白描</button>
          <button type="button" class="zpt-tab-btn" role="tab" data-zpt-tab="craft" aria-selected="false">器物意境 · 深度定制</button>
          <button type="button" class="zpt-tab-btn" role="tab" data-zpt-tab="studio" aria-selected="false">遥测开关 · 珍藏分享</button>
        </div>
        <div class="zpt-content">
          <section aria-label="主题配置面板">
            <div class="zpt-tab-panel" data-zpt-panel="glaze">
              <div class="zpt-heading">
                <span>6 套东方意境全案预设（来自瓷釉主题）</span>
                <span class="zpt-chips">
                  <button type="button" class="zpt-chip" data-glaze-mode="dark" aria-pressed="false">玄墨深色</button>
                  <button type="button" class="zpt-chip" data-glaze-mode="light" aria-pressed="false">宣纸浅色</button>
                </span>
              </div>
              <div class="zpt-presets" id="zpt-glaze-masters">${Object.entries(GLAZE_MASTER_PRESETS).map(([id, m]) => glazeMasterMarkup(id, m, draft.glazeMode || 'dark')).join('')}</div>
              <div class="zpt-art-studio">
                <span class="zpt-sub-label">16 套中国传统矿物瓷釉色板（支持深浅双模式自由切换）</span>
                <div class="zpt-glaze-grid">
                  ${Object.entries(GLAZE_PALETTES)
                    .map(
                      ([id, gp]) =>
                        `<button type="button" class="zpt-glaze-swatch" data-glaze-variant="${id}" aria-pressed="false" title="${gp.poem}">
                          <span class="zpt-glaze-dot" style="background:${oklchToHex(gp.accentD)}"></span>
                          <span>${gp.zh}</span>
                        </button>`
                    )
                    .join('')}
                </div>
              </div>
            </div>

            <div class="zpt-tab-panel" data-zpt-panel="classic">
              <div class="zpt-heading"><span>东方传统十雅色谱（经典白描版）</span><span style="font-size:11px;font-weight:400;opacity:0.8">自动同步深浅模式与左侧导航栏</span></div>
              <div class="zpt-presets">${Object.entries(PRESETS).map(([id, p]) => presetMarkup(id, p)).join('')}</div>
            </div>

            <div class="zpt-tab-panel" data-zpt-panel="craft">
              <div class="zpt-art-studio">
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">左侧栏基调（支持无界通透大连屏）</span>
                  <div class="zpt-chips">${Object.entries(SIDEBAR_TONES).map(([id, st]) => `<button type="button" class="zpt-chip" data-sidebar-tone="${id}" aria-pressed="false" title="${st.desc}">${st.name}</button>`).join('')}</div>
                </div>
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">全景静态国风底纹（0% 空载 GPU）</span>
                  <div class="zpt-chips">${Object.entries(CANVAS_PATTERNS).map(([id, cp]) => `<button type="button" class="zpt-chip" data-canvas-pattern="${id}" aria-pressed="false" title="${cp.desc}">${cp.name}</button>`).join('')}</div>
                </div>
                <div class="zpt-sub-group" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
                  <div>
                    <span class="zpt-sub-label">表面材质</span>
                    <div class="zpt-chips">${Object.entries(SURFACE_MODES).map(([id, sm]) => `<button type="button" class="zpt-chip" data-surface-mode="${id}" aria-pressed="false" title="${sm.desc}">${sm.name}</button>`).join('')}</div>
                  </div>
                  <div>
                    <span class="zpt-sub-label">发送键造型</span>
                    <div class="zpt-chips">${Object.entries(SEND_BUTTON_STYLES).map(([id, sb]) => `<button type="button" class="zpt-chip" data-send-btn="${id}" aria-pressed="false">${sb.name}</button>`).join('')}</div>
                  </div>
                </div>
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">输入框框体与不透明度（<span id="zpt-composer-opacity-val">92%</span>）</span>
                  <div class="zpt-chips" style="margin-bottom:6px">${Object.entries(COMPOSER_STYLES).map(([id, cs]) => `<button type="button" class="zpt-chip" data-composer-style="${id}" aria-pressed="false" title="${cs.desc}">${cs.name}</button>`).join('')}</div>
                  <input type="range" id="zpt-composer-opacity" min="50" max="100" step="1" value="${draft.composerOpacity ?? 92}" style="width:100%;accent-color:var(--zpt-accent,#e35c58)">
                </div>
                <div class="zpt-sub-group" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
                  <div>
                    <span class="zpt-sub-label">用户消息气泡</span>
                    <div class="zpt-chips">${Object.entries(BUBBLE_STYLES).map(([id, bs]) => `<button type="button" class="zpt-chip" data-bubble-style="${id}" aria-pressed="false">${bs.name}</button>`).join('')}</div>
                  </div>
                  <div>
                    <span class="zpt-sub-label">思考过程卡片</span>
                    <div class="zpt-chips">
                      ${Object.entries(THINKING_STYLES).map(([id, ts]) => `<button type="button" class="zpt-chip" data-thinking-style="${id}" aria-pressed="false">${ts.name}</button>`).join('')}
                      <button type="button" class="zpt-chip" data-thinking-kaiti="toggle" aria-pressed="false">楷体手批</button>
                    </div>
                  </div>
                </div>
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">右下角白描意境线条画</span>
                  <div class="zpt-chips">${Object.entries(PATTERNS).map(([id, pat]) => `<button type="button" class="zpt-chip" data-pattern="${id}" aria-pressed="false" title="${pat.desc}">${pat.name}</button>`).join('')}</div>
                </div>
                <div class="zpt-sub-group" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
                  <div>
                    <span class="zpt-sub-label">线条墨韵浓淡</span>
                    <div class="zpt-chips">${Object.entries(INK_LEVELS).map(([id, lv]) => `<button type="button" class="zpt-chip" data-ink="${id}" aria-pressed="false">${lv.name}</button>`).join('')}</div>
                  </div>
                  <div>
                    <span class="zpt-sub-label">古典边框纹样</span>
                    <div class="zpt-chips">${Object.entries(ORNAMENTS).map(([id, orn]) => `<button type="button" class="zpt-chip" data-ornament="${id}" aria-pressed="false" title="${orn.desc}">${orn.name}</button>`).join('')}</div>
                  </div>
                </div>
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">字体与个性化</span>
                  <div class="zpt-chips" style="margin-bottom:6px">${Object.entries(FONTS).map(([id, fn]) => `<button type="button" class="zpt-chip" data-font="${id}" aria-pressed="false">${fn.name}</button>`).join('')}</div>
                  <label for="zpt-greeting" class="zpt-sub-label">首页欢迎语</label>
                  <input type="text" id="zpt-greeting" maxlength="40" placeholder="留空使用原版分时问候" style="width:100%;padding:6px 10px;border-radius:6px;font-size:12px;margin-bottom:8px">
                  <label for="zpt-brand-name-input" class="zpt-sub-label">侧栏名称</label>
                  <input type="text" id="zpt-brand-name-input" maxlength="40" placeholder="可选：左上角显示自定义品牌名（如：凡人修仙传）" style="width:100%;padding:6px 10px;border-radius:6px;font-size:12px">
                </div>
              </div>
            </div>

            <div class="zpt-tab-panel" data-zpt-panel="studio">
              <div class="zpt-art-studio">
                <div class="zpt-sub-group">
                  <span class="zpt-sub-label">会话遥测统计（Token 速度 · 缓存命中率 · 总用量）</span>
                  <div class="zpt-chips">
                    <button type="button" class="zpt-chip" data-stats-toggle="enabled" aria-pressed="${String(statsPrefs.enabled)}">启用遥测模块</button>
                    <button type="button" class="zpt-chip" data-stats-toggle="showComposerBar" aria-pressed="${String(statsPrefs.showComposerBar)}">底部状态栏</button>
                    <button type="button" class="zpt-chip" data-stats-toggle="showTurnBadge" aria-pressed="${String(statsPrefs.showTurnBadge)}">单轮用量徽章</button>
                    <button type="button" class="zpt-chip" data-stats-toggle="showContextPct" aria-pressed="${String(statsPrefs.showContextPct)}">上下文占用 %</button>
                  </div>
                  <p class="zpt-note" style="margin-top:6px">只读解析本地 ~/.zcode/cli/db/db.sqlite 与 rollout 日志，零网络请求、空闲零轮询。</p>
                </div>
                <div class="zpt-sub-group" style="margin-top:14px">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
                    <span class="zpt-sub-label" style="margin:0">我的收藏方案 & 分享导入导出</span>
                    <div style="display:flex;gap:6px">
                      <button type="button" class="zpt-chip" id="zpt-save-slot-btn">+ 收藏当前</button>
                      <button type="button" class="zpt-chip" id="zpt-export-btn">导出分享</button>
                      <button type="button" class="zpt-chip" id="zpt-import-toggle-btn">导入配置</button>
                    </div>
                  </div>
                  <div class="zpt-slots-bar" id="zpt-slots-list"></div>
                  <div class="zpt-io-box" id="zpt-io-box">
                    <textarea class="zpt-io-input" id="zpt-io-textarea" placeholder="在此粘贴主题 JSON 配置以导入，或点击上方「导出分享」生成配置..."></textarea>
                    <div style="display:flex;justify-content:flex-end;gap:6px">
                      <button type="button" class="zpt-chip" id="zpt-io-copy-btn">复制 JSON</button>
                      <button type="button" class="zpt-chip" id="zpt-io-apply-btn">解析并预览导入</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section aria-label="自定义颜色与画卷预览">
            <div class="zpt-heading"><span>十三色精细调色盘</span><span style="font-size:11px;font-weight:400;opacity:0.8">修改即时渲染</span></div>
            <div class="zpt-editor">
              <div class="zpt-colors">${COLOR_KEYS.map((k) => `<label class="zpt-color-row" for="zpt-color-${k}"><span>${LABELS[k]}</span><span style="display:flex;align-items:center;gap:5px"><span class="zpt-color-value" data-value="${k}"></span><input type="color" id="zpt-color-${k}" data-color="${k}" aria-label="${LABELS[k]}"></span></label>`).join('')}</div>
              <div class="zpt-preview" aria-label="模拟界面与白描预览">
                <div class="zpt-preview-art" aria-hidden="true"></div>
                <div class="zpt-preview-top">
                  <span><i class="zpt-preview-dot"></i>ZCode · 瓷釉丹青预览</span>
                  <span class="zpt-preview-seal">山河</span>
                </div>
                <div class="zpt-preview-pane">
                  <div class="zpt-preview-sidebar">
                    <span>← 返回工作区</span>
                    <span style="opacity:0.75">● 瓷釉主题</span>
                  </div>
                  <div class="zpt-preview-card">
                    <strong>东方美学工作台</strong><br>
                    <span style="opacity:0.8;font-size:9.5px">瓷釉底纹与白描意境实时联动</span><br>
                    <span class="zpt-preview-btn">挥毫运行 →</span>
                  </div>
                </div>
                <div class="zpt-preview-code"><span style="color:var(--preview-keyword)">const</span> <span style="color:var(--preview-function)">paintScroll</span> = <span style="color:var(--preview-string)">"千里江山"</span>; <span style="color:var(--preview-comment);font-style:italic">// 意境成画</span></div>
                <div class="zpt-preview-stats">⚡ 2 轮 5 步 · 63 tok/s &nbsp;|&nbsp; ◈ 32.3K tok · 缓存命中 65%</div>
              </div>
            </div>
          </section>
        </div>
        <footer class="zpt-footer">
          <button type="button" class="zpt-btn zpt-reset">恢复官方默认</button>
          <div class="zpt-actions">
            <button type="button" class="zpt-btn zpt-cancel">取消</button>
            <button type="button" class="zpt-btn zpt-primary">应用主题</button>
          </div>
          <div class="zpt-status" aria-live="polite" style="flex-basis:100%"></div>
        </footer>
      </section>`;
    document.body.appendChild(modal);

    modal.querySelectorAll('[data-zpt-tab]').forEach((btn) =>
      btn.addEventListener('click', () => switchTab(btn.dataset.zptTab))
    );

    const applyUpdate = (mutator) => {
      mutator();
      applyTheme(draft);
      previewAndControls();
    };

    modal.querySelectorAll('[data-preset]').forEach((node) =>
      node.addEventListener('click', () =>
        applyUpdate(() => {
          draft = { ...makePreset(node.dataset.preset), greeting: draft.greeting, brandName: draft.brandName };
        })
      )
    );

    modal.querySelectorAll('[data-glaze-master]').forEach((node) =>
      node.addEventListener('click', () =>
        applyUpdate(() => {
          const mode = draft.glazeMode || effectiveMode(draft);
          const masterId = node.dataset.glazeMaster;
          const m = GLAZE_MASTER_PRESETS[masterId];
          if (m) draft = { ...makeGlazeTheme(m.variant, mode, masterId), greeting: draft.greeting, brandName: draft.brandName };
        })
      )
    );

    modal.querySelectorAll('[data-glaze-variant]').forEach((node) =>
      node.addEventListener('click', () =>
        applyUpdate(() => {
          const v = node.dataset.glazeVariant;
          const mode = draft.glazeMode || effectiveMode(draft);
          if (GLAZE_PALETTES[v]) {
            draft.engine = 'glaze';
            draft.glazeVariant = v;
            draft.glazeMode = mode;
            draft.glazeMaster = '';
            draft.custom = false;
            draft.preset = GLAZE_TO_CLASSIC_PRESET[v] || DEFAULT_PRESET;
            draft.colors = glazeColorsFor(v, mode);
            if (draft.canvasPattern === 'none') draft.canvasPattern = 'ambience';
            if (draft.composerStyle === 'native') draft.composerStyle = 'porcelain';
            if (draft.thinkingStyle === 'native') draft.thinkingStyle = 'scroll-note';
          }
        })
      )
    );

    modal.querySelectorAll('[data-glaze-mode]').forEach((node) =>
      node.addEventListener('click', () =>
        applyUpdate(() => {
          const mode = node.dataset.glazeMode === 'light' ? 'light' : 'dark';
          const v = draft.glazeVariant || 'ripple';
          draft.engine = 'glaze';
          draft.glazeVariant = v;
          draft.glazeMode = mode;
          draft.custom = false;
          draft.colors = glazeColorsFor(v, mode);
          const mastersBox = modal.querySelector('#zpt-glaze-masters');
          if (mastersBox) {
            mastersBox.innerHTML = Object.entries(GLAZE_MASTER_PRESETS)
              .map(([id, m]) => glazeMasterMarkup(id, m, mode))
              .join('');
            mastersBox.querySelectorAll('[data-glaze-master]').forEach((btn) =>
              btn.addEventListener('click', () =>
                applyUpdate(() => {
                  const mid = btn.dataset.glazeMaster;
                  const mm = GLAZE_MASTER_PRESETS[mid];
                  if (mm) draft = { ...makeGlazeTheme(mm.variant, draft.glazeMode || 'dark', mid), greeting: draft.greeting, brandName: draft.brandName };
                })
              )
            );
          }
        })
      )
    );

    const bindChipGroup = (attr, validMap, field) => {
      modal.querySelectorAll(`[${attr}]`).forEach((node) =>
        node.addEventListener('click', () => {
          const val = node.getAttribute(attr);
          if (hasOwn(validMap, val)) {
            applyUpdate(() => {
              draft[field] = val;
              if (field === 'pattern' || field === 'ink' || field === 'ornament' || field === 'font') {
                draft.custom = true;
              }
            });
          }
        })
      );
    };

    bindChipGroup('data-pattern', PATTERNS, 'pattern');
    bindChipGroup('data-ink', INK_LEVELS, 'ink');
    bindChipGroup('data-ornament', ORNAMENTS, 'ornament');
    bindChipGroup('data-font', FONTS, 'font');
    bindChipGroup('data-sidebar-tone', SIDEBAR_TONES, 'sidebarTone');
    bindChipGroup('data-canvas-pattern', CANVAS_PATTERNS, 'canvasPattern');
    bindChipGroup('data-surface-mode', SURFACE_MODES, 'surfaceMode');
    bindChipGroup('data-composer-style', COMPOSER_STYLES, 'composerStyle');
    bindChipGroup('data-send-btn', SEND_BUTTON_STYLES, 'sendButtonStyle');
    bindChipGroup('data-bubble-style', BUBBLE_STYLES, 'bubbleStyle');
    bindChipGroup('data-thinking-style', THINKING_STYLES, 'thinkingStyle');

    modal.querySelector('[data-thinking-kaiti]')?.addEventListener('click', () =>
      applyUpdate(() => {
        draft.thinkingKaiti = !draft.thinkingKaiti;
      })
    );

    modal.querySelector('#zpt-composer-opacity')?.addEventListener('input', (e) =>
      applyUpdate(() => {
        draft.composerOpacity = Number(e.target.value) || 92;
      })
    );

    modal.querySelector('#zpt-greeting')?.addEventListener('input', (event) => {
      const field = event.target;
      if (/[<>]/.test(field.value)) field.value = field.value.replace(/[<>]/g, '');
      draft.greeting = cleanBrandName(field.value);
      applyGreeting(draft.greeting);
    });

    modal.querySelector('#zpt-brand-name-input')?.addEventListener('input', (e) =>
      applyUpdate(() => {
        const cleaned = cleanBrandName(e.target.value);
        if (cleaned !== null) draft.brandName = cleaned;
      })
    );

    modal.querySelectorAll('[data-stats-toggle]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-stats-toggle');
        const api = window.__ZPT_STATS_API__;
        if (!key || !api) return;
        const cur = api.getPrefs();
        const next = api.setPrefs({ ...cur, [key]: !cur[key] });
        btn.setAttribute('aria-pressed', String(Boolean(next[key])));
      })
    );

    modal.querySelectorAll('[data-color]').forEach((node) =>
      node.addEventListener('input', () => {
        const { color } = node.dataset;
        if (COLOR_KEYS.includes(color) && isHex(node.value)) {
          applyUpdate(() => {
            draft.colors[color] = node.value.toUpperCase();
            draft.custom = true;
          });
        }
      })
    );

    // Custom Slots handlers
    const slotsList = modal.querySelector('#zpt-slots-list');
    slotsList?.addEventListener('click', (e) => {
      const delBtn = e.target.closest?.('[data-slot-del]');
      if (delBtn) {
        e.stopPropagation();
        const idx = Number(delBtn.dataset.slotDel);
        const slots = readSlots();
        slots.splice(idx, 1);
        saveSlots(slots);
        previewAndControls();
        return;
      }
      const pill = e.target.closest?.('[data-slot-load]');
      if (pill) {
        const idx = Number(pill.dataset.slotLoad);
        const slots = readSlots();
        if (slots[idx]?.theme) {
          applyUpdate(() => {
            draft = clone(slots[idx].theme);
          });
        }
      }
    });

    modal.querySelector('#zpt-save-slot-btn')?.addEventListener('click', () => {
      const slots = readSlots();
      const baseName =
        draft.engine === 'glaze' && draft.glazeVariant
          ? GLAZE_PALETTES[draft.glazeVariant]?.zh || '瓷釉'
          : PRESETS[draft.preset]?.name || '中式主题';
      const patName = PATTERNS[draft.pattern]?.name || '';
      const title = `${baseName}·${patName.slice(0, 2)}#${slots.length + 1}`;
      slots.unshift({ title, theme: clone(draft) });
      saveSlots(slots);
      previewAndControls();
      const status = modal.querySelector('.zpt-status');
      if (status) status.textContent = `已收藏方案「${title}」，可随时点击切换`;
    });

    // Import / Export handlers
    const ioBox = modal.querySelector('#zpt-io-box');
    const ioTextarea = modal.querySelector('#zpt-io-textarea');
    modal.querySelector('#zpt-export-btn')?.addEventListener('click', () => {
      if (!ioBox || !ioTextarea) return;
      ioBox.setAttribute('data-open', 'true');
      ioTextarea.value = JSON.stringify(draft, null, 2);
      ioTextarea.select?.();
      try {
        navigator.clipboard?.writeText(ioTextarea.value);
      } catch (_e) {}
      const status = modal.querySelector('.zpt-status');
      if (status) status.textContent = '已生成当前主题 JSON 配置，可复制分享给他人';
    });
    modal.querySelector('#zpt-import-toggle-btn')?.addEventListener('click', () => {
      if (!ioBox) return;
      const isOpen = ioBox.getAttribute('data-open') === 'true';
      ioBox.setAttribute('data-open', isOpen ? 'false' : 'true');
    });
    modal.querySelector('#zpt-io-copy-btn')?.addEventListener('click', () => {
      if (!ioTextarea) return;
      ioTextarea.select?.();
      try {
        navigator.clipboard?.writeText(ioTextarea.value);
      } catch (_e) {}
      const status = modal.querySelector('.zpt-status');
      if (status) status.textContent = '已复制主题配置 JSON 到剪贴板';
    });
    modal.querySelector('#zpt-io-apply-btn')?.addEventListener('click', () => {
      if (!ioTextarea) return;
      const status = modal.querySelector('.zpt-status');
      try {
        const parsed = valid(JSON.parse(ioTextarea.value));
        if (!parsed) {
          if (status) status.textContent = '⚠️ 导入失败：JSON 格式或颜色值不合法';
          return;
        }
        applyUpdate(() => {
          draft = clone(parsed);
        });
        if (status) status.textContent = `✅ 已成功导入并预览「${PRESETS[draft.preset].name}」，点击应用主题即可保存`;
      } catch (_e) {
        if (status) status.textContent = '⚠️ 导入失败：请检查 JSON 语法是否完整';
      }
    });

    modal.querySelector('.zpt-close').addEventListener('click', () => closeModal());
    modal.querySelector('.zpt-cancel').addEventListener('click', () => closeModal());
    modal.querySelector('.zpt-primary').addEventListener('click', () => closeModal(true));
    modal.querySelector('.zpt-reset').addEventListener('click', resetToOfficial);
    modal.addEventListener('mousedown', (event) => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = [...modal.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled)')];
      if (!focusables.length) return;
      if (event.shiftKey && document.activeElement === focusables[0]) {
        focusables.at(-1).focus();
        event.preventDefault();
      } else if (!event.shiftKey && document.activeElement === focusables.at(-1)) {
        focusables[0].focus();
        event.preventDefault();
      }
    });

    switchTab(activeTab);
    applyTheme(draft);
    previewAndControls();
    modal.querySelector('.zpt-close').focus();
  }

  function themeSummary() {
    if (!committed) return '当前：跟随 ZCode 官方主题';
    const baseName =
      committed.engine === 'glaze' && committed.glazeVariant
        ? `瓷釉·${GLAZE_PALETTES[committed.glazeVariant]?.zh || committed.glazeVariant}${committed.glazeMaster ? `（${GLAZE_MASTER_PRESETS[committed.glazeMaster]?.name || ''}）` : ''}`
        : PRESETS[committed.preset]?.name || committed.preset;
    const patName = PATTERNS[committed.pattern]?.name;
    const suffix = committed.custom ? '（自定义）' : '';
    return patName && committed.pattern !== 'none'
      ? `当前：${baseName}${suffix} · 线条画：${patName}`
      : `当前：${baseName}${suffix}`;
  }

  function refreshSettingsLabel() {
    const label = document.getElementById('zpt-settings-current');
    if (label && label.textContent !== themeSummary()) label.textContent = themeSummary();
  }

  function mountSettingsEntry() {
    const content = document.querySelector('[data-active-section="appearance"] .space-y-0.px-0');
    if (!content || content.querySelector('#zpt-settings-row')) {
      refreshSettingsLabel();
      return;
    }
    const row = document.createElement('div');
    row.id = 'zpt-settings-row';
    row.innerHTML = `
      <div class="zpt-settings-layout">
        <div>
          <div class="zpt-settings-title"><span class="zpt-seal-badge">瓷釉</span> 自定义中式主题与瓷釉工坊</div>
          <div class="zpt-settings-desc" id="zpt-settings-current"></div>
        </div>
        <button id="zpt-settings-open" type="button" aria-label="打开自定义主题管理器">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 8h.01M15 7h.01M17 13h.01M9 16h.01"/><path d="M13 17c0 2 4 3 4 0"/></svg>
          管理主题
        </button>
      </div>`;
    row.querySelector('#zpt-settings-open').addEventListener('click', openModal);
    content.appendChild(row);
    refreshSettingsLabel();
  }

  function start() {
    if (window.__ZCODE_THEME_MANAGER_LOADED__) return;
    window.__ZCODE_THEME_MANAGER_LOADED__ = VERSION;
    setupCss();
    applyTheme(committed);
    mountSettingsEntry();
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', (event) => {
        if (event.altKey && event.shiftKey && (event.key === 'T' || event.key === 't')) {
          event.preventDefault();
          if (modal) closeModal();
          else openModal();
        }
      });
    }
    let refreshTimer = null;
    const refresh = () => {
      if (refreshTimer) return;
      refreshTimer = setTimeout(() => {
        refreshTimer = null;
        mountSettingsEntry();
        const active = draft || committed;
        if (active) mountShellTheme();
        if (active?.brandName) syncBrandBadge(active.brandName);
      }, 350);
    };
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (window.__ZPT_TEST_MODE__) {
    window.__ZPT_TEST_API__ = {
      PRESETS,
      GLAZE_PALETTES,
      GLAZE_MASTER_PRESETS,
      GLAZE_TO_CLASSIC_PRESET,
      SIDEBAR_TONES,
      CANVAS_PATTERNS,
      SURFACE_MODES,
      COMPOSER_STYLES,
      SEND_BUTTON_STYLES,
      BUBBLE_STYLES,
      THINKING_STYLES,
      LEGACY_PRESET_MAP,
      PATTERNS,
      INK_LEVELS,
      ORNAMENTS,
      FONTS,
      COLOR_KEYS,
      oklchToHex,
      glazeColorsFor,
      makeGlazeTheme,
      valid,
      makePreset,
      readStored,
      persist,
      readSlots,
      saveSlots,
      applyTheme,
      isHex,
      effectiveMode,
      getCommitted: () => committed,
      mountSettingsEntry,
      mountShellTheme,
      themeSummary,
    };
    return;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
