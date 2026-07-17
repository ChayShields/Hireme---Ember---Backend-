'use client'

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabaseClient } from "../utils/supabaseClient";

const UserContext = createContext();

export const useEmberUser = () => useContext(UserContext);

export const UserContextProvider = ({ children }) => {
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        const checkUserAndCreateIfNeeded = async () => {
            supabaseClient.auth.onAuthStateChange((event, session) => {
                setTimeout(() => {
                    if (event === 'SIGNED_IN' || event === "INITIAL_SESSION" && session) {
                        if (!userData) {
                            supabaseClient
                                .from('panel_settings')
                                .select('display_name, discord, logo, terms, avatar_url, settings')
                                .eq('id', session.user.id).single()
                                .then(({ data, error }) => {
                                    if (data || !error) {
                                        setUserData({
                                            id: session.user.id,
                                            display_name: data.display_name,
                                            email: session.user.email,
                                            logo: data.logo,
                                            avatar_url: data.avatar_url,
                                            settings: data.settings
                                        });
                                    }
                                });
                        }
                    }
                });
            }, 0);
        }

        checkUserAndCreateIfNeeded()
    }, []);

    const updateContext = (newData) => {
        setUserData(newData);
    };

    return (<UserContext.Provider value={{ userData, updateContext }}>
        {children}
    </UserContext.Provider>);
};
