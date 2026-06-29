import {BrowserRouter, Routes, Route} from "react-router-dom"
import LoginPage from "./components/LoginPage";
import Principale from "./components/Principale";
import UserDashboard from "./components/UserDashboard"
import Templates from "./components/Templates";
import Destinataires from "./components/Destinataires";
import Activities from "./components/Activities";
function App() {
  return (
    <>
        <BrowserRouter>
          <Routes>
            <Route
            path="/"
            element={
              <Principale/>
            }
            />
            <Route
            path="/login"
            element={
              <LoginPage/>
            }
            />
            <Route
            path="/dashboard"
            element={
              <UserDashboard/>
            }
            />
            <Route
            path="/templates"
            element={
              <Templates/>
            }
            />
            <Route
            path="/destinataires"
            element={
              <Destinataires/>
            }
            />
            <Route
            path="/activity"
            element={
              <Activities/>
            }
            />
          </Routes>
        </BrowserRouter>
    </>
  );
}

export default App;
