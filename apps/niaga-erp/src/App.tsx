import { createHashRouter, RouterProvider } from "react-router";

const router = createHashRouter([
	{
		path: "/",
		element: (
			<main>
				<h1>Niaga Sales ERP</h1>
			</main>
		),
	},
]);

export function App() {
	return <RouterProvider router={router} />;
}
