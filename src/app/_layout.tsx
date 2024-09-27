import { useEffect } from "react";
import { Loading } from "@shared/components";
import { Stack } from "expo-router";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import { useFonts } from "expo-font";

import { WebSocketProvider } from "@features/cardlink/context"

export {
    ErrorBoundary,
} from "expo-router";

const RootLayout = () => {
    const [loaded, error] = useFonts({
        ...MaterialCommunityIcons.font,
    });

    useEffect(() => {
        if (error) {
            throw error;
        }
    }, [error]);

    if (!loaded) {
        return <Loading />;
    }

    return (
        <WebSocketProvider>
        <Stack>
            <Stack.Screen
                name="(app)"
                options={{ headerShown: false }}
            />
        </Stack>
        </WebSocketProvider>
    );
};

export default RootLayout;
