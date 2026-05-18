/**
 * 插屏广告管理器
 */

export class Interstitial {
    private static instance: Interstitial;
    private adUnitId: string = '';
    private interstitialAd: any = null;
    private isLoaded: boolean = false;
    private showCount: number = 0;
    private maxShowPerSession: number = 3; // 每局最多展示3次

    static getInstance(): Interstitial {
        if (!Interstitial.instance) {
            Interstitial.instance = new Interstitial();
        }
        return Interstitial.instance;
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
        if (!wx.createInterstitialAd) {
            console.warn('当前环境不支持插屏广告');
            return;
        }

        this.interstitialAd = wx.createInterstitialAd({
            adUnitId: this.adUnitId
        });

        this.interstitialAd.onLoad(() => {
            console.log('插屏广告加载成功');
            this.isLoaded = true;
        });

        this.interstitialAd.onError((err: any) => {
            console.error('插屏广告加载失败', err);
            this.isLoaded = false;
        });

        this.interstitialAd.onClose(() => {
            console.log('插屏广告关闭');
        });
    }

    /**
     * 显示广告
     */
    show(): boolean {
        if (!this.interstitialAd) {
            console.warn('广告未初始化');
            return false;
        }

        if (this.showCount >= this.maxShowPerSession) {
            console.log('已达本局最大展示次数');
            return false;
        }

        if (this.isLoaded) {
            this.interstitialAd.show();
            this.showCount++;
            return true;
        }

        return false;
    }

    /**
     * 检查是否可以展示
     */
    canShow(): boolean {
        return this.isLoaded && this.showCount < this.maxShowPerSession;
    }

    /**
     * 预加载广告
     */
    preload(): void {
        if (this.interstitialAd && !this.isLoaded) {
            this.interstitialAd.load();
        }
    }

    /**
     * 重置展示计数（新局开始时调用）
     */
    resetCount(): void {
        this.showCount = 0;
    }

    /**
     * 在关卡切换时展示
     */
    showOnLevelChange(): void {
        // 每2关展示一次
        if (this.showCount < 2) {
            this.show();
        }
    }
}
