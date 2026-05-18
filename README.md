# 翻牌大作战 - 微信小程序卡牌消除游戏

一款创新的卡牌消除小游戏，融合三消玩法与社交裂变机制。

## 游戏特色

- **连锁反应**：消除后触发周围卡牌翻转，制造意外惊喜
- **好友干扰**：给好友发送干扰牌，增加社交互动
- **每日挑战**：全服同题限时挑战，实时排行榜
- **地狱难度**：第1关教学，第2关正常，第3关开始地狱模式

## 技术栈

- **游戏引擎**：Cocos Creator 3.x
- **编程语言**：TypeScript
- **后端**：微信云开发（云函数 + 云数据库）
- **广告**：微信广告组件
- **社交**：微信开放能力

## 项目结构

```
card-match-game/
├── assets/                    # 游戏资源
│   ├── scenes/               # 场景文件
│   ├── scripts/              # 脚本文件
│   │   ├── core/             # 核心逻辑
│   │   ├── ui/               # UI组件
│   │   ├── social/           # 社交功能
│   │   └── ads/              # 广告模块
│   ├── prefabs/              # 预制体
│   ├── textures/             # 纹理资源
│   └── audio/                # 音效资源
├── cloud/                    # 云函数
├── level-design/             # 关卡设计文档
├── docs/                     # 项目文档
└── build/                    # 构建输出（git忽略）
```

## 开发环境

1. 安装 [Cocos Dashboard](https://www.cocos.com/creator)
2. 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
3. 克隆本仓库
4. 用 Cocos Creator 打开项目
5. 构建发布为微信小游戏

## 开发进度

- [x] 项目初始化
- [ ] 核心玩法原型
- [ ] 卡牌系统
- [ ] 关卡生成算法
- [ ] 社交功能
- [ ] 广告变现
- [ ] UI美化
- [ ] 测试与上线

## 许可证

MIT License
