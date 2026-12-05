/** The word shown beside a guest score out of 10. */
export function scoreWord(score: number): string {
	if (score >= 9) return "Exceptional";
	if (score >= 8.5) return "Excellent";
	if (score >= 8) return "Very good";
	if (score >= 7) return "Good";
	return "Pleasant";
}
