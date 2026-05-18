/**
 * 匹配引擎 - 处理卡牌匹配逻辑和连锁反应
 */

import { CardData, CardState, CardManager } from './CardManager';

export interface MatchResult {
    success: boolean;
    eliminatedCards: CardData[];
    chainReaction: ChainReactionResult;
    score: number;
    combo: number;
}

export interface ChainReactionResult {
    triggered: boolean;
    unblockedCards: CardData[];
    autoMatches: CardData[];
    totalChainLength: number;
}

export class MatchEngine {
    private cardManager: CardManager;
    private comboCount: number = 0;
    private lastMatchTime: number = 0;
    private comboTimeout: number = 3000; // 3秒内连续消除算连击

    constructor(cardManager: CardManager) {
        this.cardManager = cardManager;
    }

    /**
     * 尝试匹配
     */
    tryMatch(): MatchResult {
        const matchResult = this.cardManager.checkMatch();

        if (!matchResult.matched || !matchResult.cards) {
            return {
                success: false,
                eliminatedCards: [],
                chainReaction: { triggered: false, unblockedCards: [], autoMatches: [], totalChainLength: 0 },
                score: 0,
                combo: 0
            };
        }

        // 更新连击
        const now = Date.now();
        if (now - this.lastMatchTime < this.comboTimeout) {
            this.comboCount++;
        } else {
            this.comboCount = 1;
        }
        this.lastMatchTime = now;

        // 消除卡牌
        const { eliminated, unblocked } = this.cardManager.eliminateMatched();

        // 计算连锁反应
        const chainReaction = this.calculateChainReaction(unblocked);

        // 计算分数
        const score = this.calculateScore(eliminated.length, this.comboCount, chainReaction.totalChainLength);

        return {
            success: true,
            eliminatedCards: eliminated,
            chainReaction,
            score,
            combo: this.comboCount
        };
    }

    /**
     * 计算连锁反应
     */
    private calculateChainReaction(initialUnblocked: CardData[]): ChainReactionResult {
        const allUnblocked: CardData[] = [...initialUnblocked];
        const autoMatches: CardData[] = [];
        let chainLength = 0;

        // 检查解锁的牌是否能自动匹配
        let currentUnblocked = initialUnblocked;

        while (currentUnblocked.length > 0) {
            const nextUnblocked: CardData[] = [];

            // 按类型分组
            const typeGroups = new Map<number, CardData[]>();
            for (const card of currentUnblocked) {
                if (!typeGroups.has(card.type)) {
                    typeGroups.set(card.type, []);
                }
                typeGroups.get(card.type)!.push(card);
            }

            // 找出能自动匹配的（3张相同）
            for (const [type, cards] of typeGroups) {
                if (cards.length >= 3) {
                    const matchCards = cards.slice(0, 3);
                    autoMatches.push(...matchCards);

                    // 标记为消除
                    for (const card of matchCards) {
                        card.state = CardState.ELIMINATED;
                    }

                    chainLength++;

                    // 检查新解锁的牌
                    for (const card of matchCards) {
                        for (const blockedId of card.blockedBy) {
                            const blockedCard = this.cardManager.getAllCards().find(c => c.id === blockedId);
                            if (blockedCard &&
                                blockedCard.state === CardState.FACE_DOWN &&
                                !this.cardManager.isCardBlocked(blockedId)) {
                                nextUnblocked.push(blockedCard);
                                allUnblocked.push(blockedCard);
                            }
                        }
                    }
                }
            }

            currentUnblocked = nextUnblocked;
        }

        return {
            triggered: chainLength > 0,
            unblockedCards: allUnblocked,
            autoMatches,
            totalChainLength: chainLength
        };
    }

    /**
     * 计算分数
     */
    private calculateScore(matchCount: number, combo: number, chainLength: number): number {
        const baseScore = matchCount * 10;
        const comboBonus = combo > 1 ? (combo - 1) * 20 : 0;
        const chainBonus = chainLength * 50;

        return baseScore + comboBonus + chainBonus;
    }

    /**
     * 重置连击
     */
    resetCombo(): void {
        this.comboCount = 0;
    }

    /**
     * 获取当前连击数
     */
    getCombo(): number {
        return this.comboCount;
    }
}
