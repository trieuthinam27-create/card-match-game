/**
 * 计分系统 - 管理分数、星级评价和奖励
 */

export interface ScoreResult {
    totalScore: number;
    stars: number;          // 1-3星
    coins: number;
    exp: number;
    isNewRecord: boolean;
}

export interface LevelRecord {
    levelId: number;
    bestScore: number;
    bestStars: number;
    playCount: number;
    lastPlayTime: number;
}

export class ScoreSystem {
    private currentScore: number = 0;
    private matchCount: number = 0;
    private chainCount: number = 0;
    private maxCombo: number = 0;
    private startTime: number = 0;
    private records: Map<number, LevelRecord> = new Map();

    /**
     * 开始新关卡
     */
    startLevel(): void {
        this.currentScore = 0;
        this.matchCount = 0;
        this.chainCount = 0;
        this.maxCombo = 0;
        this.startTime = Date.now();
    }

    /**
     * 添加消除分数
     */
    addMatchScore(baseScore: number, combo: number, chainLength: number): number {
        this.matchCount++;
        this.chainCount += chainLength;
        this.maxCombo = Math.max(this.maxCombo, combo);

        // 基础分 + 连击加成 + 连锁加成
        const comboBonus = combo > 1 ? (combo - 1) * 20 : 0;
        const chainBonus = chainLength * 50;
        const totalPoints = baseScore + comboBonus + chainBonus;

        this.currentScore += totalPoints;
        return totalPoints;
    }

    /**
     * 计算最终评价
     */
    calculateResult(levelId: number, timeLimit: number): ScoreResult {
        const elapsedTime = (Date.now() - this.startTime) / 1000;

        // 时间奖励（如果有时间限制）
        let timeBonus = 0;
        if (timeLimit > 0) {
            const remainingTime = Math.max(0, timeLimit - elapsedTime);
            timeBonus = Math.floor(remainingTime * 10);
        }

        // 连击奖励
        const comboBonus = this.maxCombo > 3 ? (this.maxCombo - 3) * 100 : 0;

        // 总分
        const totalScore = this.currentScore + timeBonus + comboBonus;

        // 星级评价
        const stars = this.calculateStars(totalScore, elapsedTime, timeLimit);

        // 奖励
        const coins = this.calculateCoins(stars);
        const exp = this.calculateExp(stars);

        // 检查是否新纪录
        const existingRecord = this.records.get(levelId);
        const isNewRecord = !existingRecord || totalScore > existingRecord.bestScore;

        // 更新记录
        this.updateRecord(levelId, totalScore, stars);

        return {
            totalScore,
            stars,
            coins,
            exp,
            isNewRecord
        };
    }

    /**
     * 计算星级
     */
    private calculateStars(score: number, time: number, timeLimit: number): number {
        // 基础星级（根据分数）
        let stars = 1;
        if (score >= 500) stars = 2;
        if (score >= 1000) stars = 3;

        // 时间加成
        if (timeLimit > 0 && time < timeLimit * 0.5) {
            stars = Math.min(3, stars + 1);
        }

        return stars;
    }

    /**
     * 计算金币奖励
     */
    private calculateCoins(stars: number): number {
        return stars * 50;
    }

    /**
     * 计算经验值奖励
     */
    private calculateExp(stars: number): number {
        return stars * 25;
    }

    /**
     * 更新记录
     */
    private updateRecord(levelId: number, score: number, stars: number): void {
        const existing = this.records.get(levelId);

        if (!existing || score > existing.bestScore) {
            this.records.set(levelId, {
                levelId,
                bestScore: score,
                bestStars: Math.max(stars, existing?.bestStars || 0),
                playCount: (existing?.playCount || 0) + 1,
                lastPlayTime: Date.now()
            });
        } else {
            existing.playCount++;
            existing.lastPlayTime = Date.now();
        }
    }

    /**
     * 获取关卡记录
     */
    getRecord(levelId: number): LevelRecord | undefined {
        return this.records.get(levelId);
    }

    /**
     * 获取当前分数
     */
    getCurrentScore(): number {
        return this.currentScore;
    }

    /**
     * 获取当前连击
     */
    getCurrentCombo(): number {
        return this.maxCombo;
    }

    /**
     * 获取游戏时间（秒）
     */
    getElapsedTime(): number {
        return (Date.now() - this.startTime) / 1000;
    }
}
