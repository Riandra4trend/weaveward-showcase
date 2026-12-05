import { createHashRouter, RouterProvider } from "react-router";

const router = createHashRouter([
	{
		path: "/",
		element: (
			<main>
				<h1>Kasira POS</h1>
			</main>
		),
	},
]);

export function App() {
	return <RouterProvider router={router} />;
}
