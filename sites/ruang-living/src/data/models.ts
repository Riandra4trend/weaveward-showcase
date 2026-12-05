import credits from "./model-credits.json";
import models from "./models.json";

export interface ModelConfig {
	id: string;
	/** model-viewer camera-orbit used for the poster, the cards and the initial product view. */
	orbit: string;
	/** Variant shown by default when the file has KHR_materials_variants. */
	variant?: string;
	size: { w: number; d: number; h: number };
}

export interface ModelCredit {
	id: string;
	title: string;
	author: string;
	owner: string;
	year: string;
	license: string;
	licenseUrl: string;
	source: string;
	usedFor: string;
}

export const MODELS: ModelConfig[] = models;
export const MODEL_CREDITS: ModelCredit[] = credits;

export function modelConfig(id: string): ModelConfig {
	const model = MODELS.find((candidate) => candidate.id === id);
	if (!model) throw new Error(`Unknown model ${id}`);
	return model;
}
