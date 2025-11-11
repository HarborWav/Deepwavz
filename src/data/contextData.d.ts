export interface Mood {
    name: string;
    color: string;
    energy: number;
    valence: number;
}
export type Activity = string;
export type Environment = string;
export declare const moods: Mood[];
export declare const activities: Activity[];
export declare const environments: Environment[];
export declare const moodNames: string[];
export declare const moodColors: string[];
export declare const getMood: (name: string) => Mood | undefined;
export declare function calculateEnergyChange(current: string, desired: string): number;
export declare function calculateValenceChange(current: string, desired: string): number;
export declare function getEnvironmentWeight(env: string): number;
export declare function summarizeJourney(currentMood: string, desiredMood: string, environment: string): {
    from: string;
    to: string;
    environment: string;
    energyChange: number;
    valenceChange: number;
    environmentWeight: number;
    direction: string;
};
