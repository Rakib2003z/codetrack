import { useSelector, useDispatch } from 'react-redux';
import { logout as logoutAction, setUser } from '../features/authSlice';
import { logoutUser } from '../api/authApi';
import { setAccessToken } from '../api/axiosInstance';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading } = useSelector((state) => state.auth);

  const logout = async () => {
    try {
      await logoutUser();
    } catch (_err) {
      // Ignore API logout errors
    } finally {
      setAccessToken(null);
      dispatch(logoutAction());
    }
  };

  const updateUser = (updatedUser) => {
    dispatch(setUser(updatedUser));
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    logout,
    updateUser,
    hasHandle: Boolean(user?.handles?.some((h) => h.platform === 'codeforces' && h.verified)),
  };
};
