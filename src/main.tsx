import { createRoot } from "react-dom/client"
import "./styles/index.css"
import "./styles/globals.css"
import "./styles/tailwind.css"
import "./styles/theme.css"
import "./styles/fonts.css"
import "./styles/responsive.css"
import App from "./app/App"

createRoot(document.getElementById("root")!).render(
  <App />
)