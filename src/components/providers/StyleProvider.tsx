"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { USerDetailsContext } from "@/app/_context/userContext";
import { useEffect, useRef, useState } from "react";
import { useAuth, useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { UserDetails } from "@/types";

function StyleProvider({ children }: { children: React.ReactNode }) {
    const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
    const { userId } = useAuth();
    const { user } = useUser();
    const [mounted, setMounted] = useState(false);
    const hasSyncedRef = useRef(false);

    const syncUser = useMutation(api.user.syncUser);

    // Ensure the user exists in Convex (in case webhooks are not configured)
    useEffect(() => {
        const email = user?.primaryEmailAddress?.emailAddress;
        const name = user?.fullName || user?.firstName || "Anonymous User";

        if (!mounted || !userId || !email) return;
        if (hasSyncedRef.current) return;

        hasSyncedRef.current = true;
        syncUser({ userId, email, name }).catch((err) => {
            console.error("Failed to sync user in Convex:", err);
            hasSyncedRef.current = false; // allow retry
        });
    }, [mounted, userId, user?.primaryEmailAddress?.emailAddress, user?.fullName, user?.firstName, syncUser, user]);

    // Use conditional query with "skip"
    const data = useQuery(api.user.getUser,
        userId && mounted ? { userId } : "skip"
    );

    useEffect(() => {
        setMounted(true);
    }, []);

    // Update userDetails when data changes
    useEffect(() => {
        if (data) {
            setUserDetails(data);
        }
    }, [data]);

    return (
        <div className="min-h-screen bg-white text-gray-900 font-sans antialiased flex flex-col">
            <USerDetailsContext.Provider value={{ userDetails, setUserDetails }}>
                <Header />
                <main className="flex-grow">
                    {children}
                </main>
                <Footer />
            </USerDetailsContext.Provider>
        </div>
    );
}

export default StyleProvider;