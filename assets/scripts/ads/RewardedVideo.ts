/**
 * 激励视频广告管理器
 */

export enum AdRewardType {
    REVIVE = 'revive',       // 复活
    HINT = 'hint',           // 提示
    SHUFFLE = 'shuffle',     // 洗牌
    COINS = 'coins'          // 金币
}

export interface AdReward {
    type: AdRewardType;
    amount: number;
}

export class RewardedVideo {
    private static instance: RewardedVideo;
    private adUnitId: string = '';
    private rewardedAd: any = null;
    private isLoaded: boolean = false;
    private onRewardCallback: ((reward: AdReward) => void) | null = null;

    static getInstance(): RewardedVideo {
        if (!RewardedVideo.instance) {
            RewardedVideo.instance = new RewardedVideo();
        }
        return RewardedVideo.instance;
    }

    /**
     * 初始化广告
     */
    init(adUnitId: string): void {
        this.adUnitId = adUnitId;
        this.createAd();
    }

    /**
     * 创建广告实例
     */
    private createAd(): void {
        if (!wx.createRewardedVideoAd) {
            console.warn('当前环境不支持激励视频广告');
            return;
        }

        this.rewardedAd = wx.createRewardedVideoAd({
            adUnitId: this.adUnitId
        });

        this.rewardedAd.onLoad(() => {
            console.log('激励视频广告加载成功');
            this.isLoaded = true;
        });

        this.rewardedAd.onError((err: any) => {
            console.error('激励视频广告加载失败', err);
            this.isLoaded = false;
        });

        this.rewardedAd.onClose((res: any) => {
            if (res && res.isEnded) {
                // 用户完整观看了广告
                console.log('广告观看完成');
                if (this.onRewardCallback) {
                    this.onRewardCallback(this.getPendingReward());
                }
            } else {
                console.log('广告中途关闭');
            }
            this.onRewardCallback = null;
        });
    }

    /**
     * 获取待发放的奖励
     */
    private getPendingReward(): AdReward {
        // 根据场景返回对应奖励
        return { type: AdRewardType.REVIVE, amount: 1 };
    }

    /**
     * 显示广告
     */
    show(rewardType: AdRewardType, callback: (reward: AdReward) => void): void {
        if (!this.rewardedAd) {
            console.warn('广告未初始化');
            return;
        }

        this.onRewardCallback = callback;

        if (this.isLoaded) {
            this.rewardedAd.show();
        } else {
            console.log('广告未加载，尝试加载');
            this.rewardedAd.load().then(() => {
                this.rewardedAd.show();
            });
        }
    }

    /**
     * 检查广告是否已加载
     */
    isAdLoaded(): boolean {
        return this.isLoaded;
    }

    /**
     * 预加载广告
     */
    preload(): void {
        if (this.rewardedAd && !this.isLoaded) {
            this.rewardedAd.load();
        }
    }

    /**
     * 复活广告
     */
    showReviveAd(callback: (success: boolean) => void): void {
        this.show(AdRewardType.REVIVE, (reward) => {
            callback(true);
        });
    }

    /**
     * 获取提示广告
     */
    showHintAd(callback: (success: boolean) => void): void {
        this.show(AdRewardType.HINT, (reward) => {
            callback(true);
        });
    }

    /**
     * 洗牌广告
     */
    showShuffleAd(callback: (success: boolean) => void): void {
        this.show(AdRewardType.SHUFFLE, (reward) => {
            callback(true);
        });
    }
}
