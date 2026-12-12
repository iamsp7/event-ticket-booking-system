import { useEffect, useState } from "react";
import api from "./api/axios";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    api.get("/health")
      .then(() => setStatus("Backend connected successfully!"))
      .catch(() => setStatus("Backend connection failed!"));
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
      <h1 className="text-2xl font-bold">{status}</h1>
    </div>
  );
}

export default App;