'use client';
import { GoogleLogin as GoogleAuthLogin } from '@react-oauth/google';
import { useAuth } from '@/hooks/useAuth';
import toast from 'react-hot-toast';

export default function GoogleLogin() {
    const { login } = useAuth();

    const handleSuccess = async (citation) => {
        try {
            await login(citation.code);
            toast.success('Successfully logged in!');
        } catch (error) {
            console.error('Login Failed:', error);
            toast.error('Login failed. Please try again.');
        }
    };

    const handleError = () => {
        toast.error('Google Login Failed');
    };

    return (
        <div className="flex justify-center">
            <GoogleAuthLogin
                onSuccess={handleSuccess}
                onError={handleError}
                flow="auth-code"
                theme="filled_blue"
                size="large"
                shape="pill"
            />
        </div>
    );
}
