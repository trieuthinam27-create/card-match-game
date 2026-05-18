/**
 * 分享管理器 - 处理微信分享功能
 */

export interface ShareData {
    title: string;
    imageUrl: string;
    query: string;
}

export class ShareManager {
    private static instance: ShareManager;
    private shareTemplates: ShareData[] = [];

    static getInstance(): ShareManager {
        if (!ShareManager.instance) {
            ShareManager.instance = new ShareManager();
        }
        return ShareManager.instance;
    }

    constructor() {
        this.initShareTemplates();
    }

    /**
     * 初始化分享模板
     */
    private initShareTemplates(): void {
        this.shareTemplates = [
            {
                title: '我在翻牌大作战中获得了3星！你能超过我吗？',
                imageUrl: 'textures/share/share_3star.png',
                query: 'challenge=3star'
            },
            {
                title: '翻牌大作战太难了！我卡在第5关了，快来帮我！',
                imageUrl: 'textures/share/share_help.png',
                query: 'help=level5'
            },
            {
                title: '我连续消除了10组卡牌！你能打破我的记录吗？',
                imageUrl: 'textures/share/share_combo.png',
                query: 'challenge=combo10'
            },
            {
                title: '翻牌大作战 - 每日挑战等你来战！',
                imageUrl: 'textures/share/share_daily.png',
                query: 'mode=daily'
            },
            {
                title: '我在翻牌大作战中击败了99%的好友！',
                imageUrl: 'textures/share/share_rank.png',
                query: 'challenge=rank'
            }
        ];
    }

    /**
     * 分享到好友
     */
    shareToFriend(templateIndex: number = 0): void {
        const template = this.shareTemplates[templateIndex % this.shareTemplates.length];

        // 微信小游戏分享API
        wx.shareAppMessage({
            title: template.title,
            imageUrl: template.imageUrl,
            query: template.query
        });
    }

    /**
     * 分享到朋友圈
     */
    shareToTimeline(): void {
        wx.shareTimeline({
            title: '翻牌大作战 - 最近超火的卡牌消除游戏！',
            imageUrl: 'textures/share/share_timeline.png'
        });
    }

    /**
     * 设置分享菜单
     */
    setupShareMenu(): void {
        wx.showShareMenu({
            withShareTicket: true,
            menus: ['shareAppMessage', 'shareTimeline']
        });

        // 监听分享事件
        wx.onShareAppMessage(() => {
            return this.shareTemplates[0];
        });
    }

    /**
     * 根据游戏状态生成分享文案
     */
    generateShareText(levelId: number, score: number, stars: number): string {
        if (stars === 3) {
            return `我在翻牌大作战第${levelId}关获得了3星满分！得分${score}分，你能超过我吗？`;
        } else if (score > 1000) {
            return `翻牌大作战第${levelId}关我得了${score}分！你能打破我的记录吗？`;
        } else {
            return `翻牌大作战太好玩了！我已经玩到第${levelId}关了！`;
        }
    }

    /**
     * 求助分享
     */
    shareForHelp(levelId: number): void {
        wx.shareAppMessage({
            title: `翻牌大作战第${levelId}关太难了！快来帮我！`,
            imageUrl: 'textures/share/share_help.png',
            query: `help=level${levelId}`
        });
    }

    /**
     * 挑战分享
     */
    shareChallenge(levelId: number, score: number): void {
        wx.shareAppMessage({
            title: `我在翻牌大作战第${levelId}关得了${score}分！你能超过我吗？`,
            imageUrl: 'textures/share/share_challenge.png',
            query: `challenge=level${levelId}&score=${score}`
        });
    }
}
