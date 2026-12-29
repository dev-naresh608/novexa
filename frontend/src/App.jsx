import { useEffect } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";

import { ErrorBoundary } from "./components";
import { rotateToken } from "./modules/auth/store/authThunk";
import { fetchUnreadCountThunk } from "./modules/notification/store/notificationSlice";
import { routes } from "./routes.jsx";

// Built once, outside App: creating it during render remounted the whole app
// every time the user changed (login, or any cart update).
const router = createBrowserRouter(routes);

function App() {
  const dispatch = useDispatch();
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(rotateToken());
  }, [dispatch]);

  useEffect(() => {
    const userId = user?._id || user?.id;
    if (isAuthenticated && userId) {
      dispatch(fetchUnreadCountThunk(userId));
    }
  }, [dispatch, isAuthenticated, user?._id, user?.id]);

  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  );
}
export default App;
