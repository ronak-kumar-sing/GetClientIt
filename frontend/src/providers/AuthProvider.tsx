'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

    if (!clientId) {
        console.warn("WARNING: NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set.");
    }

    return (
        <GoogleOAuthProvider clientId={clientId || "placeholder_client_id"}>
            {children}
        </GoogleOAuthProvider>
    );
}
