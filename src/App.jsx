import AppRoutes from './router';
import { ToastContainer } from './components/Toast/ToastContainer';

function App() {
  return (
    <div>
      <ToastContainer />
      <AppRoutes />
    </div>
  );
}

export default App;