import type { CompanionType } from '../types';

export interface CompanionConfig {
    type: CompanionType;
    name: string;
    unlockLevel?: number;
    price?: number;
    githubStarRequired?: boolean;
}

export const COMPANIONS: Array<CompanionConfig> = [
    // Free — başlangıçtakiler
    { type: 'cat', name: 'Cat', unlockLevel: 0 },
    { type: 'dog', name: 'Dog', unlockLevel: 0 },
    // Level ile açılanlar
    { type: 'fox', name: 'Fox', unlockLevel: 2 },
    { type: 'rabbit', name: 'Rabbit', unlockLevel: 5 },
    { type: 'panda', name: 'Panda', unlockLevel: 10 },
    { type: 'owl', name: 'Owl', unlockLevel: 15 },
    // Coin ile satın alınan özel dostlar
    // Fiyat dengesi: seans başı 10 para, günlük bonus +20
    // Bear ~2 gün, Penguin ~4 gün, Otter ~5 gün, Capybara ~6 gün birikim
    { type: 'bear', name: 'Bear', price: 150 },
    { type: 'penguin', name: 'Penguin', price: 300 },
    { type: 'otter', name: 'Otter', price: 400 },
    { type: 'capybara', name: 'Capybara', price: 500 },
    // En nadir dost — GitHub reposuna yıldız verince açılır
    { type: 'quokka', name: 'Quokka', githubStarRequired: true },
];
export const COIN_COMPANIONS = COMPANIONS.filter((c) => c.price !== undefined);
export const GITHUB_STAR_COMPANION: CompanionType = 'quokka';
