import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { ServiceProvider } from "./utils/ServiceContext";
import App from "./App";
import "./index.css";

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ServiceProvider>
          <App />
          <Toaster position="top-right" reverseOrder={false} />
        </ServiceProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
);