import { Compass } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { EmptyState, PageHeader } from "../ui/display";

export function NotFoundPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Page not found" description="This address does not match any screen in Relasi." />
			<EmptyState
				icon={<Compass />}
				title="Nothing lives at this address"
				description="The link may be from an older version of the demo. Head back to the dashboard or open the pipeline."
				action={
					<div className="flex gap-2">
						<ButtonLink to="/" variant="primary">
							Go to dashboard
						</ButtonLink>
						<ButtonLink to="/deals">Open pipeline</ButtonLink>
					</div>
				}
				className="rounded-xl border border-dashed border-line bg-surface"
			/>
		</div>
	);
}
