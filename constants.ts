
import { GachaResult } from './types';

export const BIBLE_QUOTES = [
  "你说得对，但是《原神》是由米哈游自主研发的一款全新开放世界冒险游戏...",
  "黑暗降临！黑暗降临！",
  "感觉不如...原神...画质。",
  "不玩原神的人，注定度过一个相对失败的人生。",
  "米哈游是天！",
  "op怎么你了？吃你家大米了？",
  "原来你也玩原神？（狂喜）",
  "这游戏，只有高智商才能玩懂。",
  "满命满精，这就是我的忍道。",
  "这里是提瓦特，不是现实！",
  "我超，O！",
  "玩原神玩的。",
  "这种文化输出，某些友商做得到吗？",
  "塞尔达？那个抄袭原神的游戏？",
  "3个纠缠之缘，打发叫花子呢？（转头充648）",
  "启动！启动！启动！"
];

export const XP_ERROR_QUOTES = [
  "致命错误：检测到大脑皮层已光滑。",
  "警告：原神浓度过高 (999%)，请立即停止。",
  "System32 被派蒙吃掉了。",
  "错误 404：现实生活 Not Found。",
  "检测到大量 OP 正在靠近！",
  "原神启动失败：您的智商余额不足。",
  "米哈游温馨提示：该玩家已魔怔。",
  "正在卸载：您的逻辑思维模块...",
  "严重故障：试图理解《原神》剧情导致 CPU 过热。",
  "警告：原批病毒正在复制...",
  "你是 OP 吗？(Y/N)",
  "无法连接到现实世界服务器。",
  "恭喜：您已获得“赛博孝子”称号。",
  "内存溢出：waifu_cache 占用 100%。"
];

export const SYSTEM_LOGS = [
  "正在加载老婆纹理包 (waifu_textures.pac)...",
  "注入高浓度 Copium...",
  "正在连接天理服务器 (Celestia_Net)...",
  "检测到社会信用积分变化...",
  "智商限制器已解除...",
  "警告：已连续 300 天未触摸草地。",
  "钱包余额：0 Mora。",
  "正在下载 999GB 更新包...",
  "原神浓度检测：999% (致命)",
];

export const GACHA_POOL: GachaResult[] = [
  // --- 5 Star Characters ---
  { name: "七七 (5★)", rarity: 5, type: 'character' },
  { name: "七七 (5★)", rarity: 5, type: 'character' }, // Weighting Qiqi higher for meme
  { name: "刻晴 (5★)", rarity: 5, type: 'character' },
  { name: "迪卢克 (5★)", rarity: 5, type: 'character' },
  { name: "琴 (5★)", rarity: 5, type: 'character' },
  { name: "莫娜 (5★)", rarity: 5, type: 'character' },
  { name: "钟离 (5★)", rarity: 5, type: 'character' },
  { name: "雷电将军 (5★)", rarity: 5, type: 'character' },
  { name: "纳西妲 (5★)", rarity: 5, type: 'character' },
  { name: "芙宁娜 (5★)", rarity: 5, type: 'character' },
  { name: "那维莱特 (5★)", rarity: 5, type: 'character' },
  { name: "胡桃 (5★)", rarity: 5, type: 'character' },
  { name: "阿蕾奇诺 (5★)", rarity: 5, type: 'character' },
  { name: "克洛琳德 (5★)", rarity: 5, type: 'character' },
  { name: "玛拉妮 (5★)", rarity: 5, type: 'character' },
  { name: "基尼奇 (5★)", rarity: 5, type: 'character' },
  
  // --- 5 Star Weapons ---
  { name: "天空之脊 (5★)", rarity: 5, type: 'weapon' },
  { name: "狼的末路 (5★)", rarity: 5, type: 'weapon' },
  { name: "阿莫斯之弓 (5★)", rarity: 5, type: 'weapon' },
  { name: "大魔术 (5★)", rarity: 5, type: 'weapon' },
  { name: "赦罪 (5★)", rarity: 5, type: 'weapon' },

  // --- 4 Star ---
  { name: "芭芭拉 (4★)", rarity: 4, type: 'character' },
  { name: "香菱 (4★)", rarity: 4, type: 'character' },
  { name: "班尼特 (4★)", rarity: 4, type: 'character' },
  { name: "行秋 (4★)", rarity: 4, type: 'character' },
  { name: "久岐忍 (4★)", rarity: 4, type: 'character' },
  { name: "菲谢尔 (4★)", rarity: 4, type: 'character' },
  { name: "诺艾尔 (4★)", rarity: 4, type: 'character' },
  { name: "嘉明 (4★)", rarity: 4, type: 'character' },
  { name: "赛索斯 (4★)", rarity: 4, type: 'character' },
  { name: "祭礼剑 (4★)", rarity: 4, type: 'weapon' },
  { name: "流浪乐章 (4★)", rarity: 4, type: 'weapon' },
  { name: "西风长枪 (4★)", rarity: 4, type: 'weapon' },

  // --- 3 Star Trash ---
  { name: "以理服人 (3★)", rarity: 3, type: 'weapon' },
  { name: "神射手之誓 (3★)", rarity: 3, type: 'weapon' },
  { name: "黑缨枪 (3★)", rarity: 3, type: 'weapon' },
  { name: "黎明神剑 (3★)", rarity: 3, type: 'weapon' },
  { name: "讨龙英杰谭 (3★)", rarity: 3, type: 'weapon' },
  { name: "铁影阔剑 (3★)", rarity: 3, type: 'weapon' },
  { name: "沐浴龙血的剑 (3★)", rarity: 3, type: 'weapon' },
  { name: "弹弓 (3★)", rarity: 3, type: 'weapon' },
  { name: "翡玉法球 (3★)", rarity: 3, type: 'weapon' },
];
