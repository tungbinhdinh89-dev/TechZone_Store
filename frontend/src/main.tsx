import React from "react"
import ReactDOM from "react-dom/client"
import App from "./App"
import "./index.css"
const legacyAdmin = /^#(\/admin(?:[/?].*)?)$/.exec(window.location.hash)
if (legacyAdmin) window.history.replaceState(null, "", "/api" + legacyAdmin[1])

document.getElementById('server-styles')?.remove()

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
