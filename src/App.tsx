import React, { useState } from "react";
import Header from "./components/Header";
import AuthPage from "./pages/Auth";
import PatientCapture from "./pages/PatientCapture";
import CaseLoader from "./pages/CaseLoader";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import { features } from "./services/featureFlags";
import { useAuth } from "./auth/AuthProvider";

type View = "capture" | "load" | "analytics";

const App: React.FC = () => {
    const { user, loading } = useAuth();
    const [view, setView] = useState<View>("capture");

    if (loading) {
        return (
            <>
                <Header />
                <main style={{ padding: 0, background: "#0f1316", minHeight: "100vh" }}>
                    <div style={{ color: "#e6f1f3", padding: "2rem", textAlign: "center", opacity: 0.8 }}>
                        Loading…
                    </div>
                </main>
            </>
        );
    }

    if (!user) {
        return (
            <>
                <Header />
                <main style={{ padding: 0, background: "#0f1316", minHeight: "100vh" }}>
                    <AuthPage />
                </main>
            </>
        );
    }

    return (
        <>
            <Header />
            <main style={{ padding: 0, background: "#0f1316", minHeight: "100vh" }}>
                <div
                    style={{
                        maxWidth: 1100,
                        margin: "0 auto",
                        padding: "1rem 1rem 0",
                        display: "flex",
                        gap: 10,
                        flexWrap: "wrap",
                    }}
                >
                    <button type="button" onClick={() => setView("capture")} style={tabBtn(view === "capture")}>
                        Capture Case
                    </button>
                    <button type="button" onClick={() => setView("load")} style={tabBtn(view === "load")}>
                        Load Case
                    </button>

                    {features.analytics && (
                        <button type="button" onClick={() => setView("analytics")} style={tabBtn(view === "analytics")}>
                            Analytics
                        </button>
                    )}
                </div>

                {view === "capture" && <PatientCapture />}
                {view === "load" && <CaseLoader />}
                {view === "analytics" && features.analytics && <AnalyticsDashboard />}
            </main>
        </>
    );
};

const tabBtn = (active: boolean): React.CSSProperties => ({
    padding: "0.6rem 0.9rem",
    borderRadius: 12,
    border: active ? "1px solid rgba(39,211,195,0.7)" : "1px solid rgba(255,255,255,0.10)",
    background: active ? "rgba(39,211,195,0.12)" : "#141a1e",
    color: active ? "#27d3c3" : "#e6f1f3",
    cursor: "pointer",
    fontWeight: 900,
});

export default App;                 