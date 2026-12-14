import Sidebar from "./Sidebar";
import Header from "./Header";
import Chatbot from "./Chatbot";

function Layout({ children }) {
  return (
    <div className="app-layout">

      <Sidebar />

      <div className="main-content">

        <Header />

        <main>
          {children}
        </main>

      </div>

      <Chatbot />

    </div>
  );
}

export default Layout;