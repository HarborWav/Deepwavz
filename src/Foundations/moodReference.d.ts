export interface MoodProfile {
    name: string;
    description: string;
    valence: number;
    energy: number;
    examples?: string[];
}
export declare const moodReference: MoodProfile[];
export declare function getMoodProfile(keyword: string): MoodProfile | undefined;
