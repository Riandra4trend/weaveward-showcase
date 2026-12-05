import { Plus } from "lucide-react";
import { useState } from "react";
import { useCatalog } from "../db/hooks";
import { Page } from "../layout/AppShell";
import { Button, PageHeader, Tabs } from "../ui/primitives";
import { CategoriesTab } from "./products/CategoriesTab";
import { ModifiersTab } from "./products/ModifiersTab";
import { ProductsTab } from "./products/ProductsTab";

type Tab = "products" | "categories" | "modifiers";

const CREATE_LABEL: Record<Tab, string> = {
	products: "New product",
	categories: "New category",
	modifiers: "New modifier group",
};

export default function Products() {
	const catalog = useCatalog();
	const [tab, setTab] = useState<Tab>("products");
	const [creating, setCreating] = useState(false);
	const closeCreate = () => setCreating(false);

	return (
		<Page>
			<PageHeader
				title="Products"
				description="Menu items, retail goods, recipes and the options cashiers offer at the register."
				actions={
					<Button variant="primary" icon={Plus} onClick={() => setCreating(true)} disabled={!catalog.ready}>
						{CREATE_LABEL[tab]}
					</Button>
				}
			/>
			<div className="mt-5">
				<Tabs
					label="Product sections"
					value={tab}
					onChange={(next) => {
						setTab(next);
						setCreating(false);
					}}
					tabs={[
						{ value: "products", label: "Products", count: catalog.ready ? catalog.products.length : undefined },
						{ value: "categories", label: "Categories", count: catalog.ready ? catalog.categories.length : undefined },
						{ value: "modifiers", label: "Modifiers", count: catalog.ready ? catalog.modifierGroups.length : undefined },
					]}
				/>
			</div>
			<div role="tabpanel" aria-label={tab === "products" ? "Products" : tab === "categories" ? "Categories" : "Modifiers"}>
				{tab === "products" && <ProductsTab createOpen={creating} onCreateClose={closeCreate} />}
				{tab === "categories" && <CategoriesTab createOpen={creating} onCreateClose={closeCreate} />}
				{tab === "modifiers" && <ModifiersTab createOpen={creating} onCreateClose={closeCreate} />}
			</div>
		</Page>
	);
}
