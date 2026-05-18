/**
 * 卡牌管理器 - 管理卡牌的创建、状态和交互
 */

export enum CardState {
    FACE_DOWN = 'face_down',
    FACE_UP = 'face_up',
    MATCHED = 'matched',
    ELIMINATED = 'eliminated'
}

export interface CardData {
    id: number;
    type: number;        // 卡牌图案类型
    row: number;
    col: number;
    layer: number;
    state: CardState;
    blockedBy: number[]; // 被哪些卡牌压住
    blocks: number[];    // 压住哪些卡牌
}

export class CardManager {
    private cards: Map<number, CardData> = new Map();
    private selectedCards: CardData[] = [];
    private nextId: number = 0;

    /**
     * 初始化关卡卡牌
     */
    initLevel(rows: number, cols: number, layers: number, cardTypes: number): void {
        this.cards.clear();
        this.selectedCards = [];
        this.nextId = 0;

        // 生成卡牌类型分布（确保每种类型都是3的倍数）
        const totalCards = rows * cols * layers;
        const typeDistribution = this.generateTypeDistribution(totalCards, cardTypes);

        // 创建卡牌并分配位置
        let typeIndex = 0;
        for (let layer = 0; layer < layers; layer++) {
            for (let row = 0; row < rows; row++) {
                for (let col = 0; col < cols; col++) {
                    if (typeIndex < typeDistribution.length) {
                        const card: CardData = {
                            id: this.nextId++,
                            type: typeDistribution[typeIndex],
                            row,
                            col,
                            layer,
                            state: CardState.FACE_DOWN,
                            blockedBy: [],
                            blocks: []
                        };
                        this.cards.set(card.id, card);
                        typeIndex++;
                    }
                }
            }
        }

        // 计算遮挡关系
        this.calculateBlockingRelations();
    }

    /**
     * 生成卡牌类型分布
     */
    private generateTypeDistribution(totalCards: number, cardTypes: number): number[] {
        // 确保总数是3的倍数
        const adjustedTotal = Math.ceil(totalCards / 3) * 3;
        const types: number[] = [];

        // 每种类型3张
        for (let i = 0; i < adjustedTotal / 3; i++) {
            const type = i % cardTypes;
            types.push(type, type, type);
        }

        // 随机打乱
        return this.shuffleArray(types);
    }

    /**
     * 洗牌算法 (Fisher-Yates)
     */
    private shuffleArray<T>(array: T[]): T[] {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    /**
     * 计算卡牌遮挡关系
     */
    private calculateBlockingRelations(): void {
        const cardsArray = Array.from(this.cards.values());

        for (const card of cardsArray) {
            if (card.layer === 0) continue;

            // 查找下层同位置或相邻位置的卡牌
            const belowCards = cardsArray.filter(c =>
                c.layer === card.layer - 1 &&
                Math.abs(c.row - card.row) <= 1 &&
                Math.abs(c.col - card.col) <= 1
            );

            for (const below of belowCards) {
                card.blockedBy.push(below.id);
                below.blocks.push(card.id);
            }
        }
    }

    /**
     * 翻转卡牌
     */
    flipCard(cardId: number): { success: boolean; card?: CardData; error?: string } {
        const card = this.cards.get(cardId);
        if (!card) {
            return { success: false, error: '卡牌不存在' };
        }

        if (card.state !== CardState.FACE_DOWN) {
            return { success: false, error: '卡牌已翻转' };
        }

        // 检查是否被压住
        if (this.isCardBlocked(cardId)) {
            return { success: false, error: '卡牌被压住，无法翻转' };
        }

        card.state = CardState.FACE_UP;
        this.selectedCards.push(card);

        return { success: true, card };
    }

    /**
     * 检查卡牌是否被压住
     */
    isCardBlocked(cardId: number): boolean {
        const card = this.cards.get(cardId);
        if (!card) return true;

        // 检查是否有上层未消除的牌压住它
        return card.blocks.some(blockId => {
            const blocker = this.cards.get(blockId);
            return blocker && blocker.state !== CardState.ELIMINATED;
        });
    }

    /**
     * 检查是否匹配（三张相同）
     */
    checkMatch(): { matched: boolean; cards?: CardData[] } {
        if (this.selectedCards.length < 3) {
            return { matched: false };
        }

        const lastThree = this.selectedCards.slice(-3);
        const type = lastThree[0].type;

        if (lastThree.every(c => c.type === type)) {
            return { matched: true, cards: lastThree };
        }

        return { matched: false };
    }

    /**
     * 消除匹配的卡牌
     */
    eliminateMatched(): { eliminated: CardData[]; unblocked: CardData[] } {
        const matchResult = this.checkMatch();
        if (!matchResult.matched || !matchResult.cards) {
            return { eliminated: [], unblocked: [] };
        }

        const eliminated: CardData[] = [];
        const unblocked: CardData[] = [];

        for (const card of matchResult.cards) {
            card.state = CardState.ELIMINATED;
            eliminated.push(card);

            // 检查被这张牌压住的牌是否解锁了
            for (const blockedId of card.blockedBy) {
                const blockedCard = this.cards.get(blockedId);
                if (blockedCard && !this.isCardBlocked(blockedId)) {
                    unblocked.push(blockedCard);
                }
            }
        }

        // 从选中列表移除
        this.selectedCards = this.selectedCards.filter(
            c => !eliminated.includes(c)
        );

        return { eliminated, unblocked };
    }

    /**
     * 获取所有卡牌
     */
    getAllCards(): CardData[] {
        return Array.from(this.cards.values());
    }

    /**
     * 获取可翻转的卡牌
     */
    getFlippableCards(): CardData[] {
        return Array.from(this.cards.values()).filter(
            c => c.state === CardState.FACE_DOWN && !this.isCardBlocked(c.id)
        );
    }

    /**
     * 检查是否通关
     */
    isLevelComplete(): boolean {
        return Array.from(this.cards.values()).every(
            c => c.state === CardState.ELIMINATED
        );
    }

    /**
     * 重置选中状态（匹配失败时）
     */
    resetSelection(): CardData[] {
        const resetCards = [...this.selectedCards];
        for (const card of this.selectedCards) {
            card.state = CardState.FACE_DOWN;
        }
        this.selectedCards = [];
        return resetCards;
    }

    /**
     * 洗牌（重新排列未消除的卡牌）
     */
    shuffleRemaining(): CardData[] {
        const remaining = Array.from(this.cards.values()).filter(
            c => c.state !== CardState.ELIMINATED
        );

        const types = remaining.map(c => c.type);
        const shuffledTypes = this.shuffleArray(types);

        remaining.forEach((card, index) => {
            card.type = shuffledTypes[index];
        });

        return remaining;
    }
}
