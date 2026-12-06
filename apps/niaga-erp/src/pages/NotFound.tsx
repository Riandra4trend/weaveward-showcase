import { Compass } from "lucide-react";
import { ButtonLink } from "../ui/Button";
import { Card, Empty } from "../ui/kit";

export function NotFound() {
	return (
		<Card className="mx-auto max-w-xl">
			<h1 className="sr-only">Screen not found</h1>
			<Empty icon={<Compass className="size-5" aria-hidden />} title="This screen does not exist" body="The link may be from an older version of the demo. Everything else is one click away." action={<ButtonLink to="/" variant="primary">Go to the dashboard</ButtonLink>} />
		</Card>
	);
}
