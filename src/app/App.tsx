import { RouterProvider } from "react-router";
import { router } from "./routes";
import "../styles/admin.css";

export default function App() {
  return (
    <div className="dark" style={{ minHeight: "100vh" }}>
      <RouterProvider router={router} />
    </div>
  );
}
