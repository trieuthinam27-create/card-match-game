/**
 * 排行榜管理器 - 处理好友排行榜和地域排行榜
 */

export interface RankEntry {
    userId: string;
    nickname: string;
    avatarUrl: string;
    score: number;
    level: number;
    stars: number;
    province?: string;
}

export class RankBoard {
    private static instance: RankBoard;
    private friendRank: RankEntry[] = [];
    private provinceRank: RankEntry[] = [];
    private userProvince: string = '';

    static getInstance(): RankBoard {
        if (!RankBoard.instance) {
            RankBoard.instance = new RankBoard();
        }
        return RankBoard.instance;
    }

    /**
     * 初始化排行榜
     */
    init(): void {
        this.loadFriendRank();
        this.loadProvinceRank();
    }

    /**
     * 加载好友排行榜
     */
    private loadFriendRank(): void {
        // 使用微信关系链数据
        wx.getFriendCloudStorage({
            keyList: ['score', 'level', 'stars'],
            success: (res) => {
                this.friendRank = res.data.map((item: any) => ({
                    userId: item.nickname,
                    nickname: item.nickname,
                    avatarUrl: item.avatarUrl,
                    score: this.parseKVData(item.KVData, 'score'),
                    level: this.parseKVData(item.KVData, 'level'),
                    stars: this.parseKVData(item.KVData, 'stars')
                }));

                // 按分数排序
                this.friendRank.sort((a, b) => b.score - a.score);
            }
        });
    }

    /**
     * 解析KV数据
     */
    private parseKVData(kvData: any[], key: string): number {
        const item = kvData?.find((d: any) => d.key === key);
        return item ? parseInt(item.value) || 0 : 0;
    }

    /**
     * 加载省份排行榜
     */
    private loadProvinceRank(): void {
        // 调用云函数获取省份排行榜
        wx.cloud.callFunction({
            name: 'getProvinceRank',
            data: { province: this.userProvince },
            success: (res: any) => {
                this.provinceRank = res.result || [];
            }
        });
    }

    /**
     * 更新用户分数
     */
    updateScore(score: number, level: number, stars: number): void {
        // 更新微信开放数据
        wx.setUserCloudStorage({
            KVData: [
                { key: 'score', value: score.toString() },
                { key: 'level', value: level.toString() },
                { key: 'stars', value: stars.toString() }
            ]
        });

        // 更新云数据库
        wx.cloud.callFunction({
            name: 'updateUserScore',
            data: { score, level, stars }
        });
    }

    /**
     * 获取好友排行榜
     */
    getFriendRank(): RankEntry[] {
        return [...this.friendRank];
    }

    /**
     * 获取省份排行榜
     */
    getProvinceRank(): RankEntry[] {
        return [...this.provinceRank];
    }

    /**
     * 获取用户排名
     */
    getUserRank(): { friendRank: number; provinceRank: number } {
        const userId = 'current_user'; // 需要从登录获取

        const friendRank = this.friendRank.findIndex(e => e.userId === userId) + 1;
        const provinceRank = this.provinceRank.findIndex(e => e.userId === userId) + 1;

        return { friendRank, provinceRank };
    }

    /**
     * 设置用户省份
     */
    setProvince(province: string): void {
        this.userProvince = province;
    }

    /**
     * 获取超越好友百分比
     */
    getBeatPercent(): number {
        const userScore = this.friendRank.find(e => e.userId === 'current_user')?.score || 0;
        const beatCount = this.friendRank.filter(e => e.score < userScore).length;
        return Math.floor((beatCount / this.friendRank.length) * 100);
    }
}
