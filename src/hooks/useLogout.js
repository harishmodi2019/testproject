import { useAuthContext } from "./useAuthContext";

export const useLogout = () => {
    const { dispatch } = useAuthContext();

    const logout = () => {
        // remove user from storage 
        localStorage.removeItem('userData');
        localStorage.removeItem('expiration');
        localStorage.removeItem('token');

        // dispatch logout action 
        dispatch({ type: 'logout' });
    }

    return {logout}
}