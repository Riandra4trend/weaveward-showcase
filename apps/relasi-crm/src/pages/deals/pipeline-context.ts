import { createContext, useContext } from "react";
import type { Activity, Company, Deal, Stage, User } from "../../db/types";
import type { StageMap } from "../../lib/metrics";

/** Lookups and the move action shared by board cards, list rows and phone cards. */
export interface PipelineContextValue {
	stages: Stage[];
	stageMap: StageMap;
	companies: Map<string, Company>;
	users: Map<string, User>;
	nextActivity: Map<string, Activity>;
	now: number;
	/** Opens the Lost or Won dialog, or moves straight away with an Undo toast. */
	requestMove: (deal: Deal, stageId: string) => void;
	/** The deal that just changed stage, briefly highlighted. */
	recentId: string | null;
}

export const PipelineContext = createContext<PipelineContextValue | null>(null);

export function usePipeline(): PipelineContextValue {
	const value = useContext(PipelineContext);
	if (!value) throw new Error("usePipeline must be used inside PipelineContext");
	return value;
}
