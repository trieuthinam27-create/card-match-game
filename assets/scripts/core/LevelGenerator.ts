/**
 * 关卡生成器 - 生成不同难度的关卡布局
 */

import { CardData, CardState } from './CardManager';

export interface LevelConfig {
    id: number;
    name: string;
    description: string;
    rows: number;
    cols: number;
    layers: number;
    cardTypes: number;
    timeLimit: number;      // 秒，0表示无限制
    shuffleCount: number;   // 可洗牌次数
    rewardCoins: number;
    rewardExp: number;
}

export interface GeneratedLevel {
    config: LevelConfig;
    cards: CardData[];
    solvable: boolean;
    estimatedDifficulty: number; // 0-1
}

export class LevelGenerator {
    private levels: LevelConfig[] = [];

    constructor() {
        this.initDefaultLevels();
    }

    /**
     * 初始化默认关卡配置
     */
    private initDefaultLevels(): void {
        this.levels = [
            {
                id: 1,
                name: '新手教学',
                description: '学习基础玩法',
                rows: 3,
                cols: 3,
                layers: 1,
                cardTypes: 2,
                timeLimit: 0,
                shuffleCount: 0,
                rewardCoins: 10,
                rewardExp: 5
            },
            {
                id: 2,
                name: '初试身手',
                description: '正常难度开始',
                rows: 4,
                cols: 4,
                layers: 2,
                cardTypes: 4,
                timeLimit: 120,
                shuffleCount: 1,
                rewardCoins: 20,
                rewardExp: 10
            },
            {
                id: 3,
                name: '小有挑战',
                description: '开始有遮挡',
                rows: 5,
                cols: 5,
                layers: 2,
                cardTypes: 6,
                timeLimit: 150,
                shuffleCount: 1,
                rewardCoins: 30,
                rewardExp: 15
            },
            {
                id: 4,
                name: '渐入佳境',
                description: '层数增加',
                rows: 5,
                cols: 5,
                layers: 3,
                cardTypes: 8,
                timeLimit: 180,
                shuffleCount: 2,
                rewardCoins: 50,
                rewardExp: 25
            },
            {
                id: 5,
                name: '地狱模式',
                description: '真正的挑战开始',
                rows: 6,
                cols: 6,
                layers: 3,
                cardTypes: 10,
                timeLimit: 240,
                shuffleCount: 2,
                rewardCoins: 100,
                rewardExp: 50
            }
        ];
    }

    /**
     * 生成关卡
     */
    generateLevel(levelId: number): GeneratedLevel | null {
        const config = this.levels.find(l => l.id === levelId);
        if (!config) return null;

        const cards = this.generateCards(config);
        const solvable = this.verifySolvability(cards, config);
        const estimatedDifficulty = this.calculateDifficulty(config);

        return {
            config,
            cards,
            solvable,
            estimatedDifficulty
        };
    }

    /**
     * 生成卡牌布局
     */
    private generateCards(config: LevelConfig): CardData[] {
        const cards: CardData[] = [];
        let id = 0;

        // 生成卡牌类型分布
        const totalPositions = config.rows * config.cols;
        const cardsPerLayer = Math.ceil(totalPositions / config.layers);
        const totalCards = cardsPerLayer * config.layers;

        // 确保是3的倍数
        const adjustedTotal = Math.ceil(totalCards / 3) * 3;
        const types = this.generateTypeDistribution(adjustedTotal, config.cardTypes);

        let typeIndex = 0;
        for (let layer = 0; layer < config.layers; layer++) {
            for (let row = 0; row < config.rows; row++) {
                for (let col = 0; col < config.cols; col++) {
                    if (typeIndex < types.length) {
                        cards.push({
                            id: id++,
                            type: types[typeIndex],
                            row,
                            col,
                            layer,
                            state: CardState.FACE_DOWN,
                            blockedBy: [],
                            blocks: []
                        });
                        typeIndex++;
                    }
                }
            }
        }

        // 计算遮挡关系
        this.calculateBlockingRelations(cards);

        return cards;
    }

    /**
     * 生成类型分布
     */
    private generateTypeDistribution(total: number, types: number): number[] {
        const distribution: number[] = [];

        // 每种类型3张
        for (let i = 0; i < total / 3; i++) {
            const type = i % types;
            distribution.push(type, type, type);
        }

        return this.shuffle(distribution);
    }

    /**
     * 洗牌
     */
    private shuffle<T>(array: T[]): T[] {
        const result = [...array];
        for (let i = result.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [result[i], result[j]] = [result[j], result[i]];
        }
        return result;
    }

    /**
     * 计算遮挡关系
     */
    private calculateBlockingRelations(cards: CardData[]): void {
        for (const card of cards) {
            if (card.layer === 0) continue;

            const belowCards = cards.filter(c =>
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
     * 验证可解性（简化版本）
     */
    private verifySolvability(cards: CardData[], config: LevelConfig): boolean {
        // 简化验证：检查每种类型是否是3的倍数
        const typeCounts = new Map<number, number>();
        for (const card of cards) {
            typeCounts.set(card.type, (typeCounts.get(card.type) || 0) + 1);
        }

        for (const count of typeCounts.values()) {
            if (count % 3 !== 0) return false;
        }

        return true;
    }

    /**
     * 计算难度系数
     */
    private calculateDifficulty(config: LevelConfig): number {
        const sizeFactor = (config.rows * config.cols) / 36; // 归一化到6x6
        const layerFactor = config.layers / 3;
        const typeFactor = config.cardTypes / 10;
        const timeFactor = config.timeLimit > 0 ? 1 - (config.timeLimit / 300) : 0;

        return (sizeFactor + layerFactor + typeFactor + timeFactor) / 4;
    }

    /**
     * 获取所有关卡配置
     */
    getAllLevels(): LevelConfig[] {
        return [...this.levels];
    }

    /**
     * 生成随机关卡（用于每日挑战）
     */
    generateDailyChallenge(): GeneratedLevel {
        const config: LevelConfig = {
            id: -1,
            name: '每日挑战',
            description: '今日全服同题挑战',
            rows: 5 + Math.floor(Math.random() * 2),
            cols: 5 + Math.floor(Math.random() * 2),
            layers: 2 + Math.floor(Math.random() * 2),
            cardTypes: 6 + Math.floor(Math.random() * 4),
            timeLimit: 180,
            shuffleCount: 1,
            rewardCoins: 200,
            rewardExp: 100
        };

        const cards = this.generateCards(config);
        const estimatedDifficulty = this.calculateDifficulty(config);

        return {
            config,
            cards,
            solvable: true,
            estimatedDifficulty
        };
    }
}
